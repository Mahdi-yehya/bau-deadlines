#!/bin/zsh
# Makes the App Store pictures from store/screenshots.html. JPEG, because Apple refuses transparency.
set -e
cd "${0:A:h}"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
T=$(mktemp -d)
names=(1-today 2-exams 3-courses 4-reminders 5-plan 6-ask)
for i in {1..6}; do
  "$CHROME" --headless=new --user-data-dir="$T/profile" --hide-scrollbars --allow-file-access-from-files --force-device-scale-factor=1 \
    --window-size=1320,2868 --virtual-time-budget=4000 --screenshot="$T/$i.png" "file://$PWD/screenshots.html#$((i - 1))" 2>/dev/null
  sips -s format jpeg -s formatOptions 92 "$T/$i.png" --out "iphone-6.9/$names[$i].jpg" >/dev/null
done
rm -rf "$T"
sips -g pixelWidth -g pixelHeight -g hasAlpha iphone-6.9/*.jpg | paste - - - -
