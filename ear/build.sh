#!/bin/sh
# sh ear/build.sh : the ear for the web (needs clang with wasm32). "sh ear/build.sh lib <file>" makes the library for scripts/ear on this computer.
cd "$(dirname "$0")/.." || exit 1
if [ "$1" = lib ]; then exec gcc -O3 -ffast-math -march=native -shared -fPIC -o "$2" ear/ear.c -lm; fi
clang --target=wasm32 -O3 -ffast-math -DEAR_BARE -nostdlib -fno-builtin -Wl,--no-entry -Wl,--strip-all -Wl,-z,stack-size=65536 -Wl,--allow-undefined \
  $(for f in ear_load ear_reset ear_again ear_clear ear_add ear_hear ear_level ear_sounds ear_room; do printf ' -Wl,--export=%s' $f; done) -o web/ear/ear.wasm ear/ear.c && ls -l web/ear/ear.wasm
