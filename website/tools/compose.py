"""Compose the poscura.ca replacement images from real app screenshots (shots/).
Each canvas is rendered at its original pixel size (@1x) and at @2x, transparent background."""
import base64, sys
from playwright.sync_api import sync_playwright

S = "website/tools/shots/"
OUT = sys.argv[1]


def uri(name):
    ext = "jpeg" if name.endswith(".jpg") else "png"
    return f"data:image/{ext};base64," + base64.b64encode(open(S + name, "rb").read()).decode()


SIG = ('<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="#fff"><rect x="2" y="15" width="3.5" height="6" rx="1"/><rect x="7.5" y="11" width="3.5" height="10" rx="1"/><rect x="13" y="7" width="3.5" height="14" rx="1"/><rect x="18.5" y="3" width="3.5" height="18" rx="1"/></svg>'
       '<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M2 9a15 15 0 0 1 20 0"/><path d="M5.5 12.5a10 10 0 0 1 13 0"/><path d="M9 16a5 5 0 0 1 6 0"/><circle cx="12" cy="19.5" r="1" fill="#fff"/></svg>'
       '<svg width="{s}" height="{s}" viewBox="0 0 28 24" fill="none"><rect x="1" y="6" width="22" height="12" rx="3.5" stroke="#fff" stroke-opacity=".5" stroke-width="1.6"/><rect x="3" y="8" width="16" height="8" rx="2" fill="#fff"/><rect x="24.5" y="10" width="2" height="4" rx="1" fill="#fff" fill-opacity=".5"/></svg>')


FRAME = False  # poscura.ca shows the app screens on their own, as rounded cards, with no phone frame


def phone(img, h, x, y, rot=0, z=2, glow=True, frame=None):
    """A 390x844 app screen: a rounded card (FRAME = False) or inside an iPhone-style frame; h = outer height in px"""
    if not (FRAME if frame is None else frame):
        w = h * 410 / (864 + 48)
        ch = w * 844 / 390
        return (f'<div class="card" style="left:{x}px;top:{y + (h - ch) / 2}px;width:{w}px;height:{ch}px;border-radius:{w*0.075}px;'
                f'transform:rotate({rot}deg);z-index:{z};{"" if glow else "box-shadow:none"}"><img src="{uri(img)}"/></div>')
    # real proportions: thin titanium band, black bezel, screen 390 x (844 + status bar)
    w = h * 410 / (864 + 48)
    ring, bez = w * 0.012, w * 0.03
    r = w * 0.165
    inner = w - 2 * (ring + bez)
    sb = inner * 48 / 390
    fs = sb * 0.36
    btn = lambda side, top, hh: f'<i class="btn" style="{side}:{-w*0.009}px;top:{h*top}px;height:{h*hh}px;width:{w*0.012}px"></i>'
    return f"""
<div class="phone" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;border-radius:{r}px;padding:{ring}px;transform:rotate({rot}deg);z-index:{z};{'' if glow else 'box-shadow:none'}">
  {btn('left',.18,.045)}{btn('left',.26,.075)}{btn('left',.35,.075)}{btn('right',.27,.11)}
  <div class="bez" style="border-radius:{r-ring}px;padding:{bez}px">
  <div class="screen" style="border-radius:{r-ring-bez}px">
    <div class="sb" style="height:{sb}px;font-size:{fs}px;padding:0 {sb*0.62}px"><b>9:41</b><span>{SIG.format(s=fs*1.05)}</span></div>
    <img src="{uri(img)}" style="height:calc(100% - {sb}px)"/>
    <div class="island" style="width:{inner*0.3}px;height:{inner*0.088}px;top:{inner*0.03}px"></div>
  </div></div>
</div>"""


