"""Real-device check: open the app, count by touch, lock the phone, press the hardware volume keys, unlock, compare.
Keys are written to the phone's own input device, below Android, so they take the same path as a finger on the button."""
import re, subprocess, sys, time
def gone(why=''):
    """Exit code 3 = the emulator program itself died. Only that may be tried again; a wrong count never is."""
    r = subprocess.run(['adb', 'get-state'], capture_output=True, text=True)
    if r.stdout.strip() != 'device': print('EMULATOR DIED', why, r.stderr.strip()); sys.stdout.flush(); open('emulator-died', 'w').close(); import os; os._exit(3)
def hook(t, v, tb): gone(str(v)); sys.__excepthook__(t, v, tb)
sys.excepthook = hook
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
    print('emulator:', sh('get-state')); shot('missing'); gone(); raise SystemExit('not on screen: ' + text)
def tap(p): shell('input tap %d %d' % p)
def shot(n): open(f'shot-{n}.png', 'wb').write(subprocess.run(['adb', 'exec-out', 'screencap', '-p'], capture_output=True).stdout)
def find_keys():
    """The kernel device that carries the volume keys. Writing to it is what the real button does; needs a rooted (google_apis) emulator image."""
    dev = None
    for _ in range(6):
        print('root:', sh('root').strip()); time.sleep(5); subprocess.run(['adb', 'wait-for-device'], timeout=90)
        if 'uid=0' in shell('id'): break
    else: raise SystemExit('no root on this image')
    for line in shell('getevent -lp').splitlines():
        m = re.search(r'add device \d+: (\S+)', line)
        if m: dev = m.group(1)
        if 'KEY_VOLUMEUP' in line: return dev
    raise SystemExit('no volume keys found: ' + shell('getevent -lp')[:1500])
CODE = {'VOLUMEUP': 115, 'VOLUMEDOWN': 114}
def key(name):
    c = CODE[name]; e = shell(f'sendevent {DEV} 1 {c} 1; sendevent {DEV} 0 0 0; sleep 0.06; sendevent {DEV} 1 {c} 0; sendevent {DEV} 0 0 0').strip()
    if e: gone(e); raise SystemExit('key press refused: ' + e)
    time.sleep(.35)
def journal(): return re.sub(r'.*\|', '', ''.join(re.findall(r'name="j">([^<]*)<', shell('cat /data/data/app.mala/shared_prefs/count.xml'))))
def number():
    shell('uiautomator dump /sdcard/u.xml'); x = shell('cat /sdcard/u.xml'); m = re.search(r'(\d+) / 108"', x); return int(m.group(1)) if m else None
DEV = find_keys(); sdk = shell('getprop ro.build.version.sdk').strip(); print('keys on', DEV); print('SDK', sdk, shell('dumpsys package com.google.android.webview | grep versionName').strip()[:60])
shell('settings put global heads_up_notifications_enabled 0'); shell('settings put global hide_error_dialogs 1'); shell('am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS'); shell('am start -n app.mala/.MainActivity'); time.sleep(8)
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
print('volume while locked:', shell('cmd media_session volume --stream 3 --get').strip()[-40:]); print(shell('logcat -d -s mala AndroidRuntime')[-1500:]); up, dn = j.count('+'), j.count('-')
print(shell('dumpsys media_session | grep -A12 "app.mala" | head -30'))
shell('input keyevent KEYCODE_WAKEUP'); shell('wm dismiss-keyguard'); time.sleep(5); n = number(); shot('after'); print('after unlock ->', n)
print('volume before/after:', vol0.strip()[-40:], '|', shell('cmd media_session volume --stream 3 --get').strip()[-40:])
assert (up, dn) == (12, 2), (up, dn); assert n == 17, n; assert journal() == '', 'journal not handed over'
shell('input keyevent KEYCODE_HOME'); time.sleep(3); assert 'CountService' not in shell('dumpsys activity services app.mala | grep ServiceRecord'), 'must let go of the keys in other apps'
# The system may take the page's process away while the phone is locked; the count must go on.
shell('am start -n app.mala/.MainActivity'); time.sleep(5); shell('input keyevent KEYCODE_SLEEP'); time.sleep(4); pid = shell('pidof app.mala').strip()
for _ in range(3): key('VOLUMEUP')
page = [l.split()[1] for l in shell('ps -A').splitlines() if 'sandboxed_process' in l and 'webview' in l]; print('page process', page, shell('kill -9 ' + ' '.join(page)) if page else 'not separate here'); time.sleep(2)
for _ in range(3): key('VOLUMEUP')
time.sleep(1); print('app process', pid, '->', shell('pidof app.mala').strip()); assert shell('pidof app.mala').strip() == pid, 'the app died with its page'
shell('input keyevent KEYCODE_WAKEUP'); shell('wm dismiss-keyguard'); time.sleep(10); n = number(); shot('page-lost'); print('page lost while locked, 6 up ->', n); assert n == 23, n
# The whole app is killed right after a tap, as some makers do.
for _ in range(4): tap((w // 2, int(h * .45))); time.sleep(.3)
shell('kill -9 ' + pid); time.sleep(2); kept = shell('cat /data/data/app.mala/app_keep/p.*'); shell('am start -n app.mala/.MainActivity'); time.sleep(8); n = None
for i in range(6):                                     # a new process shows its page to uiautomator only from the second look on
    n = number(); print('look', i, '->', n)
    if n is not None: break
    time.sleep(3)
shot('app-killed'); print('4 taps, app killed ->', n, '| on disk at the kill:', re.findall(r'"[pc]":\d+', kept))
if n is None: print(shell('cat /sdcard/u.xml')[:3000]); print(shell('logcat -d | grep -iE "chromium|app.mala|FATAL"')[-3000:])
assert n == 27, n
print('PASS'); open('lock-passed', 'w').close()
