// moves the built app to dist-preview/app.html and adds the viewer as index.html
import { renameSync, copyFileSync, rmSync, existsSync, cpSync } from "node:fs";
const out = "dist-preview";
if (existsSync(`${out}/preview/app.html`)) { renameSync(`${out}/preview/app.html`, `${out}/app.html`); rmSync(`${out}/preview`, { recursive: true, force: true }); }
copyFileSync("preview/viewer.html", `${out}/index.html`);
cpSync("preview/media", `${out}/media`, { recursive: true });
cpSync("preview/review", `${out}/review`, { recursive: true, filter: (f) => !f.endsWith(".sql") });
// Flutter build of the app (prebuilt in flutter/dist-web, since Vercel has no Flutter), served at /flutter/
if (existsSync("flutter/dist-web/index.html")) cpSync("flutter/dist-web", `${out}/flutter`, { recursive: true });
console.log("preview ready:", out);