CSS = """
*{margin:0;box-sizing:border-box} html,body{background:transparent;overflow:hidden}
.c{position:relative;overflow:hidden}
.phone{position:absolute;background:linear-gradient(135deg,#b9bec7 0%,#5b616b 12%,#2a2e35 35%,#1c1f24 60%,#4d535d 85%,#aab0ba 100%);
  box-shadow:0 0 0 .5px rgba(255,255,255,.25) inset,0 0 0 1.5px rgba(80,160,255,.5),0 0 12px rgba(47,140,255,.35),0 0 24px rgba(47,140,255,.15),0 30px 50px -25px rgba(0,0,0,.9)}
.phone .bez{width:100%;height:100%;background:#000;box-shadow:0 0 0 1px rgba(255,255,255,.06) inset}
.btn{position:absolute;display:block;border-radius:2px;background:linear-gradient(90deg,#3a3f47,#9aa0a9,#3a3f47)}
.phone .screen{position:relative;width:100%;height:100%;overflow:hidden;background:#05070b}
.phone img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
.sb{display:flex;align-items:center;justify-content:space-between;color:#fff;font-family:-apple-system,"SF Pro Text","Inter",sans-serif;background:#05070b}.sb span{display:flex;gap:.3em;align-items:center}
.island{position:absolute;left:50%;transform:translateX(-50%);background:#000;border-radius:999px}
.glow{position:absolute;border-radius:50%;filter:blur(40px);opacity:.55}
.card{position:absolute;overflow:hidden;background:#05070b;box-shadow:0 0 0 1px rgba(140,180,240,.16),0 40px 70px -25px rgba(0,0,0,.9),0 0 70px -12px rgba(47,140,255,.35)}
.card img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
.win{position:absolute;border-radius:14px;overflow:hidden;background:#0b0f17;
  box-shadow:0 0 0 1px rgba(255,255,255,.08),0 30px 70px -25px rgba(0,0,0,.9),0 0 70px -20px rgba(47,140,255,.35)}
.win .bar{height:22px;background:#141a24;display:flex;align-items:center;gap:6px;padding:0 10px}
.win .bar i{width:8px;height:8px;border-radius:50%;display:block}
.win img{display:block;width:100%}
.photo{position:absolute;border-radius:18px;overflow:hidden;box-shadow:0 30px 70px -30px rgba(0,0,0,.9)}
.photo img{width:100%;height:100%;object-fit:cover}
svg.net{position:absolute;inset:0}
.zoom{position:absolute;border-radius:16px;box-shadow:0 0 0 1px rgba(140,180,240,.22),0 26px 50px -20px rgba(0,0,0,.95),0 0 50px -14px rgba(47,140,255,.45)}
.cam{border-radius:24px}
.persp{position:absolute;inset:0;perspective:1400px}
.persp .win{transform:rotateY(18deg) rotateX(4deg);transform-origin:left center}
"""


def net(w, h, pts, edges, col="#2fb8d6"):
    lines = "".join(f'<line x1="{pts[a][0]}" y1="{pts[a][1]}" x2="{pts[b][0]}" y2="{pts[b][1]}" stroke="{col}" stroke-opacity=".6" stroke-width="1.8"/>' for a, b in edges)
    dots = "".join(f'<circle cx="{x}" cy="{y}" r="{3.2 if i%3 else 5}" fill="{col}" fill-opacity=".9"/><circle cx="{x}" cy="{y}" r="11" fill="{col}" fill-opacity=".12"/>' for i, (x, y) in enumerate(pts))
    return f'<svg class="net" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{lines}{dots}</svg>'


