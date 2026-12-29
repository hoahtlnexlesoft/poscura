"""Record the poscura.ca demo video from the live app: a phone, centred on a dark office backdrop,
walking through Dashboard -> live check -> session report -> Workout -> exercises -> Community.
Records 1920x1080 webm with Playwright; converted to mp4 afterwards."""
import base64, json
from playwright.sync_api import sync_playwright

B = "http://127.0.0.1:5173"
U = json.dumps({"email": "sam@poscura.app", "firstName": "Sam", "lastName": "Miller", "initials": "SM", "plan": "Premium"})
WOFF = "website/tools/quicksand.woff2"
CSS = "@font-face{font-family:'Quicksand';font-style:normal;font-weight:300 700;font-display:block;src:url(https://fonts.gstatic.com/q.woff2) format('woff2')}"
bg = "data:image/jpeg;base64," + base64.b64encode(open("website/tools/shots/office-night.jpg", "rb").read()).decode()

SIG = '<svg width="17" height="17" viewBox="0 0 24 24" fill="#fff"><rect x="2" y="15" width="3.5" height="6" rx="1"/><rect x="7.5" y="11" width="3.5" height="10" rx="1"/><rect x="13" y="7" width="3.5" height="14" rx="1"/><rect x="18.5" y="3" width="3.5" height="18" rx="1"/></svg><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M2 9a15 15 0 0 1 20 0"/><path d="M5.5 12.5a10 10 0 0 1 13 0"/><path d="M9 16a5 5 0 0 1 6 0"/><circle cx="12" cy="19.5" r="1" fill="#fff"/></svg><svg width="17" height="17" viewBox="0 0 28 24" fill="none"><rect x="1" y="6" width="22" height="12" rx="3.5" stroke="#fff" stroke-opacity=".5" stroke-width="1.6"/><rect x="3" y="8" width="16" height="8" rx="2" fill="#fff"/><rect x="24.5" y="10" width="2" height="4" rx="1" fill="#fff" fill-opacity=".5"/></svg>'
PAGE = f"""<html><head><style>
*{{margin:0}} body{{position:fixed;inset:0;width:1920px;height:1080px;overflow:hidden;background:#05070b;font-family:Quicksand,sans-serif}}
.bg{{position:absolute;inset:-40px;background:url({bg}) center/cover;filter:blur(26px) brightness(.38) saturate(1.2)}}
.glow{{position:absolute;left:50%;top:50%;width:900px;height:900px;transform:translate(-50%,-50%);background:radial-gradient(rgba(47,140,255,.28),transparent 65%)}}
.phone{{position:absolute;left:50%;top:50%;width:430px;height:938px;transform:translate(-50%,-50%) scale(1.06);border-radius:70px;padding:5px;
  background:linear-gradient(135deg,#b9bec7 0%,#5b616b 12%,#2a2e35 35%,#1c1f24 60%,#4d535d 85%,#aab0ba 100%);
  box-shadow:0 0 0 .5px rgba(255,255,255,.25) inset,0 60px 110px -35px rgba(0,0,0,.95),0 0 100px -10px rgba(47,140,255,.4)}}
.bez{{width:420px;height:928px;border-radius:65px;background:#000;padding:9px;box-sizing:border-box;box-shadow:0 0 0 1px rgba(255,255,255,.06) inset}}
.btn{{position:absolute;width:5px;border-radius:2px;background:linear-gradient(90deg,#3a3f47,#9aa0a9,#3a3f47)}}
.scr{{position:relative;width:402px;height:910px;border-radius:56px;overflow:hidden;background:#05070b}}
.sb{{height:40px;display:flex;align-items:center;justify-content:space-between;padding:0 30px;color:#fff;font:600 15px -apple-system,Inter,sans-serif}}
iframe{{border:0;background:#05070b;width:390px;height:844px;transform:scale(1.0308);transform-origin:0 0;display:block}}
.isl{{position:absolute;left:50%;top:11px;width:122px;height:35px;margin-left:-61px;background:#000;border-radius:20px;z-index:2}}
.fade{{position:absolute;inset:0;background:#05070b;opacity:1;transition:opacity .6s;pointer-events:none;z-index:5}}
</style></head><body><div class="bg"></div><div class="glow"></div>
<div class="phone"><i class="btn" style="left:-4px;top:170px;height:40px"></i><i class="btn" style="left:-4px;top:245px;height:70px"></i><i class="btn" style="left:-4px;top:330px;height:70px"></i><i class="btn" style="right:-4px;top:255px;height:100px"></i><div class="bez"><div class="scr"><div class="isl"></div><div class="sb"><span>9:41</span><span style="display:flex;gap:5px;align-items:center">{SIG}</span></div>
<iframe id="f" src="/?demo=today"></iframe></div></div></div><div class="fade" id="fade"></div></body></html>"""


