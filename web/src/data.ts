// Filled in by scripts/build.mjs from data/*.json (see data/SCHEMA.md).
import { Phase } from './engine';
import { Named, setNames } from './i18n';
/** text, how to read it, beads in a round, its language, the parts of an ordered prayer, its kind (1 name, 2 japa, 3 mool, 4 gayatri, 5 verse), 1 = by custom received from a Guru */
export type Mantra = [string, string, number, string?, (Phase[] | 0)?, number?, number?];
export interface Entity extends Named { i: string; T: string; a: string; k: number; g: string; c: string; b: string[]; A?: 1; m: Mantra[]; art?: number[]; p?: string; q?: string; x?: [string, number[], string][]; Y?: string; mean?: string }
export interface Trad extends Named { i: string; y: string; c: string; w: { [l: string]: string }; b: string; n: number; ns: number[]; A?: 1; rev: number }
export interface Bead extends Named { i: string; th: string }
/** A tradition within a faith (T): whom it puts first (m), who else belongs to it (o), and its days: w weekday, t lunar days 0..29 at sunrise, f name of a festival in days.ts. */
export interface PathDay extends Named { d: string[]; w?: number; t?: number[]; f?: string }
export interface Path extends Named { i: string; T: string; p: string; m: string[]; o: string[]; d: PathDay[] }
/** The main temple of a deity: its name and where it stands (data/temples.json). */
export interface Shrine extends Named { p: Named; la: number; lo: number }
/** A photo of a holy place that may stand behind the words of a whole faith (data/places.json). */
export interface Place0 extends Named { i: string; T: string; y: number; x?: number; f?: string[]; o?: string }
declare const __DATA__: { E: Entity[]; T: Trad[]; B: Bead[]; H?: Path[]; W?: any; G?: { [id: string]: Shrine[] }; L?: Place0[]; S?: { [t: string]: string } };
const X = __DATA__; if (X.W) setNames(X.W);
export const ENT = X.E, TRAD = X.T, BEADS = X.B, PATHS = X.H || [], SHRINES = X.G || {}, PLACES = X.L || [], SPEECH = X.S || {};
const ix: { [id: string]: Entity } = {}, tx: { [id: string]: Trad } = {}, bx: { [id: string]: Bead } = {};
ENT.forEach(e => { ix[e.i] = e; }); TRAD.forEach(e => { tx[e.i] = e; }); BEADS.forEach(e => { bx[e.i] = e; });
const NONE: Entity = { i: '', T: 'other', s: 'माला', e: 'Mala', u: 'تسبیح', a: '', k: 9, g: '', c: '#37423a', b: ['chandan'], m: [['', '', 108]] };
export const ent = (id: string): Entity => ix[id] || NONE;
export const trad = (id: string): Trad => tx[id] || tx.other;
export const bead = (id: string): Bead => bx[id] || BEADS[0];
