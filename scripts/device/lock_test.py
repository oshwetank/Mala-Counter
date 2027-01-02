"""Real-device check: open the app, count by touch, lock the phone, press the hardware volume keys, unlock, compare.
Keys are written to the phone's own input device, below Android, so they take the same path as a finger on the button."""
import os, re, subprocess, sys, time
sys.stdout.reconfigure(line_buffering=True)   # a run that is stopped still shows how far it came
def gone(why=''):
    """Exit code 3 = the emulator program itself died. Only that may be tried again; a wrong count never is."""
    r = adb(['get-state'], text=True)
    if r.stdout.strip() != 'device': print('EMULATOR DIED', why, r.stderr.strip()); sys.stdout.flush(); open('emulator-died', 'w').close(); os._exit(3)
def hook(t, v, tb): gone(str(v)); sys.__excepthook__(t, v, tb)
sys.excepthook = hook
def stuck(a):
    """adb once waited an hour for an answer that never came (Android 10, before the phone was even locked). No answer in 3 minutes = the emulator hangs: the same as a dead one, and said in the log."""
    print('EMULATOR DIED: no answer in 180 s to', a); sys.stdout.flush(); open('emulator-died', 'w').close(); os._exit(3)
def adb(a, **k):
    try: return subprocess.run(['adb', *a], capture_output=True, timeout=180, **k)
    except subprocess.TimeoutExpired: stuck(a)
