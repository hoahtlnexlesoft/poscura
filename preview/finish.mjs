// moves the built app to dist-preview/app.html and adds the viewer as index.html
import { renameSync, copyFileSync, rmSync, existsSync, cpSync, writeFileSync, readFileSync } from "node:fs";
const out = "dist-preview";
if (existsSync(`${out}/preview/app.html`)) { renameSync(`${out}/preview/app.html`, `${out}/app.html`); rmSync(`${out}/preview`, { recursive: true, force: true }); }
copyFileSync("preview/viewer.html", `${out}/index.html`);
cpSync("preview/media", `${out}/media`, { recursive: true });
cpSync("preview/review", `${out}/review`, { recursive: true, filter: (f) => !f.endsWith(".sql") });
// landing.html (served at /landing): the poscura.ca rebuild on its own, full width (opens at /landing, no device frame, no splash).
// site.html stays as a redirect for links shared before the rename.
const boot = `<script>try{sessionStorage.setItem("poscura.splash.seen","1")}catch(e){}if(!/^#\\/landing/.test(location.hash))history.replaceState(null,"","#/landing")</script>`;
// the review layer (comments, pins) rides on the landing page too, the same one the device viewer carries
const review = `<script src="review/config.js?v=1"></script><script src="review/review.js?v=15" defer></script>`;
writeFileSync(`${out}/landing.html`, readFileSync(`${out}/app.html`, "utf8").replace("<head>", "<head>" + boot).replace(/<\/body>(?![\s\S]*<\/body>)/, review + "</body>"));
writeFileSync(`${out}/site.html`, `<!doctype html><meta charset="utf-8"><script>location.replace((/vercel\\.app$/.test(location.hostname)?"landing":"landing.html")+(location.hash||"").replace("#/site","#/landing"))</script>`);
// the viewer polls this to reload itself when a new deploy goes live
writeFileSync(`${out}/version.json`, JSON.stringify({ v: process.env.VERCEL_GIT_COMMIT_SHA || String(Date.now()), at: new Date().toISOString() }));
console.log("preview ready:", out);
