#!/bin/sh
set -eu
umask 077
export PATH="$HOME/.cargo/bin:$PATH"
test -s "$HOME/.luma/release.pk8" || { echo "Auf dem Rechner mit dem ursprünglichen Luma-Release-Schlüssel starten. Keinen neuen Schlüssel erzeugen." >&2; exit 1; }
command -v cargo >/dev/null || { echo "Rust mit Cargo fehlt." >&2; exit 1; }
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
version=1.0.0-beta.2.4
git clone --branch main --depth 1 https://github.com/ukysdev/luma.git "$stage/site"
cd "$stage/site"
archive=Luma-$version.zip
echo "8fbf0e9df66f6647d298ee11ad62ca837545649e3bee3f27e1c5d12b24286e47  $archive" | shasum -a 256 -c -
unzip -q "$archive" -d "$stage/compiler"
export CARGO_TARGET_DIR="$stage/target"
(cd "$stage/compiler" && cargo build --locked)
for target in linux-x86_64 windows-x86_64; do
 case "$target" in
 linux-x86_64) sha=353b7ebb0a22965995bb197672574d7fc9d2b7da1a024a574b32c813dd0bf650; os=Linux ;;
 windows-x86_64) sha=6a12a6a469c68dfa1bfd82670ea71a86cff98d1e0c15b868a7634048e3d2877c; os=Windows ;;
 esac
 grep -Fq "Luma-$version-$os-x64.zip" main.luma || { echo "Website-Version geändert. Abbruch."; exit 1; }
 file=releases/$target/beta.json
 "$CARGO_TARGET_DIR/debug/luma" release pack-file "$stage/out" "$target" "$PWD/releases/$target/$version/luma" "$sha" --beta
 payload=$(cat "releases/$target/$version/beta.payload.json")
 escaped=$(printf '%s' "$payload" | sed 's/"/\\"/g')
 grep -Fq "\"manifest\": \"$escaped\"" "$stage/out/$file" || { echo "Manifest stimmt nicht mit den geprüften Daten überein."; exit 1; }
 if test -e "$file"; then
   cmp "$file" "$stage/out/$file" || { echo "Abweichendes Manifest vorhanden. Abbruch."; exit 1; }
 else
   cp "$stage/out/$file" "$file"
 fi
 git add -- "$file"
done
if git diff --cached --quiet; then echo "Beide Manifeste sind bereits veröffentlicht."; exit 0; fi
mkdir -p "$HOME/Downloads"
out=$(mktemp -d "$HOME/Downloads/Luma-Updates.XXXXXX")
zip -q "$out/beta.zip" releases/linux-x86_64/beta.json releases/windows-x86_64/beta.json
echo "Sicherung der beiden öffentlichen Manifeste in $out/beta.zip"
zip -q "$out/releases.zip" releases/linux-x86_64/beta.json releases/windows-x86_64/beta.json "releases/linux-x86_64/$version/luma" "releases/windows-x86_64/$version/luma"
echo "Vollständiges Paket für den Webserver in $out/releases.zip"
git -c user.name=ukysdev -c user.email=249462311+ukysdev@users.noreply.github.com commit -m "Publish signed Linux and Windows manifests for $version"
git push origin HEAD:main
echo "Jetzt auf dem Webserver im Website-Repository git pull --ff-only ausführen."
