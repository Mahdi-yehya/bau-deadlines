#!/bin/zsh
# Makes the App Store pictures: iPhone 6.9" from screenshots.html, iPad 13" from screenshots-ipad.html.
# JPEG, because Apple refuses transparency.
set -e
cd "${0:A:h}"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
names=(1-today 2-exams 3-courses 4-reminders 5-plan 6-ask)
make() { # page width height folder
  local T=$(mktemp -d)
  for i in {1..6}; do
    "$CHROME" --headless=new --user-data-dir="$T/profile" --hide-scrollbars --allow-file-access-from-files --force-device-scale-factor=1 \
      --window-size=$2,$3 --virtual-time-budget=4000 --screenshot="$T/$i.png" "file://$PWD/$1#$((i - 1))" 2>/dev/null
    sips -s format jpeg -s formatOptions 92 "$T/$i.png" --out "$4/$names[$i].jpg" >/dev/null
  done
  rm -rf "$T"
}
mkdir -p iphone-6.9 ipad-13
make screenshots.html 1320 2868 iphone-6.9 &
make screenshots-ipad.html 2064 2752 ipad-13 &
wait
sips -g pixelWidth -g pixelHeight -g hasAlpha iphone-6.9/*.jpg ipad-13/*.jpg | paste - - - -