def fonts(ctx):
    ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, content_type="text/css", body=CSS))
    ctx.route("https://fonts.gstatic.com/**", lambda r: r.fulfill(status=200, content_type="font/woff2", body=open(WOFF, "rb").read()))


with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1920, "height": 1080}, record_video_dir="rec", record_video_size={"width": 1920, "height": 1080})
    fonts(ctx)
    ctx.add_init_script(f"localStorage.setItem('poscura.auth', {json.dumps(U)})")
    # the app inside the phone is a phone: its screen is 390x844 and touch, so it never takes the computer layout
    ctx.add_init_script("if (window !== window.top) { for (const [k,v] of [['width',390],['height',844],['availWidth',390],['availHeight',844]]) Object.defineProperty(screen,k,{get:()=>v}); }")
    pg = ctx.new_page()
    ctx.route(B + "/__demo", lambda r: r.fulfill(status=200, content_type="text/html", body=PAGE))
    pg.goto(B + "/__demo", wait_until="load")
    f = pg.frame_locator("#f")
    fr = lambda: pg.frame(url=lambda u: "127.0.0.1" in u and u != pg.url) or pg.frames[1]
    pg.wait_for_timeout(3500)

    def fade(on):
        pg.evaluate(f"document.getElementById('fade').style.opacity={1 if on else 0}")
        pg.wait_for_timeout(650)

    def go(path, settle=2200):
        fade(True)
        pg.evaluate(f"document.getElementById('f').src='{path}'")
        pg.wait_for_timeout(settle)
        fade(False)

    def scroll(dy, steps=40, ms=40):
        for _ in range(steps):
            pg.evaluate(f"(()=>{{const d=document.getElementById('f').contentWindow; const m=d.document.querySelector('main')||d.document.scrollingElement; (m.scrollHeight>m.clientHeight+5?m:d.document.scrollingElement).scrollBy(0,{dy/steps})}})()")
            pg.wait_for_timeout(ms)

    T0 = pg.evaluate("performance.now()")
    marks = {}
    def mark(n): marks[n] = (pg.evaluate("performance.now()") - T0) / 1000

    # 1 Dashboard
    fade(False); mark("dashboard"); pg.wait_for_timeout(2200); scroll(700, 50, 45); pg.wait_for_timeout(1200)
    # 2 Live check
    go("/posture-monitor"); mark("monitor"); pg.wait_for_timeout(1500)
    f.get_by_role("button", name="Start monitoring").first.click()
    pg.wait_for_timeout(11000)
    # 3 Session report
    go("/posture-monitor?report=painsharp", 2600); mark("report"); pg.wait_for_timeout(2500); scroll(900, 70, 45); pg.wait_for_timeout(1500); scroll(700, 50, 45); pg.wait_for_timeout(1500)
    # 4 Body part detail
    go("/body-part/head?from=session"); mark("bodypart"); pg.wait_for_timeout(2500); scroll(500, 40, 45); pg.wait_for_timeout(1500)
    # 5 Workout
    go("/workout?demo=today"); mark("workout"); pg.wait_for_timeout(2500); scroll(650, 50, 45); pg.wait_for_timeout(1800)
    # 6 Exercises
    go("/workout?exercises=true"); mark("exercises"); pg.wait_for_timeout(3200)
    # 7 Community
    go("/community"); mark("community"); pg.wait_for_timeout(2200); scroll(700, 50, 45); pg.wait_for_timeout(1500)
    # end on the dashboard
    go("/?demo=today"); mark("end"); pg.wait_for_timeout(2500)
    fade(True); pg.wait_for_timeout(300)
    print(json.dumps(marks))
    ctx.close(); b.close()
