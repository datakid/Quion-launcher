from pathlib import Path
from urllib.request import urlopen

brand = Path(__file__).resolve().parents[1] / 'web' / 'brand'
base = 'https://raw.githubusercontent.com/datakid/Quion-M/main/brand/'
faces = {'display':'Bricolage Grotesque','sans':'IBM Plex Sans','mono':'IBM Plex Mono'}
css = ''
for name in ['OFL-Display.txt','OFL-Plex.txt'] + [f'{key}.woff2' for key in faces]:
    dest = brand / name
    data = dest.read_bytes() if dest.exists() else urlopen(base + name, timeout=30).read()
    if name.endswith('.woff2'):
        if not data.startswith(b'wOF2'):
            raise ValueError(name)
        weights = '200 800' if dest.stem == 'display' else '400 600'
        css += f'@font-face{{font-family:"{faces[dest.stem]}";src:url("{name}") format("woff2");font-weight:{weights};font-display:swap}}\n'
    elif b'OPEN FONT LICENSE' not in data.upper():
        raise ValueError(name)
    dest.write_bytes(data)
(brand / 'fonts.css').write_text(css,encoding='utf8')
