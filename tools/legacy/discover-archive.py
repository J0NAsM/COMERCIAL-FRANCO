"""Inspect a copied legacy MDF/LDF in a disposable SQL Server container.

Only system catalogs and DBCC CHECKDB are queried. No customer rows are exported.
Private artifacts stay under ignored legacy/private/. Originals are never attached.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import secrets
import subprocess
import time
import uuid

ROOT = Path(__file__).resolve().parents[2]
IMAGE = "mcr.microsoft.com/mssql/server:2022-latest"


def run(args, *, timeout=120, env=None, input_text=None, check=True):
    result = subprocess.run(args, input=input_text, text=True, capture_output=True,
                            timeout=timeout, env=env, encoding="utf-8", errors="replace")
    if check and result.returncode:
        raise RuntimeError(f"{args[0]} {args[1]} failed ({result.returncode}): "
                           + (result.stderr or result.stdout).strip()[:2000])
    return result


def sha(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


METADATA_QUERY = """
SET NOCOUNT ON;
SELECT
 JSON_QUERY((SELECT CAST(SERVERPROPERTY('ProductVersion') AS nvarchar(128)) AS version,
                    CAST(SERVERPROPERTY('Edition') AS nvarchar(128)) AS edition
             FOR JSON PATH, WITHOUT_ARRAY_WRAPPER)) AS engine,
 JSON_QUERY((SELECT compatibility_level,collation_name,is_encrypted,is_read_only,state_desc
             FROM sys.databases WHERE database_id=DB_ID()
             FOR JSON PATH, WITHOUT_ARRAY_WRAPPER)) AS databaseProperties,
 JSON_QUERY((SELECT s.name AS schemaName,t.name AS tableName,
       (SELECT SUM(p.row_count) FROM sys.dm_db_partition_stats p
        WHERE p.object_id=t.object_id AND p.index_id IN (0,1)) AS [rowCount],
       JSON_QUERY((SELECT c.name AS columnName,ty.name AS dataType,c.max_length AS maxLength,
                          c.precision,c.scale,c.is_nullable AS nullable,c.is_identity AS identityColumn
                    FROM sys.columns c JOIN sys.types ty ON c.user_type_id=ty.user_type_id
                    WHERE c.object_id=t.object_id ORDER BY c.column_id FOR JSON PATH)) AS columns,
       JSON_QUERY((SELECT i.name AS indexName,i.is_primary_key AS primaryKey,i.is_unique AS uniqueIndex,
                  JSON_QUERY((SELECT col.name AS columnName,ic.key_ordinal AS keyOrdinal
                    FROM sys.index_columns ic JOIN sys.columns col
                      ON col.object_id=ic.object_id AND col.column_id=ic.column_id
                    WHERE ic.object_id=i.object_id AND ic.index_id=i.index_id AND ic.key_ordinal>0
                    ORDER BY ic.key_ordinal FOR JSON PATH)) AS columns
                  FROM sys.indexes i WHERE i.object_id=t.object_id AND i.is_hypothetical=0 AND i.index_id>0
                  FOR JSON PATH)) AS indexes
    FROM sys.tables t JOIN sys.schemas s ON s.schema_id=t.schema_id
    WHERE t.is_ms_shipped=0 ORDER BY s.name,t.name FOR JSON PATH)) AS tables,
 JSON_QUERY((SELECT fk.name AS constraintName,OBJECT_SCHEMA_NAME(fk.parent_object_id) AS sourceSchema,
       OBJECT_NAME(fk.parent_object_id) AS sourceTable,pc.name AS sourceColumn,
       OBJECT_SCHEMA_NAME(fk.referenced_object_id) AS targetSchema,
       OBJECT_NAME(fk.referenced_object_id) AS targetTable,rc.name AS targetColumn,
       fk.is_disabled AS disabled,fk.is_not_trusted AS notTrusted
    FROM sys.foreign_keys fk JOIN sys.foreign_key_columns fkc ON fkc.constraint_object_id=fk.object_id
    JOIN sys.columns pc ON pc.object_id=fkc.parent_object_id AND pc.column_id=fkc.parent_column_id
    JOIN sys.columns rc ON rc.object_id=fkc.referenced_object_id AND rc.column_id=fkc.referenced_column_id
    ORDER BY sourceTable,constraintName FOR JSON PATH)) AS foreignKeys,
 JSON_QUERY((SELECT type_desc AS objectType,COUNT_BIG(*) AS objectCount FROM sys.objects
    WHERE is_ms_shipped=0 GROUP BY type_desc ORDER BY type_desc FOR JSON PATH)) AS objectCounts
FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;
"""


def discover(archive: Path):
    archive = archive.resolve(strict=True)
    private_root = (ROOT / "legacy/private").resolve()
    work = private_root / (time.strftime("discovery-%Y%m%d-%H%M%S-") + uuid.uuid4().hex[:8])
    if not work.is_relative_to(private_root):
        raise RuntimeError("Private output must stay under legacy/private")
    work.mkdir(parents=True, exist_ok=False)
    original_hash = sha(archive)
    report = {"archiveSha256": original_hash, "image": IMAGE, "status": "started"}
    container = "franco-legacy-" + uuid.uuid4().hex[:12]
    created = False
    environment = os.environ.copy()
    environment["MSSQL_SA_PASSWORD"] = "Franco!" + secrets.token_hex(24)
    try:
        listing = run(["tar", "-tf", str(archive)], timeout=30).stdout.splitlines()
        for member in listing:
            parts = PurePosixPath(member.replace("\\", "/"))
            if parts.is_absolute() or ".." in parts.parts or ":" in member:
                raise RuntimeError("Unsafe archive member path")
            if parts.suffix.lower() not in (".mdf", ".ldf"):
                raise RuntimeError("Archive must contain only MDF/LDF for this controlled inspection")
        run(["tar", "-xf", str(archive), "-C", str(work)], timeout=30)
        mdfs = list(work.rglob("*.[Mm][Dd][Ff]"))
        ldfs = list(work.rglob("*.[Ll][Dd][Ff]"))
        if len(mdfs) != 1 or len(ldfs) != 1:
            raise RuntimeError("Expected exactly one MDF and one LDF")
        report["extractedCopies"] = [{"extension": f.suffix.lower(), "sha256": sha(f), "bytes": f.stat().st_size} for f in mdfs + ldfs]
        # A cached image is sufficient; no database or archive is sent to a registry.
        run(["docker", "image", "inspect", IMAGE, "--format", "{{.Id}}"], timeout=30)
        if run(["docker", "container", "inspect", container], check=False, timeout=30).returncode == 0:
            raise RuntimeError("Refusing to reuse an existing container")
        result = run(["docker", "run", "--name", container, "--label", "com.comercial-franco.purpose=legacy-discovery",
                      "--memory", "3g", "--cpus", "2", "-e", "ACCEPT_EULA=Y", "-e", "MSSQL_PID=Developer",
                      "-e", "MSSQL_AGENT_ENABLED=false", "-e", "MSSQL_SA_PASSWORD",
                      "-p", "127.0.0.1::1433", "-d", IMAGE], env=environment, timeout=60)
        created = True
        report["container"] = container
        report["containerId"] = result.stdout.strip()
        report["loopbackBinding"] = run(["docker", "port", container, "1433/tcp"], timeout=30).stdout.strip()
        print("Disposable SQL Server starting; private copy prepared.", flush=True)

        def sql(query, *, database="master", timeout=120):
            # Password is inherited inside the container, never interpolated into a command or file.
            shell = 'SQLCMDPASSWORD="$MSSQL_SA_PASSWORD" /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -C -b -l 5 -d ' + database + ' -y 0 -w 65535'
            return run(["docker", "exec", "-i", container, "/bin/bash", "-c", shell], input_text=query, timeout=timeout)

        ready = False
        for _ in range(30):
            try:
                sql("SET NOCOUNT ON; SELECT 1;", timeout=15)
                ready = True
                break
            except (RuntimeError, subprocess.TimeoutExpired):
                time.sleep(2)
        if not ready:
            raise RuntimeError("SQL Server did not become ready within the readiness window")
        # Compile and exercise the catalog query in master before attaching copied customer files.
        preflight = sql(METADATA_QUERY, timeout=30).stdout
        preflight_joined = "".join(preflight.lstrip("\ufeff").splitlines()).strip()
        json.loads(preflight_joined[preflight_joined.index("{"):preflight_joined.rindex("}") + 1])
        run(["docker", "cp", str(mdfs[0]), container + ":/var/opt/mssql/data/legacy-data.mdf"], timeout=30)
        run(["docker", "cp", str(ldfs[0]), container + ":/var/opt/mssql/data/legacy-log.ldf"], timeout=30)
        run(["docker", "exec", "-u", "0", container, "chown", "mssql:mssql",
             "/var/opt/mssql/data/legacy-data.mdf", "/var/opt/mssql/data/legacy-log.ldf"], timeout=30)
        attached = sql("""CREATE DATABASE [LegacyDiscovery]
