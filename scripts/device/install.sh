#!/bin/sh
# Puts the app on the emulator. Android 14 once answered "Broken pipe" a second after it had started: its own package service was not up yet.
# So a failed install is tried again, five times in all; an app that cannot be installed still fails. Nothing is counted here.
rm -f emulator-died
# Mala never uses the network. Google's own services do: on Android 10 a configuration they fetched killed the system process (out of memory) between two presses.
timeout 30 adb shell 'svc wifi disable; svc data disable' || echo 'could not switch the network off'
for i in 1 2 3 4 5; do
  timeout 180 adb install -r "$1" && exit 0
  echo "install failed, try $i"; sleep 10
done
[ "$(timeout 30 adb get-state 2>/dev/null)" = device ] || { echo 'EMULATOR DIED during the install'; : > emulator-died; }
exit 1