def sh(*a, ok=True): r = adb(a, text=True); return r.stdout + r.stderr
def shell(c): return sh('shell', c)
def screen(): return shell('rm -f /sdcard/u.xml; uiautomator dump /sdcard/u.xml; cat /sdcard/u.xml')
def blank(x): return len(re.findall(r'(?:text|content-desc)="([^"]+)"', x)) <= 1
# The WebView of the Android 12 image (91) shows its page but gives uiautomator an empty tree after a few pages; the one of Android 10 (74) names a row but gives its place from before the scroll. Only then these places are touched, as parts of width and height, and the count is read from the phone's storage.
SPOT = {'हिंदू': (.5, .36), 'सभी': (.5, .283), 'शिव': (.5, .274), 'छोड़ें': (.142, .778), 'आगे बढ़ें': (.5, .627), 'सेटिंग': (.919, .063), 'लॉक में': (.4, .428)}   # the last one moves when a row is added to the settings below it: measure it on shot-scrolled.png. All were measured in Chromium at 393 x 757, the page of these emulators
def find(text, tries=20):
    """The smallest thing on screen that says `text`, once it has stood still for two looks: right after a change a page reports old places."""
    last = None
    for i in range(tries):
        x, hits = screen(), []
        for n in re.findall(r'<node[^>]*>', x):
            if re.search(r'(text|content-desc)="' + text + '"', n):
                a, b, c, d = map(int, re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', n).groups())
                if c > a and d > b: hits.append(((c - a) * (d - b), (a + c) // 2, (b + d) // 2))
        now = min(hits)[1:] if hits else None
        if now and now == last: return now
        last = now; time.sleep(1 if now else 2)
        spot = [v for k, v in SPOT.items() if k in text]
        if i == 7 and spot and not hits and (blank(x) or re.search('(text|content-desc)="' + text + '"', x)): print('NO USABLE PLACE IN THE TREE, known place used for', text); W, H = map(int, re.search(r'(\d+)x(\d+)', shell('wm size')).groups()); return int(W * spot[0][0]), int(H * spot[0][1])
        if i % 5 == 4 and not now: print('not yet there:', text, '| on screen:', ' '.join(re.findall(r'(?:text|content-desc)="([^"]+)"', x))[-600:] or x[:200]); shell('input keyevent KEYCODE_HOME'); time.sleep(2); shell('am start -n app.mala/.MainActivity'); time.sleep(4)   # never touch the page here: a nudge once chose another deity
    print('emulator:', sh('get-state')); shot('missing'); gone(); raise SystemExit('not on screen: ' + text)
def tap(p): shell('input tap %d %d' % p)
def shot(n): open(f'shot-{n}.png', 'wb').write(adb(['exec-out', 'screencap', '-p']).stdout)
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
MADE = []   # when each key went down, by the phone's clock
def key(name):
    c = CODE[name]; out = shell(f'date +%s%N; sendevent {DEV} 1 {c} 1; sendevent {DEV} 0 0 0; sleep 0.06; sendevent {DEV} 1 {c} 0; sendevent {DEV} 0 0 0').strip(); at, _, e = out.partition('\n'); MADE.append(at[:13])
    if e: gone(e); raise SystemExit('key press refused: ' + e)
    time.sleep(.35)
def journal(): return re.sub(r'.*\|', '', ''.join(re.findall(r'name="j">([^<]*)<', shell('cat /data/data/app.mala/shared_prefs/count.xml'))))
def unlock(wait=5): shell('input keyevent KEYCODE_WAKEUP'); shell('wm dismiss-keyguard'); time.sleep(wait)
def lock(): shell('input keyevent KEYCODE_SLEEP'); time.sleep(4)
def number():
    x = screen(); m = re.search(r'(\d+) / 108"', x) or re.search(r'माला, (\d+) / 108 ', x);      # the card of the first page is sometimes read as one text (Android 15, 2 Jan 2027, run 53303941239)
    if m: return int(m.group(1))
    kept = re.findall(r'"p":(\d+)', shell('cat /data/data/app.mala/app_keep/p.*')) if sdk == '31' and blank(x) else []
    if kept: print('EMPTY TREE, count read from storage'); return int(kept[0])
def look():
    """A page that has just started shows uiautomator nothing at the first look. Only an empty screen is looked at again, never a wrong number."""
    for i in range(6):
        n = number()
        if n is not None: return n
        x = screen(); print('nothing to read yet', i, '| nodes', x.count('<node'), '| texts', re.findall(r'(?:text|content-desc)="([^"]+)"', x)[:6]); time.sleep(3)
        if i == 2 and blank(x): print('EMPTY TREE for three looks: out of the app and back'); shell('input keyevent KEYCODE_HOME'); time.sleep(3); shell('am start -n app.mala/.MainActivity'); time.sleep(5)      # the picture on the screen was right all along (Android 15, 1 Jan 2027, run 53213452106); the count must still be exact
DEV = find_keys(); sdk = shell('getprop ro.build.version.sdk').strip(); print('keys on', DEV); print('SDK', sdk, shell('dumpsys package com.google.android.webview | grep versionName').strip()[:60])
shell('settings put global heads_up_notifications_enabled 0'); shell('settings put global hide_error_dialogs 1'); shell('am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS'); shell('am start -n app.mala/.MainActivity'); time.sleep(8)
for i, word in enumerate(['हिन्दी', '[^"]*हिंदू धर्म[^"]*', '[^"]*सभी रूप[^"]*', '[^"]*शिव[^"]*', '[^"]*छोड़ें[^"]*']): shot('welcome%d' % i); tap(find(word)); time.sleep(2)
w, h = map(int, re.search(r'(\d+)x(\d+)', shell('wm size')).groups())
for _ in range(5): tap((w // 2, int(h * .45))); time.sleep(.3)
time.sleep(1); shot('count')
for k in ['VOLUMEUP'] * 3 + ['VOLUMEDOWN']: key(k)
time.sleep(1); n = number(); print('open: 5 taps, +3 and -1 on volume keys ->', n); assert n == 7, n
vol0 = shell('cmd media_session volume --stream 3 --get'); shell('input keyevent KEYCODE_SLEEP'); time.sleep(4)
print('awake?', re.findall(r'mWakefulness=\w+', shell('dumpsys power'))[:1])
for k in ['VOLUMEUP'] * 12 + ['VOLUMEDOWN'] * 2: key(k)
time.sleep(1); j = journal(); print('locked: 12 up, 2 down -> journal', j)
print('volume while locked:', shell('cmd media_session volume --stream 3 --get').strip()[-40:]); print(shell('logcat -d -s mala:V AndroidRuntime:E')[-5000:]); print('made:', MADE[-14:]); up, dn = j.count('+'), j.count('-')
if (up, dn) != (12, 2):   # where did it go? The system keeps its own dated list of every change of the volume
    d = shell('dumpsys audio'); i = d.find('Events log: volume'); print(d[i:i + 7000] if i >= 0 else re.findall(r'Events log.*', d)); t = int(MADE[-14]) / 1000; print('\n'.join(l[:260] for l in shell('logcat -b all -d -v epoch').split('\n') if re.match(r'\s*\d+\.\d+', l) and t - .3 < float(l.split()[0]) < t + 1.2)[:9000])
print(shell('dumpsys media_session | grep -A12 "app.mala" | head -30'))
shell('input keyevent KEYCODE_WAKEUP'); shell('wm dismiss-keyguard'); time.sleep(5); n = number(); shot('after'); print('after unlock ->', n)
print('volume before/after:', vol0.strip()[-40:], '|', shell('cmd media_session volume --stream 3 --get').strip()[-40:])
assert (up, dn) == (12, 2), (up, dn); assert n == 17, n; assert journal() == '', 'journal not handed over'
# The first press after locking, again and again: the hardest moment, everything is just being set up.
bad = []
for wait in (4, 2, 4, 2, 4, 2, 1, 1, 4, 2):
    before = number(); shell('logcat -c'); shell('input keyevent KEYCODE_SLEEP'); time.sleep(wait); key('VOLUMEUP'); key('VOLUMEUP'); time.sleep(1); told = shell('logcat -d -v raw -s mala:V'); unlock(3); n = look()
    print(f'first press {wait} s after locking: {before} + 2 -> {n}')
    if n != before + 2: bad.append((wait, before, n)); print('made', MADE[-2:]); print(told)
    for _ in range((n or before) - 17): key('VOLUMEDOWN')
    time.sleep(1); assert number() == 17, 'could not go back to 17'
print('first press lost:', bad); assert not bad, bad
# While a message alert sounds, Android gives the volume key to the ringer instead of the music. A test message makes no sound on the emulators, so the shell moves the ringer by one step as Android would.
vol = 'media volume' if int(sdk) < 31 else 'cmd media_session volume'
def loud(stream): return int(re.search(r'volume is (\d+)', shell(f'{vol} --stream {stream} --get'))[1])
shell(f'{vol} --stream 2 --set 5'); time.sleep(1); was = loud(2), loud(5); before = number(); shell('logcat -c'); shell('input keyevent KEYCODE_SLEEP'); time.sleep(4); levels = []
for way in ('raise', 'raise', 'raise', 'lower'): shell(f'{vol} --stream 5 --adj {way}'); time.sleep(1.2); levels.append((loud(2), loud(5)))
told = shell('logcat -d -v raw -b events -s volume_changed:I') + shell('logcat -d -v raw -s mala:V'); unlock(3); n = look()
print(f'the ringer moved while locked, 3 up 1 down: {before} -> {n}, ringer {was}, after each {levels}')
if n != before + 2 or set(levels) != {was}: print(told[-4000:])
assert n == before + 2, n; assert set(levels) == {was}, levels
for _ in range(2): key('VOLUMEDOWN')
time.sleep(1); assert number() == 17, 'could not go back to 17'
# The phone's sound server dies while locked (a phone does the like when an earphone goes away): our silent track is gone, and without a playing track Android drops the keys.
before = number(); shell('logcat -c'); shell('input keyevent KEYCODE_SLEEP'); time.sleep(4); print('sound server:', shell('pidof audioserver').strip(), end=' -> '); shell('kill -9 $(pidof audioserver)'); time.sleep(8); print(shell('pidof audioserver').strip())
key('VOLUMEUP'); key('VOLUMEUP'); time.sleep(1); told = shell('logcat -d -v raw -s mala:V'); unlock(3); n = look(); print(f'sound server killed while locked: {before} + 2 -> {n}'); print(told[-1500:]); assert n == before + 2, n
for _ in range(2): key('VOLUMEDOWN')
time.sleep(1); assert number() == 17, 'could not go back to 17'
shell('input keyevent KEYCODE_HOME'); t = time.time()
while 'CountService' in shell('dumpsys activity services app.mala | grep ServiceRecord'): assert time.time() - t < 12, 'must let go of the keys in other apps'; time.sleep(.5)
print('another app: service gone after %.1f s' % (time.time() - t))
# The system may take the page's process away while the phone is locked; the count must go on.
shell('am start -n app.mala/.MainActivity'); time.sleep(5); shell('input keyevent KEYCODE_SLEEP'); time.sleep(4); pid = shell('pidof app.mala').strip()
for _ in range(3): key('VOLUMEUP')
page = [l.split()[1] for l in shell('ps -A').splitlines() if 'sandboxed_process' in l and 'webview' in l]; print('page process', page, shell('kill -9 ' + ' '.join(page)) if page else 'not separate here'); time.sleep(2)
for _ in range(3): key('VOLUMEUP')
time.sleep(1); print('app process', pid, '->', shell('pidof app.mala').strip()); assert shell('pidof app.mala').strip() == pid, 'the app died with its page'
shell('input keyevent KEYCODE_WAKEUP'); shell('wm dismiss-keyguard'); time.sleep(10); n = look(); shot('page-lost'); print('page lost while locked, 6 up ->', n); assert n == 23, n
# The whole app is killed right after a tap, as some makers do. A page rebuilt behind the locked screen opens on the counting screen again (MainActivity.counting); where it did not, the log says so.
home = 'आगे बढ़ें' in screen(); print('the rebuilt page opened on', 'the first page' if home else 'the counting screen')
if home: tap(find('[^"]*आगे बढ़ें[^"]*')); time.sleep(3)
for _ in range(4): tap((w // 2, int(h * .45))); time.sleep(.3)
print('before the kill', number()); shell('kill -9 ' + pid); time.sleep(2); kept = shell('cat /data/data/app.mala/app_keep/p.*'); shell('am start -n app.mala/.MainActivity'); time.sleep(8); n = None
for i in range(6):                                     # a new process shows its page to uiautomator only from the second look on
    n = number(); print('look', i, '->', n)
    if n is not None: break
    time.sleep(3)
shot('app-killed'); print('4 taps, app killed ->', n, '| on disk at the kill:', re.findall(r'"[pc]":\d+', kept))
if n is None: print(shell('cat /sdcard/u.xml')[:3000]); print(shell('logcat -d | grep -iE "chromium|app.mala|FATAL"')[-3000:])
assert n == 27, n

# Off the charger, in deep sleep, with the volume at each end; then a mala is completed quickly in the dark.
def music(v): shell(('media volume' if int(sdk) < 31 else 'cmd media_session volume') + ' --stream 3 --set %d' % v); time.sleep(1)
def level(): return int(re.search(r'volume is (\d+) in range \[(\d+)\.\.(\d+)', shell(('media volume' if int(sdk) < 31 else 'cmd media_session volume') + ' --stream 3 --get')).group(1))
top = int(re.search(r'in range \[\d+\.\.(\d+)', shell(('media volume' if int(sdk) < 31 else 'cmd media_session volume') + ' --stream 3 --get')).group(1))
tap(find('[^"]*आगे बढ़ें[^"]*')); time.sleep(3); want = 27; shell('dumpsys battery unplug')
for v in (0, top):
    music(v); at = level(); lock(); print('deep sleep:', shell('dumpsys deviceidle force-idle').strip()[:80]); time.sleep(40)
    for k in ['VOLUMEUP'] * 4 + ['VOLUMEDOWN']: key(k)
    want += 3; time.sleep(1); shell('dumpsys deviceidle unforce'); unlock(); n = look(); print(f'volume {at}/{top}, unplugged, 40 s asleep, 4 up 1 down -> {n}, volume after {level()}'); assert n == want, (n, want); time.sleep(2); assert level() == at, 'the volume was not given back: %d' % level()
lock()
for _ in range(108 - want): key('VOLUMEUP')
t = time.time(); key('VOLUMEUP'); key('VOLUMEUP'); time.sleep(1); buzz = shell('dumpsys vibrator_manager' if int(sdk) >= 31 else 'dumpsys vibrator'); lines = [l.strip()[:260] for l in buzz.splitlines() if 'app.mala' in l][-6:]; print('vibrations:', *lines, sep='\n  ')
unlock(); n = look(); shot('round'); print('mala completed in the dark, 2 beads into the next ->', n); assert n == 2, n
shell('dumpsys battery reset')
# The locked test in the settings: it must number the presses and leave the count alone.
shell('input keyevent KEYCODE_BACK'); time.sleep(2); tap(find('सेटिंग')); time.sleep(2); shot('settings')
was = b''
for i in range(8):                                     # to the very end of the page: a row below the edge reports a place it does not have, and three swipes once stopped 50 points short (Android 10)
    shell('input swipe %d %d %d %d 500' % (w // 50, int(h * .75), w // 50, int(h * .25))); time.sleep(1.5); now = shell('screencap | tail -c +%d | md5sum' % (w * 4 * 120)).encode()
    if now == was: break
    was = now
shot('scrolled'); tap(find('[^"]*लॉक में गिनती[^"]*')); time.sleep(2); shot('test-open'); lock(); time.sleep(8)
for _ in range(3): key('VOLUMEUP')
time.sleep(1); prefs = shell('cat /data/data/app.mala/shared_prefs/count.xml'); print('test, still locked:', re.findall(r'name="tested" value="(\d+)"', prefs)); assert re.findall(r'name="tested" value="(\d+)"', prefs) == ['3'], prefs[:1500]
unlock(); shot('selftest'); raw = screen(); x = ''.join(re.findall(r'text="([^"]*)"', raw)); print('locked test says:', x.replace('&#10;', ' | ')[-1500:]); assert '3 बार' in x or (sdk == '31' and blank(raw)), 'the result is not on screen'
print('PASS'); open('lock-passed', 'w').close()
