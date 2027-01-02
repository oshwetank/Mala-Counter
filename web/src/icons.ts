import { PH, PHF } from './phosphor';
const s = (d: string, x?: string) => '<svg class="ic" viewBox="0 0 24 24" ' + (x || 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"') + '>' + d + '</svg>';
const ring = (() => { let o = ''; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + .285; o += '<circle cx="' + (12 + 7 * Math.sin(a)).toFixed(1) + '" cy="' + (10 - 7 * Math.cos(a)).toFixed(1) + '" r="1.7"/>'; } return o + '<path d="M11 17.5h2l.8 5h-3.6z"/>'; })();
/** The cog everyone knows from other apps: eight teeth, worked out so that all are alike. */
const cog = (() => { let p = ''; for (let i = 0; i < 8; i++) [[-.3, 6.600], [-.19, 9], [.19, 9], [.3, 6.600]].forEach(x => { const a = i * Math.PI / 4 + x[0]; p += (p ? 'L' : 'M') + (12 + x[1] * Math.sin(a)).toFixed(1) + ' ' + (12 - x[1] * Math.cos(a)).toFixed(1); }); return '<path d="' + p + 'z"/>'; })();
export const IC: { [k: string]: string } = {
  mala: s(ring, 'fill="currentColor"'),
  shelf: s('<path d="M4 11V8a3.5 3.5 0 0 1 7 0v3zM13 11V8a3.5 3.5 0 0 1 7 0v3zM4 21v-3a3.5 3.5 0 0 1 7 0v3zM13 21v-3a3.5 3.5 0 0 1 7 0v3z"/>'),
  days: s('<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/><path d="M8 13.500h.1M12 13.500h.1M16 13.500h.1M8 17h.1M12 17h.1" stroke-width="2.200"/>'),
  undo: s('<path d="M9 14 4 9l5-5M4 9h10.500a5.500 5.500 0 0 1 0 11H11"/>'),
  moon: s('<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.500 10.500z"/>'),
  edit: s('<path d="M4 20l1-4.500L16 4.500a2.100 2.100 0 0 1 3 0l.5.5a2.100 2.100 0 0 1 0 3L8.500 19zM14 6.500l3.500 3.500"/>'),
  sound: s('<path d="M4 10v4h4l5 4V6L8 10zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>'),
  mute: s('<path d="M4 10v4h4l5 4V6L8 10zM17 10l4 4M21 10l-4 4"/>'),
  speak: s('<path d="M9.500 21v-3.300H7.300a1.800 1.800 0 0 1-1.800-1.800v-2.400L3.300 12.300l2.200-3.200C5.500 5.500 8 3 11.300 3c1.900 0 3.400.7 4.500 1.900M15 21v-3"/><path d="M15 9.500a4 4 0 0 1 0 5M18 7.500a7 7 0 0 1 0 9"/><path d="M9.500 13.800h-3" stroke-width="1.500"/>'),
  help: s('<circle cx="12" cy="12" r="9.500"/><path d="M9 9.300a3 3 0 1 1 4.300 2.700c-.9.500-1.300 1-1.300 2M12 17.300v.1"/>'),
  mic: s('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3M9 21h6"/>'), stop: s('<rect x="7" y="7" width="10" height="10" rx="2"/>', 'fill="currentColor"'), rec: s('<circle cx="12" cy="12" r="6"/>', 'fill="currentColor"'),
  play: s('<path d="M8 4.800v14.400a1 1 0 0 0 1.500.86l11.700-7.200a1 1 0 0 0 0-1.720L9.500 3.940A1 1 0 0 0 8 4.800z"/>', 'fill="currentColor"'),
  tune: s('<path d="M9 18V5.500l10-2V16"/><ellipse cx="6.500" cy="18" rx="2.500" ry="2.200"/><ellipse cx="16.500" cy="16" rx="2.500" ry="2.200"/>'), untune: s('<path d="M9 18v-7M9 7V5.500l10-2V14M4 4l16 16"/><ellipse cx="6.500" cy="18" rx="2.500" ry="2.200"/>'),
  sun: s('<circle cx="12" cy="12" r="4.200"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400"/>'),
  auto: s('<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500a8.500 8.500 0 0 1 0 17z" fill="currentColor"/>'),
  cross: s('<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>'),
  plus: s('<path d="M12 5v14M5 12h14"/>'), minus: s('<path d="M5 12h14"/>'),
  back: s('<path d="M20 12H5M11.500 5.500 5 12l6.500 6.500"/>'), prev: s('<path d="M15 5l-7 7 7 7"/>'), next: s('<path d="M9 5l7 7-7 7"/>'),
  gear: s(cog + '<circle cx="12" cy="12" r="3"/>'),
  // a phone with its screen black, and with its screen lit
  black: s('<rect x="6.500" y="2.500" width="11" height="19" rx="2.500"/><path d="M8.700 5.500h6.600v11H8.700z" fill="#000" stroke-width="1"/><path d="M11.300 19h1.400"/>'),
  lit: s('<rect x="7.500" y="4.500" width="9" height="15" rx="2"/><path d="M4 8 2.500 7M4 12H2M4 16l-1.500 1M20 8l1.500-1M20 12h2M20 16l1.500 1"/>'),
  person: s('<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c0-4 3.300-6.500 7.500-6.500s7.500 2.500 7.500 6.500"/>'),
  star: s('<path d="M12 3l2.700 5.900 6.300.7-4.700 4.300 1.300 6.300L12 17l-5.600 3.200 1.300-6.300L3 9.600l6.300-.7z"/>'),
  bloom: s([0, 1, 2, 3, 4].map(i => '<ellipse cx="12" cy="6.500" rx="2.700" ry="3.500" transform="rotate(' + i * 72 + ' 12 12)"/>').join('') + '<circle cx="12" cy="12" r="1.800"/>'),
  bird: s('<path d="M3 13.500c3 0 5-1.500 7-4.500 1-2 3-3 5-3a4 4 0 0 1 4 3.500l2 1.500-2 1c0 4-3 7-8 7H6.500l3-3c-3 0-5.500-.5-6.500-2.500zM15.500 9h.1"/>'),
  pics: s('<path d="M7 7h13.500v11.500H7z"/><path d="M4 15.500V4h13M7.500 17l4-4.500 3 3 2-2 3.500 3.500"/><circle cx="16.300" cy="10.300" r="1.200"/>'),
  search: s('<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5"/>'),
  bin: s('<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>'), check: s('<path d="M5 12.500l4.500 4.500L19 7.500"/>'),
  shield: s('<path d="M12 3.500l7 2.500v5.500c0 4.500-3 7.500-7 9-4-1.500-7-4.500-7-9V6z"/><path d="M9 12l2.200 2.200L15.500 10"/>'),
  photo: s('<path d="M4 7h4l1.500-2h5L16 7h4v12H4z"/><circle cx="12" cy="13" r="3.500"/>'),
  vib: s('<path d="M8 4h8v16H8zM4.500 9v6M19.500 9v6"/>'), vol: s('<path d="M8 3h9v18H8zM5 7v4M5 13v4M12 18h1"/>'),
  lock: s('<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>'), swap: s('<path d="M8 20V5M4.500 8.500 8 5l3.500 3.500M16 4v15M12.500 15.500 16 19l3.500-3.500"/>'),
  lang: s('<path d="M4 6h8M8 4v2M10.500 6c-.8 4-3.500 7-6 8M6 9c1 2.500 3 4 5 5M12.500 20l4-10 4 10M14 17h5"/>'),
  dig: '<span class="ic tx">१२</span>', up: s('<path d="M12 16V4M7.500 8.500 12 4l4.500 4.500M5 15v5h14v-5"/>'), down: s('<path d="M12 4v12M7.500 11.500 12 16l4.500-4.500M5 15v5h14v-5"/>'),
  // sounds behind the japa
  tanpura: s('<circle cx="8" cy="16.500" r="4.500"/><path d="M11 13.300 19.500 4M17.500 3l3 3M6.500 15l3 3"/>'), flute: s('<path d="M3.500 18.500 19 4.500l1.800 2L5.300 20.500zM9 14.800h.1M12 12.100h.1M15 9.400h.1" stroke-linejoin="round"/>'),
  veena: s('<circle cx="6.500" cy="17" r="3.700"/><circle cx="17.500" cy="8" r="2.700"/><path d="M8.500 14 20 3.500M9.500 15.500 18 8"/>'), damaru: s('<path d="M6 4h12L13 12l5 8H6l5-8zM6 4c2 1.500 10 1.500 12 0M6 20c2-1.500 10-1.500 12 0M14 12c3 0 4.500 1 6 3"/>'),
  drum: s('<path d="M4 9v6l5 3.500h6l5-3.500V9l-5-3.500H9zM9 5.500v13M15 5.500v13M4 9v6M20 9v6"/>'), conch: s('<path d="M19.500 5C15 3 8 5 6 10c-1.500 4 1 7 1 10 3-.5 9-2 11-7 1.200-3 .5-6 1.500-8zM17 7c-3-1-7 .5-8 3.500M9.500 18.500c-.5-3.500 0-6 3-7.500"/>'),
  harmonium: s('<path d="M4 8h16v9H4zM4 12.500h16M7.500 12.500V17M11 12.500V17M14.500 12.500V17M6 8l1-3h10l1 3"/>'), bowl: s('<path d="M3.500 11h17c0 5-3.500 8-8.500 8s-8.500-3-8.500-8zM8 7.500c0-1.500 1.500-1.500 1.500-3M12.500 7.500c0-1.500 1.500-1.500 1.500-3"/>'),
  church: s('<path d="M12 3v2M7 16V11a5 5 0 0 1 10 0v5l2 2H5zM10.500 18a1.500 1.500 0 0 0 3 0"/>'), fire: s('<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-5 1-9zM6 21h12"/>'), river: s('<path d="M3 8c3 0 3-2 6-2s3 2 6 2 3-2 6-2M3 13c3 0 3-2 6-2s3 2 6 2 3-2 6-2M3 18c3 0 3-2 6-2s3 2 6 2 3-2 6-2"/>'),
  rain: s('<path d="M7 13a4 4 0 0 1 .5-8A5 5 0 0 1 17 6a3.500 3.500 0 0 1 0 7M8 16l-1 3M12 16l-1 4M16 16l-1 3"/>'), forest: s('<path d="M8 3l4.500 7H10l3.500 6h-11L6 10H3.500zM8 16v5M16.500 8l4.500 8h-5M17 16v5"/>'), night: s('<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500zM17 4v3M15.500 5.500h3"/>'),
  // folder marks: dawn, noon, night, home, leaf, heart, journey, flame
  f0: s('<path d="M3 18h18M6 18a6 6 0 0 1 12 0M12 5v3M4.500 9.500l2 1.500M19.500 9.500l-2 1.500"/>'), f1: s('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400"/>'),
  f2: s('<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>'), f3: s('<path d="M4 11l8-7 8 7v9h-5v-5H9v5H4z"/>'),
  f4: s('<path d="M12 21V11M12 13C7 13 5 10 5 5c5 0 7 3 7 8zM12 16c4 0 7-2 7-7-4 0-7 2-7 7z"/>'), f5: s('<path d="M12 20S4 15 4 9.500A4 4 0 0 1 12 8a4 4 0 0 1 8 1.500C20 15 12 20 12 20z"/>'),
  f6: s('<path d="M3 19c4 0 4-5 8-5s4-6 10-6M17 4l4 4-4 4"/>'), f7: s('<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-5 1-9zM6 21h12"/>')
};
/** Marks of the traditions, drawn rather than typed so every old phone shows the same shape. */
/** Signs of the traditions within Hinduism: docs/research/traditions.md, section 5. The five dots and the elephant face are ours, not marks that people wear. */
export const SIGN: { [k: string]: string } = {
  shaiva: s('<path d="M4 8.500q8-2.600 16 0M4 13q8-2.600 16 0M4 17.500q8-2.600 16 0" stroke-width="2"/><circle cx="12" cy="11.700" r="2.300" fill="currentColor" stroke="none"/>'),
  shakta: s('<circle cx="12" cy="12" r="10"/><path d="M12 4.500l6.300 11H5.700zM12 19.500l-6.300-11h12.600z" stroke-width="1.500"/><circle cx="12" cy="12" r="1.200" fill="currentColor" stroke="none"/>'),
  vaishnava: s('<path d="M6.500 3v11.500c0 3 2 5 5.500 7 3.500-2 5.500-4 5.500-7V3" stroke-width="2.200"/><path d="M12 5v11.500" stroke-width="2"/>'),
  smarta: s('<circle cx="12" cy="12" r="3.600"/><circle cx="5" cy="5" r="2.100"/><circle cx="19" cy="5" r="2.100"/><circle cx="5" cy="19" r="2.100"/><circle cx="19" cy="19" r="2.100"/>', 'fill="currentColor"'),
  ganapatya: s('<path d="M7.500 7C4.500 4.500 2 6.500 2.300 10c.3 3.400 2.700 5.300 5.500 4.300M16.500 7c3-2.500 5.500-.5 5.200 3-.3 3.400-2.700 5.300-5.500 4.300M7.800 14.300C7 11 7 9 7.500 7c.8-2.300 2.500-3.500 4.500-3.500S15.700 4.700 16.500 7c.5 2 .5 4-.3 7.300-.7 2-1.400 2.500-1.400 4.200 0 1.300 1.700 1.500 2 .2M7.800 14.300c.9 1.700 2.200 2.300 2.500 4.400.3 2 1.700 2.800 3.200 2.800"/><path d="M9.700 9.800h.1M14.200 9.800h.1" stroke-width="2.200"/>'),
  kaumara: s('<path d="M12 1.500c3 3.500 4.800 6 4.800 8.700 0 2.500-2 3.800-4.800 4.300-2.800-.5-4.800-1.800-4.800-4.300C7.200 7.500 9 5 12 1.500zM12 14.500v8M9.500 17h5"/><path d="M12 5v6.500" stroke-width="1.300"/>'),
  all: '<span class="ic tx mk">ॐ</span>'
};
export const MARK: { [k: string]: string } = {
  hindu: '<span class="ic tx mk">ॐ</span>', 
  // the Khanda: the two-edged sword, the ring, and two curved swords that cross below
  sikh: s('<path d="M12 .8c1.700 1.800 2.100 3.900 1.300 6.200l-.3 7.800h-2l-.3-7.800C9.900 4.700 10.300 2.600 12 .8zM10.200 15.500h3.600v1.200h-3.600zM11.400 16.700h1.200v4h-1.200z"/><circle cx="12" cy="21.700" r="1.200"/><circle cx="12" cy="9.800" r="4.100" fill="none" stroke="currentColor" stroke-width="1.500"/><path d="M6.300 2.800C1.500 7 1.200 13.500 6.500 17c2.300 1.500 5 2 7.200 3.300l.8-1.300C12.500 17.600 9.500 17.300 7.600 15.500 4.300 12.400 4.200 7 6.300 2.800z"/><path d="M17.700 2.800c4.800 4.200 5.100 10.700-.2 14.200-2.300 1.500-5 2-7.200 3.300L9.500 19c2-1.400 5-1.700 6.900-3.500 3.300-3.100 3.400-8.500 1.300-12.700z"/>', 'fill="currentColor"'),
 
  islam: s('<path d="M15.500 4.500a8 8 0 1 0 0 15 6.500 6.500 0 1 1 0-15z"/><path d="M18 8.200l1 2.300 2.500.2-1.900 1.600.6 2.500-2.200-1.300-2.200 1.300.6-2.500-1.900-1.600 2.500-.2z"/>', 'fill="currentColor"'),
  jain: s('<path d="M7 21v-6l-2.500-4a1.200 1.200 0 0 1 2-1.200L8 12V5.500a1.200 1.200 0 0 1 2.400 0V4a1.200 1.200 0 0 1 2.400 0v1a1.200 1.200 0 0 1 2.400 0v1.500a1.200 1.200 0 0 1 2.300 0V16l-1.500 5z"/><circle cx="12.300" cy="15" r="2.300"/>'),
  buddhist: s('<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="2"/><path d="M12 3.500V10M12 14v6.500M3.500 12H10M14 12h6.500M6 6l4.600 4.600M13.400 13.400 18 18M18 6l-4.600 4.600M10.600 13.400 6 18"/>'),
  christian: s('<path d="M12 3v18M6.500 8.500h11"/>', 'fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="square"'),
  other: s('<circle cx="12" cy="12" r="7.500"/><circle cx="12" cy="12" r="2" fill="currentColor"/>')
};
IC.home = IC.f3;
IC.deity = s('<path d="M12 20c-5 0-9-3-9-7 2 0 4 .6 5 2-1-3.500.5-7.500 4-11 3.500 3.500 5 7.500 4 11 1-1.400 3-2 5-2 0 4-4 7-9 7z"/>');
IC.path = s('<path d="M6 20v-6M12 20V9M18 20V4" stroke-width="3.200"/>');
IC.pin = s('<path d="M12 21s-7-6-7-11.500a7 7 0 0 1 14 0C19 15 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>');
IC.chev = s('<path d="M5 9l7 7 7-7"/>');
IC.arrow = s('<path d="M12 3l6 17-6-4-6 4z" fill="currentColor"/>');
IC.turn = s('<path d="M7 7a7 7 0 1 1-2 5M7 3v4h4"/><circle cx="12" cy="12" r="1.800" fill="currentColor"/>');
IC.rise = s('<path d="M2 18h20M6 18a6 6 0 0 1 12 0M12 9V3M9.500 5.500 12 3l2.500 2.500"/>');
IC.set = s('<path d="M2 18h20M6 18a6 6 0 0 1 12 0M12 3v6M9.500 6.500 12 9l2.500-2.500"/>');

