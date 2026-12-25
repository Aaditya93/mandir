#!/bin/zsh
# Rebuild immersive views from the current 3D geometry and embedded finishes.
set -eu
cd "${0:A:h}"
mkdir -p /tmp/pvtrace panoramas
node campus-build.mjs --trace
node trace-export.mjs
views=(gallery hall boat garden court)
export DEVICE=${DEVICE:-GPU}
PANO=1 WIDTH=2688 SPP=8 ./render.command "${views[@]}"
PANO=0 WIDTH=1536 SPP=12 ./render.command "${views[@]}"
for name in "${views[@]}"; do
  cp "/tmp/pvtrace/$name-360.jpg" "panoramas/$name.jpg"
  cp "/tmp/pvtrace/$name.jpg" "panoramas/$name.detail.jpg"
done
node campus-build.mjs
node tour-test.mjs
node campus-test.mjs
