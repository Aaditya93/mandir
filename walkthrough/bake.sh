#!/bin/zsh
# Rebuild the walkthrough lighting after any change to geometry, materials or the sun.
set -eu
cd "${0:A:h}"
# Pass --carved for the upgraded design.
if [[ "${1:-}" == --carved ]]; then export BAKE_DIR=/tmp/carved-bake LIGHTMAP="${LIGHTMAP:-$PWD/carved/lightmap.jpg}" CLAMP=3 ENC=log LIFT=1.2 Q=2 BOUNCES=8 CYCLES_METAL_WORKING_SET_PERCENT=25 SPP=${SPP:-192}; fi
node campus-build.mjs --bake ${1:-}
node bake-export.mjs
"${BLENDER:-$HOME/.local/bin/one-blender}" --factory-startup -b --python-exit-code 1 -P bake.py
"$(ls -d /Applications/Blender.app/Contents/Resources/*/python/bin/python3* | head -1)" bake-encode.py
node campus-build.mjs ${1:-}
