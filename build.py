"""Assemble both offline entry points. Python 3.9+, no third-party packages."""
from pathlib import Path
import base64
import json

BASE = Path(__file__).resolve().parent


def read(path):
    return (BASE/path).read_text(encoding='utf-8')


def combine():
    loom = read('shaders/loom.glsl')
    td = loom + '\n' + read('shaders/top.frag')
    web = loom + '\n' + read('shaders/web.frag')
    network = read('touchdesigner/network.py')
    install = network.replace('SHADER = None  # inserted by build.py', 'SHADER = r"""\n'+td+'"""')
    compile(install, 'install.py', 'exec')
    js = '\n'.join(read('src/'+file+'.js') for file in ['control','language','renderer','player'])
    files = [BASE/'src'/'thumbs'/f'{i:02d}.jpg' for i in range(1,7)]
    thumbs = ['data:image/jpeg;base64,'+base64.b64encode(p.read_bytes()).decode('ascii') for p in files]
    js = js.replace('/*IMAGES*/[]',json.dumps(thumbs))
    if '</script' in js.lower() or '</script' in web.lower():
        raise ValueError('Unexpected closing script in source.')
    html = read('src/player.html').replace('/*STYLE*/',read('src/theme.css')).replace('/*GLSL*/',web).replace('/*JS*/',js)
    html += '\n<!--\n' + read('LICENSE') + '-->\n'
    return {'Mawja.html':html,'touchdesigner/install.py':install,'touchdesigner/loom.frag':td}


if __name__ == '__main__':
    for name,content in combine().items():
        (BASE/name).write_bytes(content.encode('utf-8'))
        print('Built',name)
