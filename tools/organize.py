"""Reorganización no destructiva: conserva fuentes locales y verifica las copias."""
from pathlib import Path
import hashlib
import shutil

ROOT = Path(__file__).resolve().parents[1]

def copy_checked(source, target):
    src, dst = ROOT / source, ROOT / target
    dst.parent.mkdir(parents=True, exist_ok=True)
    if dst.exists():
        if src.read_bytes() != dst.read_bytes():
            raise RuntimeError(f"Destino existente diferente: {target}")
    else:
        shutil.copy2(src, dst)
    assert hashlib.sha256(src.read_bytes()).digest() == hashlib.sha256(dst.read_bytes()).digest()

if __name__ == '__main__':
    copy_checked('Propuesta_comercial_13000_con_APK.pdf', 'commercial/current/Propuesta_comercial_13000_con_APK.pdf')
    copy_checked('Propuesta_comercial_15340_con_APK.pdf', 'commercial/archive/Propuesta_comercial_15340_con_APK.pdf')
    source = (ROOT / 'propuesta/generar_propuesta.py').read_text(encoding='utf-8')
    source = source.replace('OUTPUT = HERE.parent / "Propuesta_comercial_13000_con_APK.pdf"', 'OUTPUT = HERE.parent / "current" / "Propuesta_comercial_13000_con_APK.pdf"')
    destination = ROOT / 'commercial/source/generar_propuesta.py'
    if destination.exists() and destination.read_text(encoding='utf-8') != source:
        raise RuntimeError('Generador destino diferente: no sobrescribir')
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(source, encoding='utf-8')
    copy_checked('propuesta/activos/lynex-geometrico-plata.png', 'commercial/source/activos/lynex-geometrico-plata.png')
    print('4 copias verificadas SHA256; originales conservados')
