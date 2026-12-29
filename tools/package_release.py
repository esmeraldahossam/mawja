#!/usr/bin/env python3
"""Build a preview from the reviewed file list, test its contents and verify both downloads."""
import hashlib
import re
import shutil
import subprocess
import sys
from pathlib import Path, PurePosixPath
from tempfile import TemporaryDirectory
from zipfile import ZIP_STORED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
VERSION = (ROOT/'VERSION').read_text(encoding='utf-8').strip()
if not re.fullmatch(r'\d+\.\d+\.\d+', VERSION):
    raise ValueError('VERSION must use three numeric components')
ARCHIVE = f'Mawja-v{VERSION}.zip'
PLAYER = 'Mawja.html'
SUMS = 'SHA256SUMS.txt'


def files():
    names = (ROOT/'release/files.txt').read_text(encoding='utf-8').splitlines()
    if not names or names != sorted(set(names)):
        raise ValueError('Keep release/files.txt sorted and unique')
    for name in names:
        path = PurePosixPath(name)
        src = ROOT/name
        if (not name or path.is_absolute() or '..' in path.parts or '\\' in name
                or str(path) != name or not src.is_file() or src.resolve() != src
                or '.git' in path.parts or path.parts[0] in ('dist', 'local', '.venv')
                or path.suffix.lower() in ('.task', '.mov', '.wav', '.key', '.pem', '.zip')
                or path.name.startswith('.env')):
            raise ValueError(f'Invalid release entry: {name}')
    return names


def write_zip(output, names):
    # Stable metadata and uncompressed entries keep bytes consistent across zlib versions.
    with ZipFile(output, 'w', compression=ZIP_STORED) as archive:
        for name in names:
            entry = ZipInfo('mawja/'+name, (1980, 1, 1, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, (ROOT/name).read_bytes())


def check_extract(path, destination, names):
    with ZipFile(path) as archive:
        if archive.namelist() != ['mawja/'+s for s in names] or archive.testzip() is not None:
            raise ValueError('Invalid release archive')
        archive.extractall(destination)
    root = destination/'mawja'
    for name in names:
        if (root/name).read_bytes() != (ROOT/name).read_bytes():
            raise ValueError(f'Archive mismatch: {name}')
    return root


def test(root):
    def run(*cmd):
        subprocess.run(cmd, cwd=root, check=True)
    run(sys.executable, '-m', 'unittest', 'discover', '-s', 'tests', '-v')
    run('node', '--test', *sorted(str(p.relative_to(root)) for p in (root/'tests').glob('*.test.js')))
    run(sys.executable, 'bridge/hand.py', '--dry-run', '--seconds', '0.2')
    run(sys.executable, 'build.py')
    for name in (PLAYER, 'touchdesigner/install.py', 'touchdesigner/loom.frag'):
        if (root/name).read_bytes() != (ROOT/name).read_bytes():
            raise ValueError(f'Rebuild mismatch: {name}')


def checksum(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    names = files()
    out = ROOT/'dist'
    if out.is_symlink():
        raise ValueError('Expected a local dist directory')
    out.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=out) as tmp:
        stage = Path(tmp)
        write_zip(stage/ARCHIVE, names)
        extracted = check_extract(stage/ARCHIVE, stage, names)
        test(extracted)
        shutil.copyfile(extracted/PLAYER, stage/PLAYER)
        sums = ''.join(f'{checksum(stage/name)}  {name}\n' for name in (PLAYER, ARCHIVE))
        (stage/SUMS).write_bytes(sums.encode('ascii'))
        for name in (PLAYER, ARCHIVE, SUMS):
            (stage/name).replace(out/name)
    print(f'Checked {len(names)} files. Release assets are in dist/.')
    print(sums, end='')


if __name__ == '__main__':
    main()
