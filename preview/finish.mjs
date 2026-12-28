// moves the built app to dist-preview/app.html and adds the viewer as index.html
import { renameSync, copyFileSync, rmSync, existsSync, cpSync, writeFileSync } from "node:fs";
const out = "dist-preview";
if (existsSync(`${out}/preview/app.html`)) { renameSync(`${out}/preview/app.html`, `${out}/app.html`); rmSync(`${out}/preview`, { recursive: true, force: true }); }
copyFileSync("preview/viewer.html", `${out}/index.html`);
cpSync("preview/media", `${out}/media`, { recursive: true });
cpSync("preview/review", `${out}/review`, { recursive: true, filter: (f) => !f.endsWith(".sql") });
// the viewer polls this to reload itself when a new deploy goes live
writeFileSync(`${out}/version.json`, JSON.stringify({ v: process.env.VERCEL_GIT_COMMIT_SHA || String(Date.now()), at: new Date().toISOString() }));
console.log("preview ready:", out);
