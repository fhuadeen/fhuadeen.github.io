"""QR code with the FB logo in a white box in the middle (error correction H)."""
import sys
import segno
from PIL import Image, ImageDraw

URL, OUT = sys.argv[1], sys.argv[2]
NAVY, ORANGE = '#213161', '#ff7a57'
LOGO_VB = (-40, -40, 1613, 2010)  # viewBox of assets/imgs/logo.svg
LOGO_NAVY = [[(262,0),(613,0),(351,1930),(0,1930)], [(1065,0),(1416,0),(1154,1930),(803,1930)]]
LOGO_ORANGE = [[(193,488),(550,488),(354,1930),(-3,1930)], [(34,316),(1533,304),(1500,650),(0,664)],
               [(31,982),(1414,971),(1384,1316),(0,1330)]]

q = segno.make(URL, error='h', micro=False)
m = [list(r) for r in q.matrix]
n, border = len(m), 2
size = n + 2 * border
box = round(n * 0.24) | 1          # odd number of modules, ~24% of the width
start = (n - box) // 2
def in_box(r, c):
    return start - 0 <= r < start + box and start <= c < start + box

# Logo placement inside the box (in module units, before the border offset)
pad = box * 0.16
lw, lh = LOGO_VB[2], LOGO_VB[3]
scale = (box - 2 * pad) / max(lw, lh)
ox = start + (box - lw * scale) / 2 - LOGO_VB[0] * scale
oy = start + (box - lh * scale) / 2 - LOGO_VB[1] * scale
def pts(poly, k=1.0, off=0.0):
    return [((ox + x * scale + border) * k + off, (oy + y * scale + border) * k + off) for x, y in poly]

# SVG
cells = ''.join(f'M{c+border} {r+border}h1v1h-1z' for r in range(n) for c in range(n) if m[r][c] and not in_box(r, c))
def poly_svg(polys, colour):
    return ''.join('<polygon fill="%s" points="%s"/>' % (colour, ' '.join(f'{x:.3f},{y:.3f}' for x, y in pts(p))) for p in polys)
bx = start + border
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" role="img" aria-label="QR code to {URL}">'
       f'<title>Fhuad Balogun: scan to swap contacts</title>'
       f'<rect width="{size}" height="{size}" fill="#fff"/>'
       f'<path fill="{NAVY}" d="{cells}"/>'
       f'<rect x="{bx+0.3}" y="{bx+0.3}" width="{box-0.6}" height="{box-0.6}" rx="1.4" fill="#fff" stroke="{NAVY}" stroke-width="0.25"/>'
       f'{poly_svg(LOGO_NAVY, NAVY)}{poly_svg(LOGO_ORANGE, ORANGE)}</svg>')
open(OUT + '.svg', 'w').write(svg)

# PNG (20 px per module)
k = 20
img = Image.new('RGB', (size * k, size * k), 'white')
d = ImageDraw.Draw(img)
for r in range(n):
    for c in range(n):
        if m[r][c] and not in_box(r, c):
            d.rectangle([(c + border) * k, (r + border) * k, (c + border + 1) * k - 1, (r + border + 1) * k - 1], fill=NAVY)
d.rounded_rectangle([(bx + 0.3) * k, (bx + 0.3) * k, (bx + box - 0.3) * k, (bx + box - 0.3) * k], radius=1.4 * k,
                    fill='white', outline=NAVY, width=max(1, round(0.25 * k)))
for p in LOGO_NAVY:
    d.polygon(pts(p, k), fill=NAVY)
for p in LOGO_ORANGE:
    d.polygon(pts(p, k), fill=ORANGE)
img.save(OUT + '.png', optimize=True)
print('version', q.version, 'modules', n, 'box', box)
