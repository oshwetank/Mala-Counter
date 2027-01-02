#!/bin/sh
# ear/ear.c -> web/ear/ear.wasm (about 20 KB). Needs clang and wasm-ld; the result is in the repo, so a normal build needs neither.
cd "$(dirname "$0")/.." && mkdir -p web/ear && clang --target=wasm32 -O3 -ffast-math -DEAR_BARE -nostdlib -fno-builtin -Wl,--no-entry -Wl,--strip-all -Wl,-z,stack-size=65536 -Wl,--allow-undefined \
  $(for f in ear_load ear_reset ear_again ear_clear ear_add ear_hear ear_level ear_sounds ear_room; do printf ' -Wl,--export=%s' $f; done) -o web/ear/ear.wasm ear/ear.c && ls -l web/ear/ear.wasm
