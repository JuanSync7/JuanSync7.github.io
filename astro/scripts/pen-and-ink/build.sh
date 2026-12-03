#!/usr/bin/env bash
# Bakes the lab's pen-and-ink plate with the pen-and-ink playbook's kernel, in the site's own token palette:
# draws the worked card in both themes, checks each drawing, writes the 1x and 2x WebP into public/lab/ and the
# manifest into src/figures/plates/. Needs Python 3, Pillow and rsvg-convert. CI never runs it: the plate is
# committed. Re-run it when a token it names changes (the plate audit fails it as stale until then).
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
cd "$here"
python3 plate.py "$work" "$here/../../public" "$here/../../src/figures/plates"
for theme in light dark; do
  python3 tokens.py palette "$theme" > "$work/palette-$theme.json"
  python3 checks/check_ink.py "$work/pen-and-ink-card-$theme.svg" --brief brief.json --palette "$work/palette-$theme.json"
done
(cd "$here/../.." && npx prettier --write src/figures/plates/lab-pen-and-ink.json > /dev/null)
echo "plate written to public/lab/, manifest to src/figures/plates/lab-pen-and-ink.json"