ON (FILENAME=N'/var/opt/mssql/data/legacy-data.mdf'),
   (FILENAME=N'/var/opt/mssql/data/legacy-log.ldf') FOR ATTACH;
ALTER DATABASE [LegacyDiscovery] SET TRUSTWORTHY OFF;
ALTER DATABASE [LegacyDiscovery] SET READ_ONLY WITH ROLLBACK IMMEDIATE;
""", timeout=120)
        (work / "attach-private.txt").write_text(attached.stdout + attached.stderr, encoding="utf-8")
        report["attachedCopy"] = True
        checked = sql("DBCC CHECKDB ([LegacyDiscovery]) WITH NO_INFOMSGS, ALL_ERRORMSGS;", timeout=180)
        (work / "checkdb-private.txt").write_text(checked.stdout + checked.stderr, encoding="utf-8")
        report["checkdb"] = "passed"
        metadata = sql(METADATA_QUERY, database="LegacyDiscovery", timeout=60).stdout
        # sqlcmd can split a JSON result across output rows; metadata identifiers contain escaped control characters.
        joined = "".join(metadata.lstrip("\ufeff").splitlines()).strip()
        parsed = json.loads(joined[joined.index("{"):joined.rindex("}") + 1])
        (work / "schema-private.json").write_text(json.dumps(parsed, ensure_ascii=False, indent=2), encoding="utf-8")
        report.update(status="validated_metadata", checkdb="passed", tables=len(parsed["tables"]),
                      schemaFile="schema-private.json", originalUnchanged=sha(archive) == original_hash)
        if not report["originalUnchanged"]:
            raise RuntimeError("Original archive hash changed; inspection must be reviewed")
        print("Metadata inspection complete; customer values were not queried.", flush=True)
    except Exception as error:
        report.update(status="blocked", error=str(error))
        raise
    finally:
        environment.pop("MSSQL_SA_PASSWORD", None)
        if created:
            removal = run(["docker", "rm", "-f", container], timeout=60, check=False)
            report["containerRemoved"] = removal.returncode == 0
        report["originalUnchanged"] = sha(archive) == original_hash
        (work / "discovery-private.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
        print("Private discovery report: " + str(work / "discovery-private.json"), flush=True)
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", nargs="?", type=Path, default=ROOT / "legacy/original/BaseDeDatos.rar")
    args = parser.parse_args()
    try:
        report = discover(args.archive)
        print(json.dumps({key: report[key] for key in ("status", "tables", "checkdb", "originalUnchanged", "containerRemoved")}, ensure_ascii=False))
    except Exception as error:
        print("Inspection blocked: " + str(error))
        raise SystemExit(1)
