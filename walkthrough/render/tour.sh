#!/bin/zsh
# Render the six 360 views of the model in Cycles into assets/panoramas, then rebuild the tour HTML.
# Views that already exist are kept; delete assets/panoramas/*.jpg after changing the model.
# Environment variables (all optional):
#   REUSE     skip the bake export and reuse the scene in /tmp/carved-tour from the last run
#   BLENDER   Blender launcher, default ~/.local/bin/one-blender
#   SPP, WIDTH, DETAIL, KINDS, GPUCLEAN, KEEP   read by tour.py (see its header)
# Slow: two images per view at full size, one Blender run per view. Use it only when the design is final.
set -euo pipefail
here=${0:A:h}
root=${here:h}
pano=$root/assets/panoramas
mkdir -p "$pano"
views=()
for v in ship hall gallery boat court garden; do
  [[ -s $pano/$v.jpg && -s $pano/$v.detail.jpg ]] || views+=$v
done
if (( $#views )); then
  if [[ -z ${REUSE:-} ]]; then node "$root/build.mjs" --bake; node "$here/tour-export.mjs"; fi
  # One view per Blender run, so nothing piles up between views.
  for v in $views; do
    OUT="$pano" CYCLES_METAL_WORKING_SET_PERCENT=25 "${BLENDER:-$HOME/.local/bin/one-blender}" --factory-startup -b --python-exit-code 1 -P "$here/tour.py" -- $v 2>&1 | grep --line-buffered "DONE\|Error\|ready"
  done
fi
node "$root/build.mjs" --tour
