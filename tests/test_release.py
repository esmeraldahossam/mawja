"""Check documentation, package contents and preview version from a clean extraction."""
import re
import unittest
from tools import package_release as package


class ReleaseTests(unittest.TestCase):
    def test_version(self):
        root, version = package.ROOT, package.VERSION
        self.assertIn(f'MAWJA {version}', (root/'Mawja.html').read_text(encoding='utf-8'))
        self.assertIn(f'v{version}', (root/'README.md').read_text(encoding='utf-8'))
        self.assertIn(f'## {version}', (root/'CHANGELOG.md').read_text(encoding='utf-8'))
        notes = root/'release'/f'v{version}.md'
        self.assertIn(package.ARCHIVE, notes.read_text(encoding='utf-8'))

    def test_relative_links(self):
        for name in package.files():
            if not name.endswith('.md'):
                continue
            doc = package.ROOT/name
            for target in re.findall(r'\]\(([^)]+)\)', doc.read_text(encoding='utf-8')):
                if target.startswith(('https://','#')):
                    continue
                file, _, anchor = target.partition('#')
                dest = (doc.parent/file).resolve()
                self.assertIn(package.ROOT, dest.parents)
                self.assertTrue(dest.is_file(), f'{doc.name} links to missing {target}')
                if anchor:
                    headings = re.findall(r'^#+ (.+)$', dest.read_text(encoding='utf-8'), re.M)
                    slugs = [re.sub(r'[^\w -]', '', h.lower()).replace(' ', '-') for h in headings]
                    self.assertIn(anchor, slugs, f'{doc.name} links to missing {target}')

    def test_release_contents(self):
        expected = {'LICENSE', 'README.md', 'docs/AR.md', 'docs/LAB.md', 'build.py',
                    'Mawja.html', 'touchdesigner/install.py', 'bridge/hand.py',
                    '.github/social-preview.jpg', 'tools/package_release.py', 'release/files.txt'}
        self.assertTrue(expected.issubset(set(package.files())))
        self.assertLess((package.ROOT/'.github/social-preview.jpg').stat().st_size, 1000000)
