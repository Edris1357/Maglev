#!/usr/bin/env python3
"""Edris Downloader identity (fork redesign, v1.5.2): original arrow-in-ring mark.

Draws every launcher asset programmatically (PIL, 4x supersampled):
  assets/icon.png                        1024  gradient tile + mark (full bleed)
  assets/adaptive-icon.png               1024  transparent foreground, safe zone
  assets/adaptive-icon-monochrome.png    1024  white silhouette (themed icons)
  assets/splash-icon.png                 1024  transparent mark for the splash
  assets/favicon.png                       48
  assets/brand/edris-icon.svg / edris-mark.svg   vector sources of the same mark
  assets/app-icons/*                     all 20 alternate icons (same ids as before,
                                         new arrow geometry in 20 colourways) +
                                         previews.ts for Settings > Appearance
Geometry is shared: a bold down-arrow landing in a tray, ringed by an open
orbit with a gold comet dot. No upstream (train) artwork is used.
"""
import math, os
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
ASSETS = os.path.join(ROOT, "assets")
SS = 4  # supersample

# ---- shared geometry, 108x108 space (adaptive-icon canvas) -------------------
ARROW = "M48 24h12v28h13L54 74 35 52h13z"
TRAY = "M31 81h46v4a4 4 0 0 1-4 4H35a4 4 0 0 1-4-4z"
# orbit ring: circle r=40 centred 54,54, gap at top-right where the comet sits
RING_R, RING_W = 40.0, 4.2
COMET = (54 + RING_R * math.cos(math.radians(-48)), 54 + RING_R * math.sin(math.radians(-48)), 5.2)

def arrow_pts(s=1.0, cx=54.0, cy=54.0):
    raw = [(48,24),(60,24),(60,52),(73,52),(54,74),(35,52),(48,52)]
    return [(cx+(x-54)*s, cy+(y-54)*s) for x,y in raw]

def tray_pts(s=1.0, cx=54.0, cy=54.0):
    # rounded-bottom tray bar
    x0,y0,x1,y1,r = 31,81,77,89,4
    pts=[(x0,y0),(x1,y0),(x1,y1-r)]
    for a in range(0,91,15):
        pts.append((x1-r+r*math.cos(math.radians(a)), y1-r+r*math.sin(math.radians(a))))
    pts.append((x0+r,y1))
    for a in range(90,181,15):
        pts.append((x0+r+r*math.cos(math.radians(a)), y1-r+r*math.sin(math.radians(a))))
    return [(cx+(x-54)*s, cy+(y-54)*s) for x,y in pts]

def hex2rgb(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16) for i in (0,2,4))

def lerp(a,b,t): return tuple(round(a[i]+(b[i]-a[i])*t) for i in range(3))

def gradient(size, stops, diagonal=True):
    """stops: [(pos, hex)] -> RGB image, diagonal top-left to bottom-right."""
    small = Image.new('RGB',(256,256))
    px = small.load()
    cols=[(p,hex2rgb(c)) for p,c in stops]
    for y in range(256):
        for x in range(256):
            t=((x+y)/510) if diagonal else y/255
            for (p0,c0),(p1,c1) in zip(cols,cols[1:]):
                if p0<=t<=p1:
                    px[x,y]=lerp(c0,c1,(t-p0)/max(p1-p0,1e-6)); break
            else:
                px[x,y]=cols[-1][1]
    return small.resize((size,size), Image.BILINEAR)

def draw_mark(size, arrow_fill, tray_fill, ring_fill, comet_fill, scale=1.0, glow=None):
    """RGBA mark centred in size x size. Fills are RGB(A) tuples or gradient stop lists."""
    S=size*SS
    img=Image.new('RGBA',(S,S),(0,0,0,0))
    k=S/108.0*scale
    cx=cy=S/2
    def P(pts): return [(cx+(x-54)*k, cy+(y-54)*k) for x,y in pts]
    if glow:
        g=Image.new('RGBA',(S,S),(0,0,0,0)); gd=ImageDraw.Draw(g)
        gd.ellipse([cx-34*k,cy-34*k,cx+34*k,cy+34*k],fill=glow)
        img.alpha_composite(g.filter(ImageFilter.GaussianBlur(18*SS*scale)))
    d=ImageDraw.Draw(img)
    # orbit ring with a gap at the comet (top-right)
    if ring_fill:
        bbox=[cx-RING_R*k,cy-RING_R*k,cx+RING_R*k,cy+RING_R*k]
        d.arc(bbox,start=-28,end=322,fill=ring_fill,width=max(1,round(RING_W*k)))
    # arrow (solid or gradient via mask)
    mask=Image.new('L',(S,S),0); md=ImageDraw.Draw(mask)
    md.polygon(P(arrow_pts()),fill=255)
    if isinstance(arrow_fill,list):
        img.paste(gradient(S,arrow_fill),(0,0),mask)
    else:
        img.paste(Image.new('RGBA',(S,S),arrow_fill),(0,0),mask)
    d=ImageDraw.Draw(img)
    if tray_fill: d.polygon(P(tray_pts()),fill=tray_fill)
    if comet_fill:
        x,y,r=COMET; x,y=cx+(x-54)*k,cy+(y-54)*k; r*=k
        d.ellipse([x-r,y-r,x+r,y+r],fill=comet_fill)
    return img.resize((size,size),Image.LANCZOS)

