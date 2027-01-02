// The character of each deity, and the sounds that follow from it: docs/research/sounds.md. Heavy and still for Shiva, light and clear for Krishna, a drum for Durga, a veena for Saraswati.
// The voice that says the mantra is chosen by the same lists in scripts/voice/mantras.py.
import { Entity } from './data';
export type Mood = 'heavy' | 'light' | 'fierce' | 'soft' | 'calm' | 'still' | 'plain' | 'church';
const has = (s: string, i: string) => (' ' + s + ' ').indexOf(' ' + i + ' ') >= 0;
const HEAVY = 'shiva mahakal kala-bhairava batuk-bhairav virabhadra narasimha hanuman nataraja parashurama varaha shani rahu ketu mangal khandoba jyotiba muneeswaran karuppasamy ayyanar gorakhnath golu-devta vajrapani ghantakarna nakoda-bhairav manibhadra yama agni indra padmasambhava', LIGHT = 'krishna bal-gopal banke-bihari radha-krishna shrinathji dwarkadhish guruvayurappan khatu-shyam jagannath kartikeya chaitanya chandra budha shukra vitthal tukaram vamana balarama manjushri maitreya jhulelal';
const FIERCE = 'durga kali chamunda bhadrakali chamundeshwari tara chhinnamasta tripura-bhairavi dhumavati bagalamukhi pratyangira varahi kalaratri katyayani chandraghanta mahagauri kamakhya jwala-devi hinglaj karni-mata tulja-bhavani kanaka-durga angalamman mariamman danteshwari khodiyar meldi vana-durga', SOFT = 'lakshmi saraswati sita radha parvati gayatri annapurna ganga yamuna narmada kaveri rukmini subhadra andal tulsi-devi shailaputri brahmacharini skandamata siddhidatri meenakshi kamakshi green-tara white-tara prajnaparamita mother-mary holy-rosary velankanni sarada-devi';
export function mood(e: Entity): Mood {
  const i = e.i, g = e.g; if (e.T === 'islam' || e.T === 'sikh') return 'plain'; if (e.T === 'christian') return 'church';
  if (has(HEAVY, i) || g === 'jyotirlinga') return 'heavy'; if (has(LIGHT, i)) return 'light'; if (has(FIERCE, i) || (g === 'mahavidya' && !has(SOFT, i))) return 'fierce'; if (has(SOFT, i) || g === 'ashtalakshmi' || g === 'river') return 'soft';
  if (e.T === 'hindu' && (g === 'shakti' || g === 'navadurga' || /(devi|mata|lakshmi|shwari|sundari|amman|amba|maihar|shakti|kali|gauri|mai)$/.test(i) || (e.m[0] && /यै नमः/.test(e.m[0][0])))) return 'soft';
  return e.T === 'jain' || e.T === 'buddhist' || e.T === 'other' ? 'still' : 'calm';
}
/** What plays behind the japa when the person leaves the choice to the app. */
export function ambOf(e: Entity): string {
  const i = e.i, m = mood(e); if (e.T === 'islam') return 'night'; if (e.T === 'sikh') return 'harmonium'; if (e.T === 'christian') return 'church'; if (e.T === 'buddhist' || e.T === 'jain') return 'bowl'; if (e.T === 'other') return 'forest';
  if (e.g === 'river' || has('ganga yamuna narmada kaveri varuna jhulelal kedarnath', i)) return 'river'; if (has('agni jwala-devi surya gayatri', i)) return 'fire'; if (has('hanuman rama sita sita-ram lakshmana dakshinamurti valmiki vana-durga ayyappa', i)) return 'forest'; if (has('kirtan chaitanya tukaram dnyaneshwar vitthal khatu-shyam jagannath shirdi-sai-baba jalaram swaminarayan', i)) return 'harmonium';
  return m === 'heavy' ? 'damaru' : m === 'light' ? 'flute' : m === 'fierce' ? 'drum' : m === 'soft' ? 'veena' : has('vishnu venkateswara padmanabha ranganatha lakshmi-narayan satyanarayan badrinath sudarshana garuda shesha matsya kurma dhanvantari', i) ? 'conch' : 'tanpura';
}
/** All there are. Islam is offered no instruments and no bells, only water, rain and the night. */
export const AMBS = (T: string): string[] => T === 'islam' ? ['night', 'rain', 'river', 'forest'] : T === 'christian' ? ['church', 'bowl', 'river', 'rain', 'forest', 'night'] : T === 'hindu' ? ['tanpura', 'flute', 'veena', 'damaru', 'drum', 'conch', 'harmonium', 'bowl', 'fire', 'river', 'rain', 'forest'] : ['tanpura', 'bowl', 'harmonium', 'flute', 'river', 'rain', 'forest', 'night'];
