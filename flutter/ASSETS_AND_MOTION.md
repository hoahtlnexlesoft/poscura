# Media and motion for the Flutter port

Everything the React prototype (`../src`) shows, so developers can build the remaining screens from it.

## Media files (`assets/`)

| File | What it is | Used in the React app |
|---|---|---|
| `images/poscura-logo.png` | App mark | Top bar, menu, Sign in |
| `images/poscura-wordmark.png` | "POSCURA" wordmark | Workout session (`WorkoutSession.tsx`) |
| `images/posture-good.jpg`, `posture-head.jpg`, `posture-shrug.jpg`, `posture-lean.jpg` | Live camera stills (9:16), one per posture | Posture Monitor live view and the dashboard/login camera card (`LivePostureView.tsx`) |
| `images/workout-cross-body-stretch.webp` | Woman on a mat doing a cross-body shoulder stretch | Workout 05b2 picture of the plan (`PlanArt` in `WorkoutRevamp.tsx`) |
| `images/office-night.jpg` | Office at night, side panels behind the camera card | Sign in on wide screens (`SiteHero.tsx`) |
| `images/sample-feed-16x9.jpg` | 16:9 camera sample | Posture Monitor (`posture-monitor.tsx`) |
| `images/body-full.png`, `body-torso.png` | Body silhouettes | Body map (`BodyMap.tsx`), old dashboard |
| `images/body-discomfort.png`, `body-discomfort-dialog.png` | Body for picking pain areas | Log discomfort (`discomfort.tsx`, `DiscomfortDialog.tsx`) |
| `images/workout-hero.webp` | Seated neck-stretch photo | Workout, no check yet (`WorkoutRevamp.tsx`) |
| `images/workout-equipment.webp` | Mat, ball, dumbbells | Workout, no check yet |
| `images/exercise/*.jpg` | Poster frame for each exercise video | Exercise video (`ExerciseVideo.tsx`) |
| `videos/exercise/chin-tuck.mp4`, `neck-flexion.mp4`, `neck-stretch.mp4`, `side-bend.mp4` | Exercise clips | Exercise video (`ExerciseVideo.tsx`) |
| `videos/setup-guide-mobile.mp4`, `setup-guide-desktop.mp4` | Camera setup guide | Setup guide dialog (`SetupGuideDialog.tsx`) |
| `illustrations/demo-*.svg` | Community post illustrations | Community (`community.tsx`) |
| `fonts/Quicksand-*.ttf` | App font, weights 300–700 | Everywhere |

The body map on the Dashboard is drawn from vector paths (`lib/widgets/body_paths.dart`), not from a picture.
Videos are bundled but not played yet: the screens that use them (Workout, Monitor) come in the next batch
(add `video_player` then).

## Motion

Reference clips of every screen's motion (real speed, MP4 + GIF) are in `docs/motion/` (see its README for which clip
shows which animation); the live posture view has its own folder, `docs/live-posture/`.

The prototype has no Lottie or video animations: all motion is code (CSS in `../src/styles.css` and SVG/JS in the
components). Timings below are the ones to copy. Every looping animation turns off when the device asks for reduced
motion (`MediaQuery.disableAnimations` in Flutter).

| Name (React) | What moves | Timing | Flutter |
|---|---|---|---|
| `ps-rise` | Cards and rows fade in and lift 6 px, staggered ~50–90 ms | 0.5 s, cubic-bezier(.2,.7,.2,1) | Ported: `Rise` widget |
| `ps-bar` | Gauge bars and week segments fade in one by one | 0.35 s each, 35–60 ms apart | Ported in the gauge as a count-up sweep |
| `ps-draw` / `ps-line` | Lines draw themselves (rings, sparkline, body-map pointers) | 0.7 s ease-out | Ported for rings and sparkline; body-map pointers still static |
| `ps-pop` | Dots pop in with a small overshoot | 0.45 s, cubic-bezier(.3,1.4,.5,1) | To do (body-map dots, sparkline end dot) |
| `ps-pulse` | Soft ring breathing around a body area that needs care | 2.4 s loop | To do |
| `ps-grow` | Progress bars grow from the left | 0.9 s | Ported (How you feel bars) |
| `ps-fill` | Body areas fade from 25 % to full colour | 0.8 s | To do |
| `ps-ring` | Bell icon wiggles once when there are new notifications | 0.9 s, 0.25 s delay | To do |
| `ps-shimmer` | Loading skeleton shimmer | 1.3 s loop | To do |
| `ai-spark` / `ai-sweep` | While AI text is on the way: a ✦ spark breathes beside the section title, and "Analyzing your session…" has a light sweeping across it | 1.6 s / 1.8 s loops | To do |
| AI text arrival (Posture Summary) | Only AI-written text waits (Workplace tips, the plan's reason line). Plan name, week, progress and button show at once. Skeletons match the real shape (tick + 2 lines per tip; 2 lines for the reason). Tips then rise in one by one, 260 ms apart, each tick popping in (`ps-rise` + `ps-pop`). Backend: generate this when the check ends and cache it, so the screen rarely waits | — | To do |
| CountUp | Score numbers count up from 0 | 0.9 s, ease-out cubic | Ported (gauge) |
| `lg-sheen` | Light streak sweeping across the logo tile and the Sign In button | 4.5 s loop (sweep in the last 30 %) | Ported on the logo tile; button still to do |
| `lg-breathe` | Background glows slowly breathe | 6 s loop | To do (glows are static) |
| `lg-scan` | Scan line moving down the camera view | 4.2 s loop | Not used on any screen now |
| `lg-spin` | Slow orbit rings on the brand pane | 26 s / 40 s loops | Not used on any screen now |
| LIVE dot | Red dot pulsing | ~2 s loop | Ported |
| `nh-*` | "No history yet" badge: arc draws, clock hands turn back, orbiting light, ripples, sheen over the placeholder rows | 2.8–16 s loops | To do (Workout) |
| `plan-flash` | Plan card flashes when a plan is picked | 1.5 s | To do (Workout) |
| `pa-*` | Workout 05b2 (suggested plan, no history) on wide landscape: picture of the plan in the right pane, straight on the page with no card behind it (`PlanArt` in `WorkoutRevamp.tsx`, `?demo=none&history=none`). The cross-body stretch photo (`images/workout-cross-body-stretch.webp`) in a video frame with a play button, a 4-dash pager stepping through and a progress bar; a tile with the Sessions (blue) and Avg accuracy (green) rings filling, as on the Current workout card; a week-strip tile as on Today's sessions (done, done, today ringed and glowing with an orange dot, then planned); dashed path (`np-dash`) and constellation lines behind | pager 3 s a step (12 s loop); progress 3 s; rings fill in 2.2 s, hold, empty (5 s loop, green 0.35 s later); today tile glow 2.4 s loop | To do (Workout) |
| `m-rise`, `m-fade`, `m-pop`, `m-sheet` | Page enter, dialogs pop in, bottom sheets slide up | 0.22–0.5 s | Use the matching Flutter page and dialog transitions |
| `m-nudge` | Active tab icon nudges up when selected | 0.45 s spring | To do |
| Posture photo swap | Live view dips into a blurred fill when the posture changes (`LivePostureView.tsx`) | see `docs/live-posture/` (reference clips + spec.json) | To do (Monitor) |