NAVY=[(0,'#0B1B45'),(0.55,'#0A2A5E'),(1,'#063B4D')]
ARROW_GRAD=[(0.18,'#99F6E4'),(0.5,'#2DD4BF'),(0.82,'#0EA5E9')]
GOLD=hex2rgb('#F5C451')+(255,)
WHITE=(255,255,255,255)

def main_icon(size=1024):
    img=gradient(size,NAVY).convert('RGBA')
    # soft radial sheen top-left + faint orbit dots
    sheen=Image.new('RGBA',(size,size),(0,0,0,0)); sd=ImageDraw.Draw(sheen)
    sd.ellipse([-size*0.35,-size*0.45,size*0.75,size*0.55],fill=(56,189,248,52))
    img.alpha_composite(sheen.filter(ImageFilter.GaussianBlur(size//10)))
    mark=draw_mark(size,ARROW_GRAD,GOLD,(125,211,252,150),GOLD,scale=0.94,glow=(45,212,191,34))
    img.alpha_composite(mark)
    return img.convert('RGB')

os.makedirs(os.path.join(ASSETS,'brand'),exist_ok=True)
main_icon().save(os.path.join(ASSETS,'icon.png'))
draw_mark(1024,ARROW_GRAD,GOLD,(125,211,252,170),GOLD,scale=0.80).save(os.path.join(ASSETS,'adaptive-icon.png'))
draw_mark(1024,WHITE,WHITE,WHITE,WHITE,scale=0.80).save(os.path.join(ASSETS,'adaptive-icon-monochrome.png'))
draw_mark(1024,ARROW_GRAD,GOLD,(125,211,252,170),GOLD,scale=0.92).save(os.path.join(ASSETS,'splash-icon.png'))
main_icon(48).save(os.path.join(ASSETS,'favicon.png'))

# ---- vector sources -----------------------------------------------------------
def ring_path():
    # arc from -28deg to 322deg (i.e. the long way), as two arc segments
    def pt(a): return (54+RING_R*math.cos(math.radians(a)),54+RING_R*math.sin(math.radians(a)))
    x0,y0=pt(-28); xm,ym=pt(147); x1,y1=pt(322)
    return f"M{x0:.1f} {y0:.1f}A{RING_R} {RING_R} 0 1 1 {xm:.1f} {ym:.1f}A{RING_R} {RING_R} 0 0 1 {x1:.1f} {y1:.1f}"
cx,cy,cr=COMET
mark_svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108">
  <defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#7DF9E8"/><stop offset=".55" stop-color="#2DD4BF"/><stop offset="1" stop-color="#38BDF8"/>
  </linearGradient></defs>
  <path d="{ring_path()}" fill="none" stroke="#7DD3FC" stroke-opacity=".65" stroke-width="{RING_W}" stroke-linecap="round"/>
  <path d="{ARROW}" fill="url(#a)"/>
  <path d="{TRAY}" fill="#F5C451"/>
  <circle cx="{cx:.1f}" cy="{cy:.1f}" r="{cr}" fill="#F5C451"/>
</svg>
'''
icon_svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0B1B45"/><stop offset=".55" stop-color="#0A2A5E"/><stop offset="1" stop-color="#063B4D"/>
    </linearGradient>
    <linearGradient id="a" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#7DF9E8"/><stop offset=".55" stop-color="#2DD4BF"/><stop offset="1" stop-color="#38BDF8"/>
    </linearGradient>
  </defs>
  <rect width="108" height="108" fill="url(#bg)"/>
  <path d="{ring_path()}" fill="none" stroke="#7DD3FC" stroke-opacity=".6" stroke-width="{RING_W}" stroke-linecap="round"/>
  <path d="{ARROW}" fill="url(#a)"/>
  <path d="{TRAY}" fill="#F5C451"/>
  <circle cx="{cx:.1f}" cy="{cy:.1f}" r="{cr}" fill="#F5C451"/>
</svg>
'''
open(os.path.join(ASSETS,'brand','edris-mark.svg'),'w').write(mark_svg)
open(os.path.join(ASSETS,'brand','edris-icon.svg'),'w').write(icon_svg)

# ---- alternate launcher icons: same 20 ids, new geometry ----------------------
# id -> (tile bg, arrow, tray/comet, ring)
COLORWAYS={
 'teal':       ('#0A1B45','#2DD4BF','#F5C451','#38BDF8'),
 'all-dark':   ('#050A1A','#7DF9E8','#F5C451','#1E3A6E'),
 'lime':       ('#0B2E2A','#52F0B8','#F5C451','#0F766E'),
 'cyan':       ('#082F49','#38BDF8','#F5C451','#0C4A6E'),
 'mono':       ('#111827','#F9FAFB','#9CA3AF','#374151'),
 'mono-black': ('#000000','#FFFFFF','#D1D5DB','#262626'),
 'mono-white': ('#F8FAFC','#0F172A','#64748B','#CBD5E1'),
 'mono-gray':  ('#334155','#E2E8F0','#94A3B8','#475569'),
 'm-keycap-teal':  ('#0F766E','#ECFDF5','#F5C451','#115E59'),
 'm-keycap-lime':  ('#134E4A','#A7F3D0','#F5C451','#0F766E'),
 'm-keycap-light': ('#E0F2FE','#075985','#D97706','#7DD3FC'),
 'm-keycap-mono':  ('#1F2937','#F9FAFB','#F5C451','#111827'),
 'm-keycap-cyan':  ('#155E75','#CFFAFE','#F5C451','#164E63'),
 'm-bare-lime': ('#07130F','#52F0B8','#F5C451','#14532D'),
 'm-bare-teal': ('#04202B','#2DD4BF','#F5C451','#155E75'),
 'm-bare-mono': ('#0A0A0A','#FAFAFA','#A3A3A3','#262626'),
 'nose':  ('#1E1B4B','#A78BFA','#F5C451','#4C1D95'),
 'dash':  ('#0C1A3A','#60A5FA','#F5C451','#1D4ED8'),
 'crt':   ('#0A1628','#4ADE80','#FACC15','#166534'),
 'amber': ('#2A1A05','#F5C451','#FFF7E0','#92600A'),
}
IDS=list(COLORWAYS)
OUT=os.path.join(ASSETS,'app-icons')
for d in ('drawable','mipmap-anydpi','mipmap-anydpi-v26','values'):
    os.makedirs(os.path.join(OUT,d),exist_ok=True)
    for f in os.listdir(os.path.join(OUT,d)):
        if f.startswith('ic_launcher_alt_'): os.remove(os.path.join(OUT,d,f))

def ring_band():
    # filled annulus band (outer arc -28..322deg, inner arc back) so vector
    # drawables and fill-only previews render the orbit ring exactly.
    pts=[]
    a=-28
    while a<=322:
        pts.append((54+(RING_R+RING_W/2)*math.cos(math.radians(a)),54+(RING_R+RING_W/2)*math.sin(math.radians(a)))); a+=6
    a=322
    while a>=-28:
        pts.append((54+(RING_R-RING_W/2)*math.cos(math.radians(a)),54+(RING_R-RING_W/2)*math.sin(math.radians(a)))); a-=6
    return 'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)+'z'

def fg_paths(arrow,tray,ring,scale=0.86):
    t=f'translate({54-54*scale:.2f} {54-54*scale:.2f}) scale({scale})'
    return [(ring,ring_band(),False,t,False),(arrow,ARROW,False,t,False),
            (tray,TRAY,False,t,False),
            (tray,f"M{cx-cr:.1f} {cy}a{cr} {cr} 0 1 0 {2*cr:.1f} 0a{cr} {cr} 0 1 0 {-2*cr:.1f} 0z",False,t,False)]

def vector_xml(layers,viewport=108,size=108,translate=None):
    parts=[f'<?xml version="1.0" encoding="utf-8"?>\n<!-- Generated by scripts/build-edris-icons.py. Do not edit. -->\n'
           f'<vector xmlns:android="http://schemas.android.com/apk/res/android"\n'
           f'    android:width="{size}dp"\n    android:height="{size}dp"\n'
           f'    android:viewportWidth="{viewport}"\n    android:viewportHeight="{viewport}">']
    if translate: parts.append(f'    <group android:translateX="{translate}" android:translateY="{translate}">')
    for fill,d,even,transform,stroke in layers:
        m=__import__('re').match(r'translate\(([\d.]+) ([\d.]+)\) scale\(([\d.]+)\)',transform or '')
        grp=''
        if m: grp=f' android:translateX="{m.group(1)}" android:translateY="{m.group(2)}" android:scaleX="{m.group(3)}" android:scaleY="{m.group(3)}"'
        if stroke:
            parts.append(f'    <group{grp}><path android:strokeColor="{fill}" android:strokeWidth="{RING_W}" '
                         f'android:strokeLineCap="round" android:pathData="{d}"/></group>')
        else:
            parts.append(f'    <group{grp}><path android:fillColor="{fill}" android:pathData="{d}"/></group>')
    if translate: parts.append('    </group>')
    parts.append('</vector>\n')
    return '\n'.join(parts)

# shared monochrome drawable
mono=[('#FFFFFF',d,False,t,s) for _,d,_,t,s in fg_paths('#FFFFFF','#FFFFFF','#FFFFFF')]
open(os.path.join(OUT,'drawable','ic_launcher_alt_mono_arrow.xml'),'w').write(vector_xml(mono))

colors=set()
previews={}
for i,(bg,arrow,tray,ring) in COLORWAYS.items():
    rid=i.replace('-','_'); colors.add(bg)
    layers=fg_paths(arrow,tray,ring)
    open(os.path.join(OUT,'drawable',f'ic_launcher_alt_{rid}_fg.xml'),'w').write(vector_xml(layers))
    open(os.path.join(OUT,'mipmap-anydpi-v26',f'ic_launcher_alt_{rid}.xml'),'w').write(
        '<?xml version="1.0" encoding="utf-8"?>\n<!-- Generated by scripts/build-edris-icons.py. Do not edit. -->\n'
        '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
        f'    <background android:drawable="@color/ic_launcher_alt_bg_{bg[1:]}" />\n'
        f'    <foreground android:drawable="@drawable/ic_launcher_alt_{rid}_fg" />\n'
        '    <monochrome android:drawable="@drawable/ic_launcher_alt_mono_arrow" />\n</adaptive-icon>\n')
    legacy=[(bg,'M0 0h108v108H0z',False,None,False)]+layers
    open(os.path.join(OUT,'mipmap-anydpi',f'ic_launcher_alt_{rid}.xml'),'w').write(
        vector_xml(legacy,viewport=72,size=48,translate=-18))
    previews[i]=[(bg,'M0 0h108v108H0z',False,None)]+[(f,d,e,t) for f,d,e,t,_ in layers]

with open(os.path.join(OUT,'values','ic_launcher_alt_colors.xml'),'w') as f:
    f.write('<?xml version="1.0" encoding="utf-8"?>\n<!-- Generated by scripts/build-edris-icons.py. Do not edit. -->\n<resources>\n')
    for c in sorted(colors):
        f.write(f'    <color name="ic_launcher_alt_bg_{c[1:]}">{c}</color>\n')
    f.write('</resources>\n')

# previews.ts (same contract as before: [fill, d, evenOdd, transform?])
shapes=[]; index={}
def shape_id(d):
    if d not in index: index[d]=len(shapes); shapes.append(d)
    return index[d]
lines=['// Generated by scripts/build-edris-icons.py. Do not edit.',
       '// Preview artwork for Settings > Appearance > App icon, in the same 108 x 108 space as the launcher',
       '// icons. A layer is [fill, shape, evenodd, transform?]. These colours belong to the icons themselves.',
       '']
entries=[]
for i in IDS:
    rows=[]
    for fill,d,even,t in previews[i]:
        sid=shape_id(d)
        rows.append(f"    ['{fill}', d{sid}, {'true' if even else 'false'}" + (f", '{t}'" if t else '') + '],')
    entries.append(f"  '{i}': [\n" + '\n'.join(rows) + '\n  ],')
for n,d in enumerate(shapes):
    lines.append(f"const d{n} = '{d}';")
lines += ['', '/** One filled path: [fill, path data, evenodd, optional SVG transform]. */',
          'export type PreviewLayer = readonly [fill: string, d: string, evenOdd: boolean, transform?: string];',
          '', '/** The part of the 108 square a launcher shows (the middle 72). Draw each preview with this viewBox. */',
          "export const APP_ICON_PREVIEW_VIEWBOX = '18 18 72 72';", '',
          'export const APP_ICON_PREVIEWS: Readonly<Record<string, readonly PreviewLayer[]>> = {']
lines += entries
lines.append('};\n')
open(os.path.join(OUT,'previews.ts'),'w').write('\n'.join(lines))
print('icons written:', len(IDS), 'alternates + main/adaptive/mono/splash/favicon')
