# Poscura — Flutter app

A Flutter port of the Poscura app, built alongside the React app in `../src` (which stays as it is).

## What is in this batch

- Poscura theme: colours from `src/styles.css`, Quicksand (bundled in `assets/fonts`), the same radii, glows and gradients.
- App shell: top bar, bottom tab bar on phones, a floating rail on the right on screens ≥ 600 wide, two panes on wide landscape screens (open foldables, tablets).
- 01 Sign in (and sign up).
- Dashboard 03a–03e: open the side menu (☰) to jump between them, or, on web, the URL, e.g. `#/?demo=mid`
  (`fresh`, `none`, `today`, `mid`, `final`).
- Monitor, Workout and Community are placeholders until the next batch.

## Run

```sh
flutter pub get
flutter run -d chrome          # or an Android / iOS device
```

## Media and motion

All pictures, videos and illustrations the React prototype uses are in `assets/`, and every animation is listed
with its timing in [ASSETS_AND_MOTION.md](ASSETS_AND_MOTION.md) (what is ported and what is still to do).
