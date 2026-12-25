#!/bin/zsh
# Rebuild the Surat lighting after any change to geometry, materials or lamps.
set -eu
cd "${0:A:h}/.."
export LAMP=1,.70,.42 CLAMP=1.5 SMOOTH=1,2,3,2,1 HUE=.004 SPP=${SPP:-256} BAKE_DIR=/tmp/surat-bake LIGHTMAP="$PWD/surat/lightmap.jpg"
node surat/build.mjs --bake
node bake-export.mjs
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python-exit-code 1 -P bake.py | grep "^baked\|Error"
"$(ls -d /Applications/Blender.app/Contents/Resources/*/python/bin/python3* | head -1)" bake-encode.py
node surat/build.mjs
