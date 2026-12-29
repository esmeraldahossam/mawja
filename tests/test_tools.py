"""Run from the repository root using python3 -m unittest discover -s tests."""
from pathlib import Path
from types import SimpleNamespace
from html.parser import HTMLParser
import struct
import unittest

from bridge.hand import packet, pinch
from touchdesigner.network import KEYS
import build


class Ids(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids=[]
        self.imports=[]

    def handle_starttag(self,tag,attrs):
        fields=dict(attrs)
        if 'id' in fields:
            self.ids.append(fields['id'])
        if 'src' in fields and not fields['src'].startswith('data:'):
            self.imports.append(fields['src'])


class Tests(unittest.TestCase):
    def test_installer_and_player_match_sources(self):
        for name,content in build.combine().items():
            self.assertEqual((build.BASE/name).read_text(encoding='utf-8'),content,
                             'Run python3 build.py and include the updated entry points')
        html=build.read('Mawja.html')
        parser=Ids()
        parser.feed(html)
        self.assertEqual(len(parser.ids),len(set(parser.ids)))
        self.assertEqual(parser.imports,[])
        self.assertEqual(html.count('data:image/jpeg;base64,'),6)
        self.assertIn('loom(vUV',html)
        self.assertNotIn('/*IMAGES*/',html)

    def test_message(self):
        for raw,expected in [(-.5,0.),(0.,0.),(.625,.625),(10.,1.)]:
            data=packet(raw)
            self.assertEqual(data,b'/mawja/pressure\0,f\0\0'+struct.pack('>f',expected))
            self.assertEqual(len(data)%4,0)
        with self.assertRaises(ValueError):
            packet(float('nan'))

    def test_open_closed_missing(self):
        self.assertEqual(pinch([]),0.)
        pts=[SimpleNamespace(x=0.,y=0.) for _ in range(21)]
        self.assertEqual(pinch(pts),0.)
        pts[17].x=.2
        self.assertEqual(pinch(pts),1.)
        pts[8].x=.2
        self.assertEqual(pinch(pts),0.)
        pts[8].x=.12
        self.assertAlmostEqual(pinch(pts),.5)
        self.assertAlmostEqual(pinch(pts,16/9),.5)

    def test_touchdesigner_key_callback(self):
        par=SimpleNamespace(Scene=6)
        env={'me':SimpleNamespace(parent=lambda: SimpleNamespace(par=par))}
        exec(KEYS,env)
        for name,expected in [('k1',0),('k4',3),('kx',3),('k6',5),('kb',6),('k2',1)]:
            env['onOffToOn'](SimpleNamespace(name=name),0,1,0)
            self.assertEqual(par.Scene,expected)


if __name__=='__main__':
    unittest.main()
