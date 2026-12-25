#!/bin/zsh
# Render the six 360 views of the improved model in Cycles, then rebuild the HTML.
# Views that already exist are kept; delete carved/panoramas/*.jpg after changing the model.
set -euo pipefail
cd "${0:A:h}/.."
views=()
for v in ship hall gallery boat court garden; do
  [[ -s carved/panoramas/$v.jpg && -s carved/panoramas/$v.detail.jpg ]] || views+=$v
done
if (( $#views )); then
  if [[ -z ${REUSE:-} ]]; then node campus-build.mjs --bake --carved; node carved/tour-export.mjs; fi
  # One view per Blender run, so nothing piles up between views.
  for v in $views; do
    OUT="$PWD/carved/panoramas" CYCLES_METAL_WORKING_SET_PERCENT=25 "${BLENDER:-$HOME/.local/bin/one-blender}" --factory-startup -b --python-exit-code 1 -P carved/tour.py -- $v 2>&1 | grep --line-buffered "DONE\|Error\|ready"
  done
fi
node campus-build.mjs --carved
