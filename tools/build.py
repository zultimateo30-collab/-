"""Build ASTERFALL: inline src/*.js + src/style.css into src/template.html.

python3 tools/build.py                -> public/index.html (Render: assets served as files, WebSocket online)
python3 tools/build.py <artifact.html> -> also writes an artifact page (assets inlined, Artifact room online)
"""
import base64, json, pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
src = root / 'src'
tpl = (src / 'template.html').read_text(encoding='utf-8')
css = (src / 'style.css').read_text(encoding='utf-8')
js_files = sorted(p for p in src.glob('*.js'))
js = '\n'.join(f'// ---- {p.name}\n' + p.read_text(encoding='utf-8') for p in js_files)
head, body = tpl.split('<!--BODY-->')
head = head.replace('<!--HEAD-->', '').replace('/*CSS*/', css)
assets_dir = root / 'public' / 'assets'
imgs = sorted(assets_dir.glob('*.jpg')) + sorted(assets_dir.glob('*.png')) + sorted((assets_dir / 'spr').glob('*.webp')) + sorted((assets_dir / 'tex').glob('*.webp')) + sorted((assets_dir / 'prop').glob('*.webp'))
key = lambda f: ('spr_' + f.stem) if f.parent.name == 'spr' else ('tex_' + f.stem) if f.parent.name == 'tex' else ('prop_' + f.stem) if f.parent.name == 'prop' else f.stem.replace('portrait_', '')

def page(target, inline):
    amap = {}
    for f in imgs:
        if inline:
            mime = {'.png': 'image/png', '.webp': 'image/webp'}.get(f.suffix, 'image/jpeg')
            amap[key(f)] = f'data:{mime};base64,' + base64.b64encode(f.read_bytes()).decode()
        else:
            amap[key(f)] = 'assets/' + f.relative_to(assets_dir).as_posix()
    boot = f'<script>window.AST_TARGET={json.dumps(target)};window.AST_ASSETS={json.dumps(amap)};</script>\n'
    scripts = boot + '<script>\n' + js.replace('</script', '<\\/script') + '\n</script>\n'
    return head, body + scripts

h, b = page('render', False)
full = ('<!doctype html>\n<html lang="th">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">\n'
        '<meta name="description" content="ASTERFALL Online — MMORPG 2.5D ธีมเสียงสะท้อน เล่นผ่านเว็บ">\n'
        + h.strip() + '\n</head>\n<body>\n' + b + '</body>\n</html>\n')
(root / 'public' / 'index.html').write_text(full, encoding='utf-8')
print('public/index.html', len(full) // 1024, 'KB')
if len(sys.argv) > 1:
    h, b = page('artifact', True)
    out = h.strip() + '\n' + b
    pathlib.Path(sys.argv[1]).write_text(out, encoding='utf-8')
    print(sys.argv[1], len(out) // 1024, 'KB')
