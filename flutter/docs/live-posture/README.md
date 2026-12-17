# Live posture view (woman at her desk)

How to rebuild the live posture animation from `LivePostureView.tsx` in Flutter.

## Files
- `posture-demo-card-5x4.mp4`, `.gif`: Home card, 5:4 (1200×960). Used on phones and on Duo open in portrait.
- `posture-demo-duo-open.mp4`: Duo open in landscape. Tall live pane with the bottom bar (Posture now / Stop / Session), 836×1084.
- `spec.json`: keypoints for each photo, crops, colors, the loop's phases (photo, duration, banner text, angles) and motion timings.
- Photos: `flutter/assets/images/posture-{good,lean,head,shrug}.jpg`. These are already in the app's assets.

The clips are recordings of the web prototype: one 26.5 s loop at 30 fps. They show the timing and the look, so match them. Don't ship them in the app; they are not in `assets/`.

## Rules
1. Good posture: draw nothing. Show the "Better. Keep it there." pill for a moment, then nothing.
2. Bad posture: draw only the flagged area.
   - Head forward: line from Tragus to C7, with its angle.
   - Leaning forward: line from C7 to Mid hip, with its angle.
   - Shoulders: line from LS to RS.
3. Banner at the top: title, area and angle, one line of advice, and "+1 more: …" when two issues are active.
4. Photos crossfade between states. Lines and labels fade in once the photo has settled.
5. The LIVE chip stays at the bottom left the whole time.

## Flutter outline
Build it as a `Stack`:
- `Image.asset` inside an `AnimatedSwitcher`, for the crossfade.
- A `CustomPaint` overlay. Map each keypoint from `photoSpace` into the current crop, using the same `BoxFit.cover` math as the photo.
- The banner, animated with `AnimatedSlide` and `AnimatedOpacity`.
- The LIVE chip.

Drive the phases from `loop` in `spec.json` with a single `AnimationController` or `Timer`.
