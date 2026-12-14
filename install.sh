#!/usr/bin/env bash
set -euo pipefail

# Braces make bash read the whole script before running, so `git pull` can safely rewrite this file
{
  dir="$HOME/.local/share/infinidraw"
  bin="$HOME/.local/bin"
  share="$HOME/.local/share"

  for cmd in git npm; do
    command -v "$cmd" >/dev/null || { echo "Install $cmd first." >&2; exit 1; }
  done

  if [ -d "$dir/.git" ]; then
    git -C "$dir" pull --ff-only
  else
    git clone https://github.com/supercoolcoder88/infinidraw.git "$dir"
  fi

  cd "$dir"
  npm ci
  rm -rf out
  npm run package

  mkdir -p "$bin" "$share/applications" "$share/mime/packages"
  ln -sf "$dir/bin/infinidraw" "$bin/infinidraw"
  cat > "$share/mime/packages/infinidraw.xml" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<mime-info xmlns="http://www.freedesktop.org/standards/shared-mime-info">
  <mime-type type="application/x-infinidraw">
    <comment>Infinidraw drawing</comment>
    <glob pattern="*.infinidraw"/>
  </mime-type>
</mime-info>
EOF
  cat > "$share/applications/infinidraw.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=Infinidraw
Exec=$bin/infinidraw %f
Terminal=false
Categories=Graphics;
MimeType=application/x-infinidraw;
EOF
  command -v update-mime-database >/dev/null && update-mime-database "$share/mime" || true
  command -v update-desktop-database >/dev/null && update-desktop-database "$share/applications" || true

  echo "Installed. Run 'infinidraw' or 'infinidraw path/to/file.infinidraw'."
  case ":$PATH:" in *":$bin:"*) ;; *) echo "Add $bin to your PATH." ;; esac
  exit
}
