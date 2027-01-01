#!/bin/sh
set -eu
case "$(uname -s)" in
  Darwin) os=macos ;;
  Linux) os=linux ;;
  *) echo "Für dieses System ist kein Installer verfügbar." >&2; exit 1 ;;
esac
case "$(uname -m)" in
  arm64|aarch64) arch=aarch64 ;;
  x86_64|amd64) arch=x86_64 ;;
  *) echo "Prozessor nicht unterstützt." >&2; exit 1 ;;
esac
target="$os-$arch"
case "$target" in
  macos-aarch64) version='1.0.0-beta.2.4'; hash='f0553e2898b58e261f3008d0424b57d64c5cfc3617fb26a1b7a4be28f039ef88' ;;
  linux-x86_64) version='1.0.0-beta.2.4'; hash='353b7ebb0a22965995bb197672574d7fc9d2b7da1a024a574b32c813dd0bf650' ;;

  *) echo "Noch kein Release für $target." >&2; exit 1 ;;
esac
dir="${LUMA_BIN_DIR:-$HOME/.local/bin}"
if command -v luma >/dev/null 2>&1 || [ -x "$HOME/.cargo/bin/luma" ]; then
 echo "Luma already installed. Use luma --update." >&2
 exit 1
fi
mkdir -p "$dir"
if [ -e "$dir/luma" ]; then
  echo "Luma ist bereits installiert. Verwende luma --update --beta." >&2
  exit 1
fi
temp="$(mktemp "$dir/.luma.XXXXXX")"
trap 'rm -f "$temp"' EXIT
curl -q --proto '=https' --fail --show-error --silent --max-time 120 "https://luma.ukysdev.de/releases/$target/$version/luma" -o "$temp"
if command -v shasum >/dev/null; then
  actual="$(shasum -a 256 "$temp" | awk '{print $1}')"
else
  actual="$(sha256sum "$temp" | awk '{print $1}')"
fi
[ "$actual" = "$hash" ] || { echo "Ungültige Prüfsumme." >&2; exit 1; }
chmod 755 "$temp"
[ "$("$temp" --version)" = "Luma $version" ] || exit 1
mv "$temp" "$dir/luma"
echo "Luma $version in $dir installiert. "
case ":$PATH:" in
  *":$dir:"*) ;;
  *) if [ "$dir" = "$HOME/.local/bin" ]; then
       case "${SHELL:-}" in
         */zsh) profile="$HOME/.zshrc" ;;
         */bash) profile="$HOME/.bashrc"; if [ "$os" = macos ]; then profile="$HOME/.bash_profile"; fi ;;
         *) echo 'Add ~/.local/bin to PATH'; exit 0 ;;
       esac
       line='export PATH="$HOME/.local/bin:$PATH" # Luma'
       if ! grep -Fqx "$line" "$profile" 2>/dev/null; then printf '\n%s\n' "$line" >> "$profile"; fi
       echo "PATH updated in $profile. Open a new terminal."
     fi ;;
esac
