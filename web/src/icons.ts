const s = (d: string, x?: string) => '<svg class="ic" viewBox="0 0 24 24" ' + (x || 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"') + '>' + d + '</svg>';
const ring = (() => { let o = ''; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + .285; o += '<circle cx="' + (12 + 7 * Math.sin(a)).toFixed(1) + '" cy="' + (10 - 7 * Math.cos(a)).toFixed(1) + '" r="1.7"/>'; } return o + '<path d="M11 17.5h2l.8 5h-3.6z"/>'; })();
export const IC: { [k: string]: string } = {
  mala: s(ring, 'fill="currentColor"'),
  shelf: s('<path d="M4 11V8a3.5 3.5 0 0 1 7 0v3zM13 11V8a3.5 3.5 0 0 1 7 0v3zM4 21v-3a3.5 3.5 0 0 1 7 0v3zM13 21v-3a3.5 3.5 0 0 1 7 0v3z"/>'),
  days: s('<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/><circle cx="8.5" cy="14" r="1" fill="currentColor"/><circle cx="12" cy="14" r="1" fill="currentColor"/><circle cx="12" cy="17" r="1" fill="currentColor"/>'),
  undo: s('<path d="M9 7 4 12l5 5M4 12h10a5 5 0 0 1 0 10h-2" transform="translate(0 -2)"/>'),
  moon: s('<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.500 10.500z"/>'),
  edit: s('<path d="M5 7h9M18 7h1M5 12h2M11 12h8M5 17h7M16 17h3"/><circle cx="16" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="14" cy="17" r="2"/>'),
  sound: s('<path d="M4 10v4h4l5 4V6L8 10zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>'),
  mute: s('<path d="M4 10v4h4l5 4V6L8 10zM17 10l4 4M21 10l-4 4"/>'),
  plus: s('<path d="M12 5v14M5 12h14"/>'), minus: s('<path d="M5 12h14"/>'),
  back: s('<path d="M15 5l-7 7 7 7"/>'), next: s('<path d="M9 5l7 7-7 7"/>'),
  gear: s('<circle cx="12" cy="12" r="3.200"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M18.400 5.600l-2.100 2.100M7.700 16.300l-2.100 2.100"/>'),
  search: s('<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5"/>'),
  bin: s('<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>'), check: s('<path d="M5 12.500l4.500 4.500L19 7.500"/>'),
  photo: s('<path d="M4 7h4l1.500-2h5L16 7h4v12H4z"/><circle cx="12" cy="13" r="3.500"/>'),
  vib: s('<path d="M8 4h8v16H8zM4.500 9v6M19.500 9v6"/>'), vol: s('<path d="M8 3h9v18H8zM5 7v4M5 13v4M12 18h1"/>'),
  lock: s('<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>'), swap: s('<path d="M8 20V5M4.500 8.500 8 5l3.500 3.500M16 4v15M12.500 15.500 16 19l3.500-3.500"/>'),
  lang: s('<path d="M4 6h8M8 4v2M10.500 6c-.8 4-3.500 7-6 8M6 9c1 2.500 3 4 5 5M12.500 20l4-10 4 10M14 17h5"/>'),
  dig: '<span class="ic tx">१२</span>', up: s('<path d="M12 16V4M7.500 8.500 12 4l4.500 4.500M5 15v5h14v-5"/>'), down: s('<path d="M12 4v12M7.500 11.500 12 16l4.500-4.500M5 15v5h14v-5"/>'),
  // folder marks: dawn, noon, night, home, leaf, heart, journey, flame
  f0: s('<path d="M3 18h18M6 18a6 6 0 0 1 12 0M12 5v3M4.500 9.500l2 1.500M19.500 9.500l-2 1.500"/>'), f1: s('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400"/>'),
  f2: s('<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>'), f3: s('<path d="M4 11l8-7 8 7v9h-5v-5H9v5H4z"/>'),
  f4: s('<path d="M12 21V11M12 13C7 13 5 10 5 5c5 0 7 3 7 8zM12 16c4 0 7-2 7-7-4 0-7 2-7 7z"/>'), f5: s('<path d="M12 20S4 15 4 9.500A4 4 0 0 1 12 8a4 4 0 0 1 8 1.500C20 15 12 20 12 20z"/>'),
  f6: s('<path d="M3 19c4 0 4-5 8-5s4-6 10-6M17 4l4 4-4 4"/>'), f7: s('<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-5 1-9zM6 21h12"/>')
};
/** Marks of the traditions, drawn rather than typed so every old phone shows the same shape. */
export const MARK: { [k: string]: string } = {
  hindu: '<span class="ic tx mk">ॐ</span>', sikh: '<span class="ic tx mk">ੴ</span>',
  islam: s('<path d="M15.500 4.500a8 8 0 1 0 0 15 6.500 6.500 0 1 1 0-15z"/><path d="M18 8.200l1 2.300 2.500.2-1.900 1.600.6 2.500-2.200-1.300-2.200 1.300.6-2.500-1.900-1.600 2.500-.2z"/>', 'fill="currentColor"'),
  jain: s('<path d="M7 21v-6l-2.500-4a1.200 1.200 0 0 1 2-1.200L8 12V5.500a1.200 1.200 0 0 1 2.400 0V4a1.200 1.200 0 0 1 2.400 0v1a1.200 1.200 0 0 1 2.400 0v1.500a1.200 1.200 0 0 1 2.300 0V16l-1.500 5z"/><circle cx="12.300" cy="15" r="2.300"/>'),
  buddhist: s('<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="2"/><path d="M12 3.500V10M12 14v6.500M3.500 12H10M14 12h6.500M6 6l4.600 4.600M13.400 13.400 18 18M18 6l-4.600 4.600M10.600 13.400 6 18"/>'),
  christian: s('<path d="M12 3v18M6.500 8.500h11"/>', 'fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="square"'),
  other: s('<circle cx="12" cy="12" r="7.500"/><circle cx="12" cy="12" r="2" fill="currentColor"/>')
};
