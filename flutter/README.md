# Poscura — Flutter app

A Flutter port of the Poscura app, built alongside the React app in `../src` (which stays as it is).

## What is in this batch

- Poscura theme: colours from `src/styles.css`, Quicksand (bundled in `assets/fonts`), the same radii, glows and gradients.
- App shell: top bar, bottom tab bar on phones, a floating rail on the right on screens ≥ 600 wide, two panes on wide landscape screens (open foldables, tablets).
- 01 Sign in (and sign up).
- Dashboard 03a–03e: open the side menu (☰) to jump between them, or use the URL, e.g. `/flutter/#/?demo=mid`
  (`fresh`, `none`, `today`, `mid`, `final`).
- Monitor, Workout and Community are placeholders until the next batch.

## Run

```sh
flutter pub get
flutter run -d chrome          # or an Android / iOS device
```

## Web build on Vercel

Vercel has no Flutter, so the web build is committed in `dist-web/` and `preview/finish.mjs` copies it to
`/flutter/` of the existing deployment (https://poscura.vercel.app/flutter/). The React app is unchanged.

After changing the Flutter code:

```sh
./build_web.sh   # builds with base href /flutter/ and refreshes dist-web/
```

then commit `dist-web/` with the change.
