// Geometry + surface for each bead material (see docs/research/malas.md for the physical descriptions).
const S = { sphere: 0, rudraksha: 1, seed: 2, disc: 3, knot: 4, tear: 5, turned: 6, facet: 7 };
const F = { stone: 0, wood: 1, glass: 2, pearl: 3, rud: 4, metal: 5, root: 6, wool: 7, lava: 8, spots: 9 };
const m = (shape, surf, a, b, c, gloss, thread, o = {}) => ({ shape: S[shape], surf: F[surf], a, b, c, gloss, thread, vein: 0, alpha: 1, grain: 22, ...o });
export default {
  rudraksha:       m('rudraksha', 'rud',   '#9a5230', '#4a1e0e', '#b9774a', .22, '#a3180f'),
  tulsi:           m('turned',    'wood',  '#d9b27c', '#a87440', '#7d4f26', .10, '#d8b36a'),
  chandan:         m('sphere',    'wood',  '#dcae72', '#b98246', '#8f5a2a', .22, '#c98f2e'),
  'rakta-chandan': m('sphere',    'wood',  '#a03a22', '#6b1d12', '#3f0f0a', .35, '#7c1410'),
  sphatik:         m('sphere',    'glass', '#dde8ef', '#aebfca', '#ffffff', 1.0, '#e9e4d8', { alpha: .62 }),
  kamalgatta:      m('seed',      'root',  '#43382f', '#211a16', '#5b4c40', .16, '#b01c22'),
  haldi:           m('sphere',    'root',  '#e8a41c', '#b86f0c', '#f0c04a', .06, '#e0b020'),
  moti:            m('sphere',    'pearl', '#fbf3e6', '#efe2d2', '#ffffff', .75, '#f1e8d6'),
  moonga:          m('sphere',    'stone', '#e2492f', '#c4301f', '#f07a5c', .85, '#b81c1c', { vein: .1 }),
  vaijayanti:      m('tear',      'stone', '#d9d6cc', '#a9a69d', '#77736b', .80, '#c9a13a', { vein: .3 }),
  lava:            m('sphere',    'lava',  '#4a4644', '#262322', '#000000', .10, '#2a2a2a'),
  'rose-quartz':   m('sphere',    'glass', '#f3b9bd', '#e79aa3', '#fff0f0', .95, '#d98c94', { alpha: .85 }),
  'tiger-eye':     m('sphere',    'wood',  '#d8922e', '#5c300e', '#f6cf72', .90, '#7a4a18', { grain: 9 }),
  amethyst:        m('sphere',    'glass', '#a273d1', '#7a45b4', '#e2c9ff', .95, '#5a3a86', { alpha: .85 }),
  turquoise:       m('sphere',    'stone', '#3fb7ae', '#2a968f', '#3a2c20', .60, '#7c1f1a', { vein: .65 }),
  bodhi:           m('sphere',    'spots', '#ead7ac', '#d6ba84', '#7a5226', .45, '#8a1c16'),
  rosewood:        m('sphere',    'wood',  '#7a3f28', '#41190f', '#260d08', .45, '#5c1512'),
  'lotus-seed':    m('seed',      'spots', '#e9dcc0', '#d3c09a', '#5a3a20', .40, '#7d2018'),
  agate:           m('sphere',    'stone', '#a8431c', '#5e1c0c', '#f0c8a0', .92, '#2c2c2c', { vein: .3 }),
  'olive-wood':    m('sphere',    'wood',  '#d0a262', '#9c6a34', '#5b3617', .35, '#8a5a2a', { grain: 11 }),
  'glass-green':   m('sphere',    'glass', '#3fae6d', '#1f8450', '#c8ffdc', 1.0, '#1f6b43', { alpha: .8 }),
  'ivory-white':   m('sphere',    'stone', '#f5eedd', '#e9dec5', '#dccfae', .60, '#efe6cf'),
  navaratna:       m('sphere',    'glass', '#d02a3c', '#a51527', '#ffffff', 1.0, '#c9a13a'),
  silver:          m('sphere',    'metal', '#eef0f2', '#c9cdd2', '#ffffff', .9,  '#b8bcc2'),
  'gold':          m('disc',      'metal', '#f2c35a', '#c98a1e', '#fff0c0', .9,  '#c9a13a'),                       // not a mala: the caps beside the head bead
  'knotted-wool':  m('knot',      'wool',  '#2b2a2e', '#121114', '#3a383e', .0,  '#1a191c'),
};
