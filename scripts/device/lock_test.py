"""Real-device check: open the app, count by touch, lock the phone, press the hardware volume keys, unlock, compare.
Keys go through the emulator's own hardware (adb emu event), the same path a finger takes."""
import re, subprocess, sys, time
def sh(*a, ok=True): r = subprocess.run(['adb', *a], capture_output=True, text=True); return r.stdout + r.stderr
def shell(c): return sh('shell', c)
def find(text, tries=20):
    for _ in range(tries):
        shell('uiautomator dump /sdcard/u.xml'); x = shell('cat /sdcard/u.xml')
        for n in re.findall(r'<node[^>]*>', x):
            if re.search(r'(text|content-desc)="' + text + '"', n):
                a, b, c, d = map(int, re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', n).groups())
                if c > a and d > b: return (a + c) // 2, (b + d) // 2
        time.sleep(2)
    shot('missing'); raise SystemExit('not on screen: ' + text)
def tap(p): shell('input tap %d %d' % p)
def shot(n): open(f'shot-{n}.png', 'wb').write(subprocess.run(['adb', 'exec-out', 'screencap', '-p'], capture_output=True).stdout)
def key(name): sh('emu', 'event', 'send', f'EV_KEY:KEY_{name}:1', 'EV_SYN:0:0'); time.sleep(.06); sh('emu', 'event', 'send', f'EV_KEY:KEY_{name}:0', 'EV_SYN:0:0'); time.sleep(.45)
def journal(): return re.sub(r'.*\|', '', ''.join(re.findall(r'name="j">([^<]*)<', shell('run-as app.mala cat shared_prefs/count.xml'))))
def number():
    shell('uiautomator dump /sdcard/u.xml'); x = shell('cat /sdcard/u.xml'); m = re.search(r'(\d+) / 108"', x); return int(m.group(1)) if m else None
sdk = shell('getprop ro.build.version.sdk').strip(); print('SDK', sdk, shell('dumpsys package com.google.android.webview | grep versionName').strip()[:60])
shell('settings put global heads_up_notifications_enabled 0'); shell('am start -n app.mala/.MainActivity'); time.sleep(8)
tap(find('हिन्दी')); time.sleep(2); shot('pick'); tap(find('शिव')); time.sleep(3)
w, h = map(int, re.search(r'(\d+)x(\d+)', shell('wm size')).groups())
for _ in range(5): tap((w // 2, int(h * .45))); time.sleep(.3)
time.sleep(1); shot('count')
for k in ['VOLUMEUP'] * 3 + ['VOLUMEDOWN']: key(k)
time.sleep(1); n = number(); print('open: 5 taps, +3 and -1 on volume keys ->', n); assert n == 7, n
vol0 = shell('cmd media_session volume --stream 3 --get'); shell('input keyevent KEYCODE_SLEEP'); time.sleep(4)
print('awake?', re.findall(r'mWakefulness=\w+', shell('dumpsys power'))[:1])
for k in ['VOLUMEUP'] * 12 + ['VOLUMEDOWN'] * 2: key(k)
time.sleep(1); j = journal(); print('locked: 12 up, 2 down -> journal', j)
sh('logcat', '-d', '-s', 'MediaSessionRecord'); up, dn = j.count('+'), j.count('-')
print(shell('dumpsys media_session | grep -A12 "app.mala" | head -30'))
shell('input keyevent KEYCODE_WAKEUP'); shell('wm dismiss-keyguard'); time.sleep(5); n = number(); shot('after'); print('after unlock ->', n)
print('volume before/after:', vol0.strip()[-40:], '|', shell('cmd media_session volume --stream 3 --get').strip()[-40:])
assert (up, dn) == (12, 2), (up, dn); assert n == 17, n; assert journal() == '', 'journal not handed over'
shell('input keyevent KEYCODE_HOME'); time.sleep(3); assert 'CountService' not in shell('dumpsys activity services app.mala | grep ServiceRecord'), 'must let go of the keys in other apps'
print('PASS')
