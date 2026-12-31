#!/bin/sh
set -eu
fetch_luma() {
  if curl -q --proto '=https' --fail --silent --max-time 120 "https://luma.ukysdev.de/$1" -o "$2" &&
     [ "$(sha256sum < "$2" | cut -d ' ' -f1)" = "$3" ]; then
    return 0
  fi
  curl -q --proto '=https' --fail --show-error --silent --max-time 120 "https://raw.githubusercontent.com/ukysdev/luma/main/$1" -o "$2"
  [ "$(sha256sum < "$2" | cut -d ' ' -f1)" = "$3" ] || { echo "Invalid Luma download" >&2; exit 1; }
}
case "$(uname -s)" in
  Darwin)
    installer=$(mktemp)
    trap 'rm -f "$installer"' EXIT
    curl -q --proto '=https' -fsS https://luma.ukysdev.de/install-beta.sh -o "$installer"
    sh "$installer"
    exit ;;
  MINGW*|MSYS*|CYGWIN*)
    work=$(mktemp -d)
    trap 'rm -f "$work/install.ps1"; rmdir "$work"' EXIT
    fetch_luma install.ps1 "$work/install.ps1" "65d7c6446ce63679a4dbb88e70b72b716cb74b1f1a6e06fa342065b8f3d893d1"
    powershell.exe -NoProfile -File "$(cygpath -w "$work/install.ps1")"
    exit ;;
  Linux) os=linux ;;
  *) echo "Unsupported system" >&2; exit 1 ;;
esac
case "$(uname -m)" in
  x86_64|amd64) ;;
  *) echo "Linux x86_64 required" >&2; exit 1 ;;
esac
command -v unzip >/dev/null || { echo "Install unzip first." >&2; exit 1; }
version='1.0.0-beta.2.4'
hash='353b7ebb0a22965995bb197672574d7fc9d2b7da1a024a574b32c813dd0bf650'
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
archive="$temp.zip"
trap 'rm -f "$temp" "$archive"' EXIT
fetch_luma 'Luma-1.0.0-beta.2.4-Linux-x64.zip' "$archive" "83c3b6b2ec760052eede601195c97b59deeab157f9a589655c9f3f52db31b9fe"
unzip -p "$archive" luma > "$temp"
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
