# poscura.ca — updated images and demo video

The images and demo video on https://poscura.ca/en still show the old app. This folder holds replacements
made from the current app (the same screens as this repo's prototype on Vercel). No page code, layout or
copy changes are needed: swap the files.

## Images — drop-in replacements

Same file names and same pixel sizes as the files the site serves today. All are PNG with a transparent
background, like the originals. An `@2x` copy is included for sharper images on high-density screens
(optional: use it through `next/image` or `srcset` if you want).

| Website section | Replace on the site | With | Size (@2x) | What it shows |
|---|---|---|---|---|
| Hero — "Your AI Personalized Posture Coach" | `/assets/core/hero.png` | `assets/core/hero.png` | 1416×825 (2832×1650) | As on the live site's hero: the office on both sides (desk and monitor left, her chair and the night window right) with the phone standing where she sits, running a live check ("Head forward" alert, angle lines, Posture now · Poor) |
| Real-Time AI Posture Coaching | `/assets/core/real-time.png` | `assets/core/real-time.png` | 650×500 (1300×1000) | As on the live site: the current live check alone as the camera card ("Head forward", Tragus–C7 angle, Posture now · Poor), with the History of past checks from the desktop app beside it, next to the original posture icons and devices tile |
| Understand What's Causing Your Discomfort | `/assets/core/understand-what.png` | `assets/core/understand-what.png` | 650×500 (1300×1000) | The post-session report taken apart: Posture Overview (score 62, duration, level) and the body map on the left, Smart Guidance (workplace tips, daily habits, workout plan) on the right |
| Personalized Workouts Built Just For You | `/assets/core/personalized-workouts.png` | `assets/core/personalized-workouts.png` | 650×500 (1300×1000) | A guided exercise (neck stretch, ready to play) beside two phones fanned like cards — Workout behind, Workout's Exercise in front — with one exercise row lifted out |
| Community & AI Support | `/assets/core/community-support.png` | `assets/core/community-support.png` | 650×500 (1300×1000) | The desktop Community feed in perspective, with a post and two replies floating out of it |

Not changed: the logo, the download banner (`/assets/download/banner-download.jpg`) and the store icons. They
show no app screens.

Note for "Community & AI Support": the app has no AI chat screen today, so the image shows the Community
screens only. The old image showed an AI chat. Keep the section copy as it is, or ask the BA if it should
change.

## Demo video — "Watch Demo" ("How Poscura works")

- `video/poscura-demo.mp4`: the original "How Poscura works" clip (Drive: Nexle-Poscura/video-how-it-work/export),
  1920×1024, 30 fps, 98.6 s, with its voice-over and music — only the app screens are new.
  0:00–0:15 (office footage, logo) and 1:20–1:39 (download banner) are the original frames. 0:15–1:20 is rebuilt
  on the same space background, with the same titles, layout and timing, from the current app: sign-in and
  Dashboard → Real-time Posture Monitoring (live check) → the four body areas → Posture Insight Report (Posture
  Summary, Posture Assessment, Daily habits, Head & Neck detail) → Personalized Workout Plan (Today's sessions,
  All exercises, Goal / You need) → Tracking Progress (Chin Tucks, Session evaluation, Accuracy over time, Coach
  comment, Before → After).
- `video/poscura-demo-poster.jpg`: still for the player.
- The prototype's website (`/site`) plays a lighter copy (`src/assets/site/poscura-demo.mp4`, 9 MB).

To use it on poscura.ca, upload it to the Poscura YouTube channel in place of the current video, or host the mp4
and play it in the modal.

## Making them again

`tools/` holds the scripts that made these files from the running prototype, so they can be redone after
the app changes:

1. Run the prototype: `bun install && bunx vite dev --host 127.0.0.1 --port 5173`
2. `python3 website/tools/shoot.py` takes the app screenshots into `website/tools/shots/` (Playwright,
   390×844 @3x, Quicksand from `tools/quicksand.woff2`).
3. `python3 website/tools/compose.py website/assets/core` builds the five images (@1x and @2x).
4. `python3 website/tools/video.py` records the walkthrough (webm), then convert it:
   `ffmpeg -ss 0.5 -i rec/*.webm -t 79 -vf "fps=30,format=yuv420p" -c:v libx264 -preset veryfast -crf 20 -movflags +faststart -an website/video/poscura-demo.mp4`
