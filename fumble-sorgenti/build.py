# -*- coding: utf-8 -*-
import base64, json, os, re, sys
QUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, QUI)
def P(*parti): return os.path.join(QUI, *parti)
from en_data import EN

IT_RAW = json.load(open(P('it_raw.json'), encoding='utf-8'))
CATS = ['melee', 'ranged', 'magic', 'natural']

def norm_it(s):
    s = s.replace("'", "’")
    s = re.sub(r'"([^"]*)"', r'“\1”', s)
    s = re.sub(r'(^|[\s(])-(\d)', r'\1−\2', s)
    return s

IT = {k: [[norm_it(t), norm_it(e)] for t, e in IT_RAW[k]] for k in CATS}
for k in CATS:
    assert len(IT[k]) == len(EN[k]) == 50, (k, len(IT[k]), len(EN[k]))
    for t, e in EN[k]:
        assert t.strip() and e.strip()
        assert "'" not in t + e and '"' not in t + e, (k, t, e)

data = json.dumps({'it': IT, 'en': EN}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')

def b64(path): return base64.b64encode(open(path, 'rb').read()).decode()
F = P('fonts')
def face(fam, w, st, d, fn):
    return ('@font-face{font-family:"%s";font-weight:%d;font-style:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format("woff2")}'
            % (fam, w, st, b64(os.path.join(F, fn))))
fonts = '\n'.join([
    face('Oswald', 500, 'normal', 'oswald', 'oswald-latin-500-normal.woff2'),
    face('Oswald', 600, 'normal', 'oswald', 'oswald-latin-600-normal.woff2'),
    face('Lora', 400, 'normal', 'lora', 'lora-latin-400-normal.woff2'),
    face('Lora', 700, 'italic', 'lora', 'lora-latin-700-italic.woff2'),
    face('Atkinson Hyperlegible', 400, 'normal', 'atkinson-hyperlegible', 'atkinson-hyperlegible-latin-400-normal.woff2'),
])
pattern = open(P('pattern.txt')).read().strip()
logo = 'data:image/svg+xml;base64,' + b64(P('assets', 'logo.svg'))
logo_crop = 'data:image/svg+xml;base64,' + b64(P('assets', 'logo_crop.svg'))
beto = 'data:image/svg+xml;base64,' + b64(P('assets', 'beto.svg'))
pp = 'data:image/png;base64,' + b64(P('assets', 'pp.png'))
back = 'data:image/webp;base64,' + b64(P('assets', 'retro.webp'))
PAYPAL = 'https://www.paypal.com/paypalme/betocap?locale.x=it_IT&amp;country.x=IT'

IT_FLAG = '<svg viewBox="0 0 3 2" aria-hidden="true"><rect width="1" height="2" fill="#009246"/><rect x="1" width="1" height="2" fill="#fff"/><rect x="2" width="1" height="2" fill="#ce2b37"/></svg>'
UK_FLAG = ('<svg viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><clipPath id="fu"><path d="M0,0v30h60V0z"/></clipPath><clipPath id="fv"><path d="M30,15h30v15zv15H0zH0V0zV0h30z"/></clipPath>'
           '<g clip-path="url(#fu)"><path d="M0,0v30h60V0z" fill="#012169"/><path d="M0,0 60,30M60,0 0,30" stroke="#fff" stroke-width="6"/>'
           '<path d="M0,0 60,30M60,0 0,30" clip-path="url(#fv)" stroke="#C8102E" stroke-width="4"/><path d="M30,0v30M0,15h60" stroke="#fff" stroke-width="10"/>'
           '<path d="M30,0v30M0,15h60" stroke="#C8102E" stroke-width="6"/></g></svg>')
FAVICON = 'data:image/png;base64,' + b64(P('assets', 'favicon-64.png'))

TEMPLATE = open(P('template.html'), encoding='utf-8').read()
out = TEMPLATE
for key, val in {'__FONTS__': fonts, '__PATTERN__': pattern, '__DATA__': data, '__LOGOINIT__': logo, '__LOGO__': logo, '__LOGOCROP__': logo_crop, '__BETO__': beto,
                 '__PP__': pp, '__BACK__': back, '__PAYPAL__': PAYPAL, '__ITFLAG__': IT_FLAG, '__UKFLAG__': UK_FLAG, '__FAVICON__': FAVICON}.items():
    assert out.count(key) == 1, key
    out = out.replace(key, val)
DEST = P('..', 'src', 'fumble', 'index.html')
open(DEST, 'w', encoding='utf-8').write(out)
print('built', len(out), 'bytes')