def deco(w=650, h=500, flip=False):
    """poscura.ca's background ornaments: dark rings, striped circles, dot clusters, a dashed gauge ring, soft discs"""
    def X(x): return w - x if flip else x
    def dots(cx, cy, r, step=9, col="#3a6fa8"):
        out = []
        for i in range(-r, r + 1, step):
            for j in range(-r, r + 1, step):
                if i * i + j * j <= r * r and (i // step + j // step) % 2 == 0:
                    out.append(f'<circle cx="{cx+i}" cy="{cy+j}" r="1.7" fill="{col}" fill-opacity=".8"/>')
        return "".join(out)
    def stripes(cx, cy, r, ang, uid, col="#1f2f4a"):
        return (f'<clipPath id="s{uid}"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath>'
                f'<g clip-path="url(#s{uid})" transform="rotate({ang} {cx} {cy})">'
                + "".join(f'<rect x="{cx-r+k}" y="{cy-r}" width="2.2" height="{2*r}" fill="{col}"/>' for k in range(0, 2 * r, 6)) + "</g>")
    dash = "".join(f'<line x1="{X(470)}" y1="{60-52}" x2="{X(470)}" y2="{60-40}" stroke="#1d2c46" stroke-width="7" stroke-linecap="round" transform="rotate({a} {X(470)} 60)"/>' for a in range(-120, 121, 20))
    svg = (f'<svg class="net" viewBox="0 0 {w} {h}" width="{w}" height="{h}" style="z-index:0">'
           f'<circle cx="{X(60)}" cy="{150}" r="22" fill="none" stroke="#14243f" stroke-width="7"/>'
           + stripes(X(70), 340, 62, 0, 1)
           + dash
           + f'<circle cx="{X(555)}" cy="{345}" r="72" fill="#0f1c33"/>'
           + stripes(X(545), 258, 22, 35, 2, "#2a3d5e")
           + f'<circle cx="{X(470)}" cy="{445}" r="34" fill="none" stroke="#14243f" stroke-width="7"/>'
           + dots(X(600), 175, 30) + dots(X(555), 445, 24) + dots(X(150), 470, 20)
           + "</svg>")
    return svg


def glow(x, y, d, col):
    return f'<div class="glow" style="left:{x-d/2}px;top:{y-d/2}px;width:{d}px;height:{d}px;background:{col}"></div>'


def window(img, x, y, w):
    return f'<div class="win" style="left:{x}px;top:{y}px;width:{w}px"><div class="bar"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i></div><img src="{uri(img)}"/></div>'


def crop(img, sx, sy, sw, sh, x, y, w, iw=1170, ih=2532, rot=0, z=4, cls="zoom"):
    """a floating card showing one region (sx, sy, sw, sh) of a screenshot, w px wide"""
    k = w / sw
    return (f'<div class="{cls}" style="left:{x}px;top:{y}px;width:{w}px;height:{sh*k}px;transform:rotate({rot}deg);z-index:{z};'
            f'background:url({uri(img)}) {-sx*k}px {-sy*k}px/{iw*k}px {ih*k}px no-repeat"></div>')


def lead(pts, col="#5aa8ff"):
    """dashed leader lines from the phone to the zoomed cards"""
    return "".join(f'<svg class="net" viewBox="0 0 650 500" width="650" height="500" style="z-index:1"><path d="M{a} {b} C{(a+c)/2} {b}, {(a+c)/2} {d}, {c} {d}" fill="none" stroke="{col}" stroke-opacity=".55" stroke-width="1.6" stroke-dasharray="4 5"/>'
                   f'<circle cx="{a}" cy="{b}" r="3.5" fill="{col}"/></svg>' for a, b, c, d in pts)


def side_photo(img, x, y, w, h, sx, sy, k, iw=942, ih=552):
    """one side of the office photo: the region from (sx, sy) at scale k, in a w x h panel"""
    return (f'<div class="photo" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;'
            f'background:url({uri(img)}) {-sx*k}px {-sy*k}px/{iw*k}px {ih*k}px no-repeat"></div>')


def live_card_mirrored(x, y, w):
    """the live-check card with her facing right (into the picture): the camera photo (posture-head.jpg) mirrored, the
    angle drawn again on top (Tragus, C7, 17°), and the app's own alert and Posture now / Session panel from live4.png"""
    h = w * 1948 / 1048
    k = max(w / 941, h / 1672); ox = (w - 941 * k) / 2
    P = lambda px, py: ((941 - px) * k + ox, py * k)
    ex, ey = P(448, 595); cx, cy = P(510, 636)
    s = w / 250
    svg = (f'<svg viewBox="0 0 {w} {h}" width="{w}" height="{h}" style="position:absolute;inset:0;font-family:Quicksand,Inter,sans-serif">'
           f'<line x1="{cx}" y1="{cy}" x2="{cx}" y2="{cy-60*s}" stroke="#fff" stroke-opacity=".8" stroke-width="{1.4*s}" stroke-dasharray="{4*s} {3*s}"/>'
           f'<path d="M{cx} {cy} L{cx} {cy-26*s} A{26*s} {26*s} 0 0 1 {cx+16*s} {cy-20*s} Z" fill="#ef4444" fill-opacity=".45"/>'
           f'<line x1="{cx}" y1="{cy}" x2="{ex}" y2="{ey}" stroke="#ef4444" stroke-width="{2.6*s}" stroke-linecap="round"/>'
           f'<circle cx="{ex}" cy="{ey}" r="{5.5*s}" fill="#ef4444" fill-opacity=".35" stroke="#ef4444" stroke-width="{1.6*s}"/><circle cx="{ex}" cy="{ey}" r="{2.2*s}" fill="#fff"/>'
           f'<circle cx="{cx}" cy="{cy}" r="{5.5*s}" fill="#ef4444" fill-opacity=".35" stroke="#fff" stroke-opacity=".8" stroke-width="{1.4*s}"/><circle cx="{cx}" cy="{cy}" r="{2.2*s}" fill="#ef4444"/>'
           f'<text x="{ex+9*s}" y="{ey-8*s}" fill="#fff" font-size="{9*s}" font-weight="600">Tragus</text>'
           f'<text x="{cx-8*s}" y="{cy+6*s}" fill="#ef4444" font-size="{17*s}" font-weight="700" text-anchor="end">17°</text>'
           f'<text x="{cx-2*s}" y="{cy+16*s}" fill="#fff" fill-opacity=".85" font-size="{7.5*s}" font-weight="600">C7</text></svg>')
    photo = (f'<div style="position:absolute;inset:0;background:url({uri("posture-head.jpg")}) {ox}px 0/{941*k}px {1672*k}px no-repeat;transform:scaleX(-1)"></div>'
             f'<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,7,11,.25),transparent 25%,transparent 75%,rgba(5,7,11,.4))"></div>')
    kk = w / 1048
    alert = (f'<div style="position:absolute;left:{(124-50)*kk}px;top:{(306-268)*kk}px;width:{898*kk}px;height:{173*kk}px;border-radius:{26*kk}px;'
             f'background:url({uri("live4.png")}) {-124*kk}px {-306*kk}px/{1170*kk}px {2532*kk}px no-repeat"></div>')
    panel = (f'<div style="position:absolute;left:0;bottom:0;width:{w}px;height:{(2213-1990)*kk}px;'
             f'background:url({uri("live4.png")}) {-50*kk}px {-1990*kk}px/{1170*kk}px {2532*kk}px no-repeat"></div>')
    return (f'<div class="zoom cam" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;z-index:3;overflow:hidden;background:#05070b">'
            + photo + svg + alert + panel + '</div>')


CANVASES = {
    # hero: as on the live site's hero — the office around the desk on both sides (desk and monitor left, her chair
    # and the night window right) and the phone standing where she sits, so she appears once, in the live check
    "hero": (1416, 825, lambda: "".join([
        glow(708, 430, 760, "radial-gradient(#1e6fd9,transparent 70%)"),
        net(1416, 825, [(40, 300), (210, 80), (330, 360), (120, 560), (280, 760), (520, 120), (600, 470), (470, 690),
                        (930, 40), (1040, 330), (1150, 120), (1330, 220), (1240, 470), (1390, 600), (1120, 700), (1300, 800), (820, 780), (20, 700)],
            [(0, 1), (0, 2), (1, 2), (0, 3), (2, 3), (3, 4), (2, 6), (1, 5), (5, 2), (5, 6), (6, 7), (3, 7), (4, 7), (3, 17), (17, 4),
             (5, 8), (8, 10), (8, 9), (9, 10), (10, 11), (11, 12), (9, 12), (12, 13), (11, 13), (12, 14), (13, 15), (14, 15), (14, 16), (7, 16), (6, 9)]),
        side_photo("office-night.jpg", 150, 160, 420, 540, 0, 150, 1.8),
        side_photo("office-night.jpg", 846, 160, 420, 540, 606, 150, 1.8),
        net(1416, 825, [(150, 330), (330, 360), (470, 520), (250, 640), (330, 200)], [(0, 1), (1, 2), (2, 3), (1, 3), (1, 4), (4, 0)]),
        phone("live4z.png", 760, 708 - 760 * 410 / 912 / 2, 32, frame=True),
    ])),
    # real-time: as on the live site — the live check on its own as the camera card (she appears once), beside the
    # original posture icons and the devices tile (rt_base@2x.png keeps those; only its right part is used)
    "real-time": (650, 500, lambda: "".join([
        f'<div style="position:absolute;inset:0;background:url({uri("rt_base@2x.png")}) 0 0/650px 500px no-repeat;clip-path:inset(0 0 0 392px)"></div>',
        glow(190, 250, 380, "radial-gradient(#1e6fd9,transparent 70%)"),
        live_card_mirrored(50, 18, 250),
        # in place of the desktop window: the scores of past checks from the desktop app, so the card says "every check is kept"
        crop("desklive3.png", 2172, 62, 626, 646, 212, 296, 180, iw=2880, ih=1800, rot=-2.5, z=4),
    ])),
    # understand-what: the post-session report taken apart — Posture Overview (score, duration, level) and the body map
    # on the left, Smart Guidance (workplace tips, daily habits, the workout plan) large on the right
    "understand-what": (650, 500, lambda: "".join([
        deco(flip=False),
        glow(330, 260, 420, "radial-gradient(#1aa6b7,transparent 70%)"),
        crop("d_report.png", 281, 89, 549, 298, 22, 34, 292, iw=1440, ih=900, rot=-2, z=4),
        crop("d_report.png", 281, 404, 549, 388, 34, 218, 280, iw=1440, ih=900, rot=1.5, z=3),
        crop("d_report.png", 859, 89, 549, 597, 336, 66, 296, iw=1440, ih=900, rot=2, z=5),
    ])),
    # personalized-workouts: a guided exercise (her neck stretch, ready to play) beside two phones fanned like cards —
    # today's plan behind, the exercise list in front — with one exercise row lifted out
    "personalized-workouts": (650, 500, lambda: "".join([
        deco(flip=True),
        glow(330, 260, 420, "radial-gradient(#5b5bf0,transparent 70%)"),
        f'<div class="photo" style="left:16px;top:52px;width:300px;height:200px;transform:rotate(-3deg);z-index:4;box-shadow:0 0 0 1px rgba(140,180,240,.22),0 26px 50px -20px rgba(0,0,0,.95),0 0 50px -14px rgba(91,91,240,.5)">'
        f'<img src="{uri("workout-photo.jpg")}" style="object-position:45% 30%"/>'
        '<div style="position:absolute;inset:0;background:linear-gradient(180deg,transparent 55%,rgba(5,7,11,.55))"></div>'
        '<div style="position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px;border-radius:50%;background:rgba(10,14,24,.55);backdrop-filter:blur(6px);box-shadow:0 0 0 1px rgba(255,255,255,.35)"><svg viewBox="0 0 24 24" width="22" height="22" style="margin:12px 0 0 13px" fill="#fff"><path d="M7 5.5v13l11-6.5z"/></svg></div></div>',
        phone("wlist.png", 420, 262, 50, rot=-6, z=2),
        phone("exlist.png", 450, 420, 22, rot=5, z=3),
        crop("exlist.png", 40, 1728, 1090, 228, 26, 330, 300, rot=-2, z=5),
    ])),
    # community-support: the desktop feed in perspective, replies from a post floating out of it
    "community-support": (650, 500, lambda: "".join([
        deco(flip=False),
        glow(300, 250, 420, "radial-gradient(#1e6fd9,transparent 70%)"),
        '<div class="persp">' + window("d_community.png", 20, 95, 430) + '</div>',
        crop("post.png", 40, 230, 1090, 680, 352, 42, 262, rot=3, z=4),
        crop("post.png", 40, 1010, 1090, 350, 388, 252, 236, rot=-2, z=5),
        crop("post.png", 160, 1370, 980, 300, 412, 370, 206, rot=2, z=6),
    ])),
    # devices (prototype site only, download banner): the desktop app's report in a window and the phone's live check
    # in front, so the banner shows both kinds of device
    "devices": (900, 640, lambda: "".join([
        glow(470, 330, 620, "radial-gradient(#1e6fd9,transparent 70%)"),
        window("d_report.png", 30, 90, 700),
        phone("live4z.png", 560, 620, 50, z=3),
    ])),
}

with sync_playwright() as p:
    b = p.chromium.launch()
    for name, (w, h, body) in CANVASES.items():
        html = f"<html><head><style>{CSS}</style></head><body><div class='c' style='width:{w}px;height:{h}px'>{body()}</div></body></html>"
        for scale, suffix in ((1, ""), (2, "@2x"), (3, "@3x")):
            pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=scale)
            pg.set_content(html)
            pg.wait_for_timeout(300)
            pg.screenshot(path=f"{OUT}/{name}{suffix}.png", omit_background=True)
            pg.close()
    b.close()