/* ---- ornaments: one figure for each faith, drawn from its own art, used behind a name and on cards ---- */
const N1 = (n: number) => Math.round(n * 10) / 10;
const ringOf = (n: number, f: (a: number) => string) => { let o = ''; for (let i = 0; i < n; i++) o += '<g transform="rotate(' + N1(i * 360 / n) + ' 100 100)">' + f(i) + '</g>'; return o; };
const orn = (d: string) => '<svg class="or" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.300">' + d + '</svg>';
const petal = (r0: number, r1: number, w: number) => '<path d="M100 ' + (100 - r0) + 'C' + (100 - w) + ' ' + N1(100 - r0 - (r1 - r0) * .35) + ' ' + N1(100 - w * .8) + ' ' + N1(100 - r0 - (r1 - r0) * .75) + ' 100 ' + (100 - r1) + 'C' + N1(100 + w * .8) + ' ' + N1(100 - r0 - (r1 - r0) * .75) + ' ' + (100 + w) + ' ' + N1(100 - r0 - (r1 - r0) * .35) + ' 100 ' + (100 - r0) + 'z"/>';
const circ = (r: number, x?: string) => '<circle cx="100" cy="100" r="' + r + '"' + (x || '') + '/>';
const star8 = (r: number) => { const h = N1(r * .7071); return '<path d="M' + (100 - h) + ' ' + (100 - h) + 'h' + 2 * h + 'v' + 2 * h + 'h-' + 2 * h + 'z"/><path d="M100 ' + (100 - r) + 'L' + (100 + r) + ' 100 100 ' + (100 + r) + ' ' + (100 - r) + ' 100z"/>'; };
export const ORN: { [k: string]: string } = {
  hindu: orn(ringOf(16, () => petal(66, 94, 14)) + ringOf(8, () => petal(40, 70, 19)) + circ(38) + circ(95, ' stroke-dasharray="1 5" stroke-linecap="round" stroke-width="2.500"')),
  islam: orn(star8(94) + star8(66) + ringOf(8, () => '<path d="M100 6 82 34l18 20 18-20z"/>') + circ(44)),
  sikh: orn(ringOf(12, () => '<path d="M100 8q14 10 24 6-6 12 1 21"/><circle cx="100" cy="24" r="3"/>') + circ(70) + circ(66) + ringOf(24, () => '<path d="M100 36v8"/>') + circ(54)),
  jain: orn(ringOf(8, () => petal(48, 92, 26) + '<circle cx="100" cy="30" r="5"/>') + circ(48) + circ(43) + circ(94, ' stroke-dasharray="6 4"')),
  buddhist: orn(circ(92) + circ(84) + ringOf(8, () => '<path d="M97 52V18M103 52V18M100 16l9-6M100 16l-9-6"/>') + circ(50) + circ(44) + ringOf(16, () => '<circle cx="100" cy="12" r="1.500" fill="currentColor"/>')),
  christian: orn(ringOf(12, () => '<path d="M100 52V26M100 26a12 12 0 0 1 12-12"/><circle cx="100" cy="17" r="8"/>') + circ(92) + circ(48) + ringOf(4, () => '<path d="M86 53a14 14 0 0 1 28 0"/>')),
  other: orn([94, 82, 70, 58, 46].map((r, i) => circ(r, i % 2 ? ' stroke-dasharray="2 5"' : '')).join('') + ringOf(12, () => '<circle cx="100" cy="24" r="2.500" fill="currentColor"/>'))
};
/** The horizon of the sky card: the roofs under which each faith gathers. */
const hill = (d: string) => '<svg class="hills" viewBox="0 0 360 70" preserveAspectRatio="xMidYMax slice"><path class="h2" d="M0 44Q60 20 130 40T270 34T360 42V70H0z"/><path class="h1" d="' + d + '"/></svg>';
const G0 = 'M0 60Q90 50 180 58T360 56V70H0z';
export const HILL: { [k: string]: string } = {
  hindu: hill(G0 + 'M232 60v-9h6c0-14 5-24 11-30v-5h2v5c6 6 11 16 11 30h6v9zM270 60v-7h4c0-9 3-15 7-19 4 4 7 10 7 19h4v7zM210 60v-7h4c0-8 3-13 6-17 4 4 7 9 7 17h4v7zM250 16v-7l8 3-6 3z'),
  islam: hill(G0 + 'M226 60V42h4c-3-10 6-17 19-25 13 8 22 15 19 25h4v18zM214 60V24l3-6 3 6v36zM278 60V24l3-6 3 6v36zM248 17v-6h2v6z'),
  sikh: hill(G0 + 'M222 60V44h8c-3-9 6-13 18-23 12 10 21 14 18 23h8v16zM216 60V38c0-3 2-5 4-7 2 2 4 4 4 7v22zM272 60V38c0-3 2-5 4-7 2 2 4 4 4 7v22zM247 21v-8h2v8z'),
  jain: hill(G0 + 'M236 60V48h4c0-14 4-22 10-28 6 6 10 14 10 28h4v12zM218 60v-9h3c0-8 3-14 7-18 4 4 7 10 7 18v9zM265 60v-9c0-8 3-14 7-18 4 4 7 10 7 18h3v9zM249 20v-8l9 3-7 3z'),
  buddhist: hill(G0 + 'M216 60v-6h6c0-16 12-24 26-24s26 8 26 24h6v6zM242 31v-6h12v6zM246 25l2-15 2 15z'),
  christian: hill(G0 + 'M230 60V36l18-13 18 13v24zM214 60V30l7-13 7 13v30zM268 60V42h16v18zM220 17v-9h2v9zM217 11h8v2h-8z'),
  other: hill(G0 + 'M236 60c0-10 5-14 12-14s12 4 12 14zM216 60q-8-14 2-26 10 12 2 26zM276 60q-6-12 2-20 8 8 2 20z')
};
/** The Moon as it looks tonight. `e` = degrees ahead of the Sun: 0 new, 180 full. */
export function moonDisc(e: number, size: number): string {
  e = ((e % 360) + 360) % 360; const k = Math.cos(e * Math.PI / 180), rx = N1(Math.abs(k) * 46), wax = e < 180, id = 'm' + Math.round(e) + size;
  const lit = 'M50 4A46 46 0 0 ' + (wax ? 1 : 0) + ' 50 96A' + rx + ' 46 0 0 ' + ((k > 0) === wax ? 0 : 1) + ' 50 4z';
  if (size < 20) return '<svg class="mn" width="' + size + '" height="' + size + '" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="mo' + (e > 90 && e < 270 ? ' ful' : '') + '"/></svg>';
  return '<svg class="mn" width="' + size + '" height="' + size + '" viewBox="0 0 100 100"><defs><radialGradient id="' + id + '" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fffdf2"/><stop offset=".6" stop-color="#f3e6c4"/><stop offset="1" stop-color="#c9b184"/></radialGradient><clipPath id="c' + id + '"><path d="' + lit + '"/></clipPath></defs><circle cx="50" cy="50" r="46" fill="#3b4164"/><g clip-path="url(#c' + id + ')"><circle cx="50" cy="50" r="46" fill="url(#' + id + ')"/><g fill="#b79f74" opacity=".38"><circle cx="36" cy="36" r="11"/><circle cx="58" cy="28" r="7"/><circle cx="62" cy="52" r="12"/><circle cx="40" cy="64" r="8"/><circle cx="55" cy="76" r="5"/><circle cx="76" cy="40" r="4"/></g></g></svg>';
}
/** The mark of the app: one lit bead on its thread, the next ones waiting. No script, number or symbol of one faith. The icons are made from the same drawing by scripts/icons.mjs. */
export const MARK_ART = '<defs><radialGradient id="lA" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#fffbe6"/><stop offset=".22" stop-color="#ffe49a"/><stop offset=".55" stop-color="#f3b43f"/><stop offset="1" stop-color="#a55c12"/></radialGradient><radialGradient id="lB" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#ffd9bd"/><stop offset=".45" stop-color="#d07a4c"/><stop offset="1" stop-color="#6f3119"/></radialGradient><radialGradient id="lC"><stop offset=".45" stop-color="#ffcf6b" stop-opacity=".75"/><stop offset="1" stop-color="#ffcf6b" stop-opacity="0"/></radialGradient><linearGradient id="lD" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6a3376"/><stop offset="1" stop-color="#331538"/></linearGradient></defs>';
export const MARK_BEADS = '<path d="M-40 148 148-40" stroke="#f6d9a0" stroke-width="3.500"/><circle cx="21" cy="87" r="15" fill="url(#lB)"/><circle cx="87" cy="21" r="15" fill="url(#lB)"/><circle cx="54" cy="54" r="42" fill="url(#lC)"/><circle cx="54" cy="54" r="24" fill="url(#lA)"/><ellipse cx="46" cy="43" rx="7" ry="4.500" transform="rotate(-38 46 43)" fill="#fff" opacity=".75"/>';
export const logo = (): string => '<svg class="lgo" viewBox="0 0 108 108">' + MARK_ART + '<clipPath id="lE"><rect width="108" height="108" rx="30"/></clipPath><g clip-path="url(#lE)"><path fill="url(#lD)" d="M0 0h108v108H0z"/>' + MARK_BEADS + '</g></svg>';
/* The pictograms of the buttons are Phosphor's, so that all have one weight and one hand. The beads, the volume key and the signs of the faiths stay our own. */
const ph = (d: string) => '<svg class="ic" viewBox="0 0 256 256" fill="currentColor"><path d="' + d + '"/></svg>';
for (const k in PH) IC[k] = ph(PH[k]);
IC.home = IC.f3;
/** Filled, for what is open now. */
export const ICF: { [k: string]: string } = {}; for (const k in PHF) ICF[k] = ph(PHF[k]); ICF.home = ICF.f3;
