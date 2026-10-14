"""Inline src/*.js expansion into public/index.html, and build the artifact page."""
import re, pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
idx = root / 'public' / 'index.html'
s = idx.read_text(encoding='utf-8')
js = ''.join(f"<script>\n{(root / 'src' / n).read_text(encoding='utf-8')}\n</script>\n" for n in ['ast-systems.js', 'ast-story.js'])
s = re.sub(r'<!--AST-EXPANSION-START-->.*?<!--AST-EXPANSION-END-->', lambda m: '<!--AST-EXPANSION-START-->\n' + js + '<!--AST-EXPANSION-END-->', s, flags=re.S)
idx.write_text(s, encoding='utf-8')
if len(sys.argv) > 1:  # artifact page path
    head = re.search(r'<head>(.*?)</head>', s, re.S).group(1)
    head = re.sub(r'<meta[^>]*>\s*', '', head)
    body = re.search(r'<body>(.*)</body>', s, re.S).group(1).split('<script>window.RO_STANDALONE=true;</script>')[0]
    pathlib.Path(sys.argv[1]).write_text(head.strip() + '\n' + body, encoding='utf-8')
print('built')
