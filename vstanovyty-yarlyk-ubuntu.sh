#!/usr/bin/env bash
# Один раз: копіює демо в домашню теку й додає ярлик «Бюрократична машина» в меню програм Ubuntu.
set -e
SRC="$(cd "$(dirname "$0")" && pwd)"
DEST="$HOME/nmu-systema"
mkdir -p "$DEST" "$HOME/.local/share/applications"
[ "$SRC" != "$DEST" ] && cp -r "$SRC"/. "$DEST"/
cat > "$HOME/.local/share/applications/nmu-systema.desktop" <<DESK
[Desktop Entry]
Type=Application
Name=Бюрократична машина (демо)
Comment=Демо-шаблон університетської системи, офлайн
Exec=xdg-open $DEST/index.html
Icon=accessories-text-editor
Terminal=false
Categories=Office;Education;
DESK
echo "Готово: шукай «Бюрократична машина» в меню програм."
