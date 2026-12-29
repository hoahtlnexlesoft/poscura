import json, sys
from playwright.sync_api import sync_playwright
u=json.dumps({"email":"sam@poscura.app","firstName":"Sam","lastName":"Miller","initials":"SM","plan":"Premium"})
B="http://127.0.0.1:5173"
shots=[("dash","/?demo=today",0),("report","/posture-monitor?report=painsharp",4),("body","/body-part/head?from=session",0),
 ("wlist","/workout?demo=today",0),("intro","/workout?session=Chin%20Tucks",0),("community","/community",0),("live","/posture-monitor",0),("exercise","/workout?exercise=Chin%20Tucks",5),("post","/community?post=p0",0),("summary2","/posture-monitor?report=allgood",4),("program","/workout?view=program",0),("exlist","/workout?exercises=true",0)]
only=sys.argv[1:]
WOFF="website/tools/quicksand.woff2"
CSS="@font-face{font-family:'Quicksand';font-style:normal;font-weight:300 700;font-display:block;src:url(https://fonts.gstatic.com/q.woff2) format('woff2')}"
def fontroute(pg):
    pg.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, content_type="text/css", body=CSS))
    pg.route("https://fonts.gstatic.com/**", lambda r: r.fulfill(status=200, content_type="font/woff2", body=open(WOFF,"rb").read()))
with sync_playwright() as p:
    b=p.chromium.launch()
    for name,path,extra in shots:
        if only and name not in only: continue
        pg=b.new_page(viewport={"width":390,"height":844},device_scale_factor=3)
        fontroute(pg)
        pg.add_init_script(f"localStorage.setItem('poscura.auth', {json.dumps(u)})")
        pg.goto(B+path,wait_until="load",timeout=60000); pg.wait_for_timeout(3500+extra*1000)
        if name=="live":
            pg.get_by_role("button",name="Start monitoring").first.click()
            for t in range(6):
                pg.wait_for_timeout(1500); pg.screenshot(path=f"website/tools/shots/live{t}.png")
        elif name=="exercise":
            pg.evaluate("(()=>{const v=document.querySelector('video'); if(v){v.muted=true; v.currentTime=3; v.pause();}})()"); pg.wait_for_timeout(1500)
            pg.screenshot(path=f"website/tools/shots/{name}.png")
        else:
            pg.screenshot(path=f"website/tools/shots/{name}.png")
        pg.close()
    if not only or "desklive" in only:
        pg=b.new_page(viewport={"width":1440,"height":900},device_scale_factor=2); fontroute(pg)
        pg.add_init_script(f"localStorage.setItem('poscura.auth', {json.dumps(u)})")
        pg.goto(B+"/posture-monitor",wait_until="load",timeout=60000); pg.wait_for_timeout(3500)
        pg.get_by_role("button",name="Start monitoring").first.click()
        for t in range(6):
            pg.wait_for_timeout(1500); pg.screenshot(path=f"website/tools/shots/desklive{t}.png")
        pg.close()
    b.close()
