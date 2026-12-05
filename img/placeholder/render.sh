#!/bin/zsh
# Regenerates bestest-placeholder-awaiting-dealer-photos.png (1200x900), the stand-in shown when a dealer has posted no
# photos (Jason picked version "1" on 12/5: big camera, "Awaiting dealer photos", wordmark under the headline).
# Keep "placeholder" in the file name: the ChatGPT feed Worker's PLACEHOLDER_IMG pattern matches on it.
cd "$(dirname "$0")"
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --hide-scrollbars \
  --window-size=1200,900 --virtual-time-budget=4000 \
  --screenshot="$PWD/bestest-placeholder-awaiting-dealer-photos.png" "file://$PWD/photos-coming.html?logo=blend&cam=340" 2>/dev/null
