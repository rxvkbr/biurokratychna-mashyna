#!/usr/bin/env bash
# Відкриває демо в браузері. Firefox зі Snap не бачить флешок (/media),
# тож скрипт спершу копіює теку в домашню й відкриває звідти.
set -e
SRC="$(cd "$(dirname "$0")" && pwd)"
DEST="$HOME/nmu-systema"
if [ "$SRC" != "$DEST" ]; then
  mkdir -p "$DEST"
  cp -r "$SRC"/. "$DEST"/
fi
xdg-open "$DEST/index.html" >/dev/null 2>&1 &
