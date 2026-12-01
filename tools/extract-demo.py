"""One-time lossless extraction of the original treasury demonstration."""
from pathlib import Path
import re
import subprocess

root = Path(__file__).resolve().parents[1]
source = (root / 'index.html').read_text(encoding='utf-8')
if '<script id="application">' not in source:
    source = subprocess.check_output(['git', 'show', 'd1a075d:index.html'], cwd=root).decode('utf-8')
script = re.search(r'<script id="application">(.*?)</script>', source, re.S).group(1)
css = re.search(r'<style>(.*?)</style>', source, re.S).group(1)
domain, ui = script.split('const icons=', 1)
start = ui.index('/* Additional service methods')
end = ui.index('function userPermissionsForm', start)
domain += '\n' + ui[start:end]
ui = ui[:start] + ui[end:]
csv = next(line for line in ui.splitlines() if line.startswith('function parseCSV('))
ui = ui.replace(csv + '\n', '')
domain += '\n' + csv + '\nwindow.Treasury={Domain,Services,Finance,Store,Money,Auth,Repository,StorageKey,seedState,parseCSV};\n'
target = root / 'app/demo'
target.mkdir(parents=True, exist_ok=True)
(target / 'domain.js').write_text(domain, encoding='utf-8')
(target / 'ui.js').write_text('const icons=' + ui, encoding='utf-8')
(target / 'styles.css').write_text(css, encoding='utf-8')
html = re.sub(r'<style>.*?</style>', '<link rel="stylesheet" href="styles.css">', source, flags=re.S)
html = re.sub(r'<script id="application">.*?</script>', '<script src="domain.js"></script><script src="ui.js"></script>', html, flags=re.S)
(target / 'index.html').write_text(html, encoding='utf-8')
print('Dominio, UI, CSS y HTML extraídos; lógica original conservada')
