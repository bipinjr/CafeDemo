"""The few letters the site shows in 3D, as outlines three.js can thicken -> pages/site/3d/type.json"""
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
import json
f = TTFont('fonts/disp.ttf'); gs = f.getGlyphSet(); cm = f.getBestCmap(); u = f['head'].unitsPerEm
class P(BasePen):
    def __init__(s): super().__init__(gs); s.o = []
    n = staticmethod(lambda p: f'{round(p[0])} {round(p[1])}')
    def _moveTo(s, p): s.o.append('m ' + s.n(p))
    def _lineTo(s, p): s.o.append('l ' + s.n(p))
    def _curveToOne(s, a, b, c): s.o.append(f'b {s.n(c)} {s.n(a)} {s.n(b)}')
    def _qCurveToOne(s, a, b): s.o.append(f'q {s.n(b)} {s.n(a)}')
G = {}
for c in sorted(set('TALE & TUMBLER Menu Order Coffee Garden Nights Book Find us')):
    p = P(); gs[cm[ord(c)]].draw(p); G[c] = dict(ha=round(gs[cm[ord(c)]].width), o=' '.join(p.o))
json.dump(dict(glyphs=G, familyName='Funnel Display', resolution=u, ascender=f['hhea'].ascent, descender=f['hhea'].descent, underlinePosition=0, underlineThickness=0, boundingBox=dict(yMin=0, yMax=u, xMin=0, xMax=u)), open('../pages/site/3d/type.json', 'w'), separators=(',', ':'))
