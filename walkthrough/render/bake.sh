#!/bin/zsh
# Rebuild the walkthrough lighting after any change to geometry, materials or the sun.
# Steps: build --bake (render/trace.html), bake-export.mjs, bake.py in Blender,
# bake-encode.py in Blender's Python (writes LIGHTMAP), then the normal build reading that lightmap.
# Environment variables (all optional):
#   LIGHTMAP  output lightmap, default assets/lightmap.jpg; the final build reads the same file
#   SPP       samples per pixel, default 192
#   BAKE_DIR  scratch folder for the bake, default /tmp/carved-bake
#   STRIPS    atlas strips baked one at a time, default 6
#   BLENDER   Blender launcher, default ~/.local/bin/one-blender
# Typical time: SPP=10 draft about 75 s; full bake several minutes. Peak memory about 5.9 GB.
set -eu
here=${0:A:h}
root=${here:h}
export BAKE_DIR="${BAKE_DIR:-/tmp/carved-bake}" LIGHTMAP="${LIGHTMAP:-$root/assets/lightmap.jpg}" STRIPS="${STRIPS:-6}" SPP="${SPP:-192}"
# Make overrides absolute now, since the script changes folder below.
BAKE_DIR=${BAKE_DIR:a};LIGHTMAP=${LIGHTMAP:a};export BAKE_DIR LIGHTMAP
export CLAMP=3 LIFT=1.2 Q=2 BOUNCES=8 CYCLES_METAL_WORKING_SET_PERCENT=25
cd "$here"
mkdir -p "$BAKE_DIR" "${LIGHTMAP:h}"
node "$root/build.mjs" --bake
node bake-export.mjs
"${BLENDER:-$HOME/.local/bin/one-blender}" --factory-startup -b --python-exit-code 1 -P bake.py
"$(ls -d /Applications/Blender.app/Contents/Resources/*/python/bin/python3* | head -1)" bake-encode.py
LIGHT="$LIGHTMAP" node "$root/build.mjs"
