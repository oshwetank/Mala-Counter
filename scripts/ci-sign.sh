#!/bin/sh
# Runs a command in android/ with the owner's signing key, when MALA_KEYSTORE_B64 holds one. See docs/signing.md.
set -eu
cd "$(dirname "$0")/../android"
if [ -n "${MALA_KEYSTORE_B64:-}" ]; then
  [ -n "${MALA_KEYSTORE_PASS:-}" ] || { echo "MALA_KEYSTORE_B64 is set but MALA_KEYSTORE_PASS is not" >&2; exit 1; }
  umask 077; d=$(mktemp -d); trap 'rm -rf "$d"' EXIT
  printf %s "$MALA_KEYSTORE_B64" | base64 -d > "$d/key.p12"
  MALA_KEYSTORE="$d/key.p12"; export MALA_KEYSTORE; unset MALA_KEYSTORE_B64
  echo "Signing with the owner's key"
else
  unset MALA_KEYSTORE_PASS; echo "No owner's key: the release APK gets a debug key and will not install over another build"
fi
"$@"
