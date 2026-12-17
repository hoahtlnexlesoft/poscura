#!/usr/bin/env bash
# Builds the Flutter web app and copies it into dist-web/, which is committed:
# Vercel has no Flutter, so preview/finish.mjs serves this prebuilt copy at /flutter/ next to the React app.
# Run from this folder after changing the Flutter code, then commit dist-web/.
set -euo pipefail
cd "$(dirname "$0")"
flutter build web --release --base-href /flutter/
# the engine (canvaskit) loads from Google's CDN, so its local copy (~37 MB) is left out
rm -rf dist-web
mkdir -p dist-web
tar -C build/web --exclude=./canvaskit -cf - . | tar -C dist-web -xf -
echo "dist-web updated"
