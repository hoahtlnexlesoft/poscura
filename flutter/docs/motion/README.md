# Motion reference clips

These are recordings of the React prototype at real speed, one clip per place where motion shows up. Each clip comes as an `.mp4` (sharp, 2× on phone screens) and a `.gif` (smaller, for Jira/Slack). The names and timings of each animation are in `../../ASSETS_AND_MOTION.md` (Motion table). The clips show how those animations look together on the real screen.

The clips are for reference. They are not app assets.

| Clip | Screen / how to open it in the prototype | Animations in it |
|---|---|---|
| `dashboard-enter` | Dashboard, phone (`/?demo=today`), first 3.5 s after opening | `ps-rise` cards, `ps-bar` gauge bars, CountUp score, `ps-draw`/`ps-line` sparkline and body-map pointers, `ps-pop` dots, `ps-fill` body areas, `ps-pulse` ring on the area that needs care, `ps-ring` bell wiggle |
| `report-enter` | Posture Summary report (`/posture-monitor?report=1`), first 3.2 s | Page enter, gauge count-up, body map fill and pointers, AI parts loading in |
| `report-ai-loading` | Same report, scrolled to Smart Guidance | `ps-shimmer` placeholders (Workplace tips, Workout Plan card) until the AI text arrives (~1.6 s), then the content fades in |
| `signin-phone` | Sign in, phone (`/login`), 6 s | Page enter, `lg-sheen` on the logo tile and the Sign In button, `lg-breathe` glows |
| `signin-desktop` | Sign in, desktop 1440×900, 7 s | Same as phone, plus the live posture card on the left (see `../live-posture/`) |
| `monitor-start` | Monitor (`/posture-monitor`), tap Start monitoring, 6 s | Camera placeholder → live view, LIVE dot, session timer counting down, bottom status bar |
| `workout-no-history` | Workout History card with no history (`/workout?demo=today&history=none`), 9 s | `nh-*`: arc drawing, clock hands turning back, orbiting light, ripples, sheen over the placeholder rows |
| `plan-flash` | My Account → Plan (`/account?tab=plan&plan=free`), tap Upgrade, 2.6 s | Smooth scroll to the plans, then `plan-flash` on the plans card |
| `dialog-open` | Workout (`/workout?demo=none`), tap Start plan, 1.4 s | `m-fade` backdrop + `m-pop` dialog (phones use `m-sheet` for bottom sheets: same timing, slides up 24 px) |
| `desktop-tab-switch` | Desktop 1440×900, sidebar Dashboard → Workout, 1.8 s | `m-nudge` on the active sidebar icon, `m-fade` route enter, `ps-rise` on the new page's cards |

Not recorded: `lg-scan` and `lg-spin` (orbit rings). They are defined in `styles.css`, but no screen uses them right now.

To record a new clip, run the prototype (`npm run dev`) and record the screen at real speed. Or ask Claude: each time a screen's motion changes, its clip here is updated in the same commit.
