#!/bin/bash
# Prepares the two files that differ from dist/ when the web app is shown as a private claude.ai page (no service worker, no small thumbnails).
# Every other file is taken from dist/ as it is; leave out sw.js, manifest.webmanifest, icon-512.png and deity/s/.
set -e; cd "$(dirname "$0")/../.."; O=${1:-/tmp/mala-page}; mkdir -p "$O"
sed 's#deity/s/#deity/#g; s#"s/"#""#g' dist/app.js > "$O/app.js"; node --check "$O/app.js"
sed 's#<link rel="manifest" href="manifest.webmanifest">##; s#<title>Mala Counter</title>#<title>Mala Counter</title><meta name="claude:search" content="A japa mala, tasbih and rosary counter for phones. Tap anywhere to move one realistic bead; shows the deity inside the mala, rounds, goals, folders and daily totals, in 15 languages with Hindi first.">#' dist/index.html > "$O/index.html"; ls -l "$O"
