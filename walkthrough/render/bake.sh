#!/bin/zsh
# Rebuild the walkthrough lighting after any change to geometry, materials or the sun.
# Steps: build --bake (render/trace.html), bake-export.mjs, bake.py in Blender,
# bake-encode.py in Blender's Python (writes LIGHTMAP), then the normal build reading that lightmap.
#
#   bake.sh         the whole bake
#   bake.sh --mix   only the last steps: a new strength or colour of sun, sky and lamps, from the parts already baked in BAKE_DIR
#
# Environment variables (all optional):
#   LIGHTMAP  output lightmap, default assets/lightmap.jpg; the final build reads the same file
#   OUT_HTML  output page of the final build, default the preview in exports/
#   SPP       samples per pixel, default 192. 10 is a draft
#   BAKE_DIR  scratch folder for the bake, default /tmp/carved-bake. Holds about 1 GB; delete it when done
#   STRIPS    atlas strips baked one at a time, default 6
#   LAMPS     strength of the lamps, default 1.95. WARMTH (default 1,.92,.79) is their tint. ROOMS, GALLERIES and TINT (daylight.py) shape them and need a new bake
#   WHITE     share of its picture colour that a surface gives back in the bake, default .88
#   BLENDER   Blender launcher, default ~/.local/bin/one-blender
#   TRIAL=1   refuses to start unless LIGHTMAP, BAKE_DIR and OUT_HTML all point outside the project
# Sun and sky come from src/base/baked.js. Peak memory about 5.9 GB.
set -eu
here=${0:A:h}
root=${here:h}
export BAKE_DIR="${BAKE_DIR:-/tmp/carved-bake}" LIGHTMAP="${LIGHTMAP:-$root/assets/lightmap.jpg}" STRIPS="${STRIPS:-6}" SPP="${SPP:-192}"
# Make overrides absolute now, since the script changes folder below.
BAKE_DIR=${BAKE_DIR:a};LIGHTMAP=${LIGHTMAP:a};export BAKE_DIR LIGHTMAP
page=${OUT_HTML:+${OUT_HTML:a}};unset OUT_HTML
if [[ -n ${TRIAL:-} ]];then for p in "$BAKE_DIR" "$LIGHTMAP" "$page";do [[ -n $p && $p != ${root:h}/* ]]||{echo "TRIAL: not outside the project: ${p:-OUT_HTML is not set}" >&2;exit 1};done;fi
export CLAMP="${CLAMP:-3}" BOUNCES=8 CYCLES_METAL_WORKING_SET_PERCENT=25
cd "$here"
mkdir -p "$BAKE_DIR" "${LIGHTMAP:h}"
python="$(ls -d /Applications/Blender.app/Contents/Resources/*/python/bin/python3* | head -1)"
if [[ ${1:-} != --mix ]];then
 node "$root/build.mjs" --bake
 node bake-export.mjs
 "${BLENDER:-$HOME/.local/bin/one-blender}" --factory-startup -b --python-exit-code 1 -P bake.py
fi
"$python" bake-encode.py
cp "$BAKE_DIR/mark" "${LIGHTMAP:r}.mark" # The build compares it with the model, so light never lands on the wrong walls.
[[ -n $page ]]&&export OUT_HTML=$page
LIGHT="$LIGHTMAP" node "$root/build.mjs"
