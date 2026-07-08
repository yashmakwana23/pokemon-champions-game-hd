// Sprite resolution. The GDD dex records each species' National Dex number;
// PokeAPI's sprite repo is keyed by the same numbers, so real art loads when
// online. monToken keeps the type-orb + glyph as offline fallback.
//
// HD BUILD: the headline look is the HOME 3D model render (homeUrl) — the same
// smooth, studio-lit 3D models the modern console games use. Official artwork
// (artworkUrl) is the high-fidelity fallback; the little pixel sprite is only a
// last resort. All served from jsDelivr's mirror of the PokeAPI repo, a real
// CDN with no GitHub-raw rate limits.
import { SPECIES } from './species.js';
import { MEGAS } from './megas.js';

const CDN = 'https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/';

// PokeAPI form ids for Mega artwork. Champions-new Megas (Dragonite, Greninja,
// Excadrill) have no official art — they fall back to the base species with
// the magenta mega ring from CSS.
const MEGA_IDS = {
  'Mega Venusaur': 10033, 'Mega Charizard X': 10034, 'Mega Charizard Y': 10035,
  'Mega Blastoise': 10036, 'Mega Alakazam': 10037, 'Mega Gengar': 10038,
  'Mega Kangaskhan': 10039, 'Mega Gyarados': 10041, 'Mega Aerodactyl': 10042,
  'Mega Scizor': 10046, 'Mega Heracross': 10047, 'Mega Houndoom': 10048,
  'Mega Tyranitar': 10049, 'Mega Blaziken': 10050, 'Mega Gardevoir': 10051,
  'Mega Mawile': 10052, 'Mega Manectric': 10055, 'Mega Absol': 10057,
  'Mega Garchomp': 10058, 'Mega Lucario': 10059, 'Mega Swampert': 10064,
  'Mega Metagross': 10076,
};

// Regional-form artwork ids (the dex number points at the base form).
const FORM_IDS = { 'Alolan Ninetales': 10104 };

// Resolve a species (+ optional form) to the PokeAPI numeric id that keys every
// sprite style. Shared by spriteUrl / homeUrl / artworkUrl so they stay in sync.
export function formId(speciesName, form = null) {
  if (form && MEGA_IDS[form]) return MEGA_IDS[form];
  if (form && MEGAS[form]) return SPECIES[MEGAS[form].base]?.dex ?? null; // Champions-new mega → base art
  if (FORM_IDS[speciesName]) return FORM_IDS[speciesName];
  return SPECIES[speciesName]?.dex ?? null;
}

// Small in-game pixel sprite (96px). HD build only uses this as a last resort.
export function spriteUrl(speciesName, { form = null } = {}) {
  const id = formId(speciesName, form);
  return id ? `${CDN}${id}.png` : null;
}

// Pokémon HOME 3D model render — the HD build's primary art. Smooth, studio-lit
// 3/4 model, ~512px transparent PNG. Front-facing only (no back view); the
// battle scene flips the player's mon horizontally so it faces the opponent.
export function homeUrl(speciesName, { form = null } = {}) {
  const id = formId(speciesName, form);
  return id ? `${CDN}other/home/${id}.png` : null;
}

// Ken Sugimori official illustration — high-res fallback when a HOME render is
// somehow missing. Covers the base dex fully.
export function artworkUrl(speciesName, { form = null } = {}) {
  const id = formId(speciesName, form);
  return id ? `${CDN}other/official-artwork/${id}.png` : null;
}

// Gen-5 (Black/White) animated sprites — the mon visibly breathes/idles with no
// animation code of our own. Only National Dex ≤ 649 has these frames, and
// Mega/regional forms don't, so those callers fall back to the static art via
// the monToken source chain. `back` gives the over-the-shoulder view for the
// player's own Pokémon.
const ANIM = `${CDN}versions/generation-v/black-white/animated/`;
export function animatedUrl(speciesName, { form = null, back = false } = {}) {
  if (form) return null; // no animated frames for Megas / regional forms
  const dex = SPECIES[speciesName]?.dex;
  if (!dex || dex > 649) return null;
  return `${ANIM}${back ? 'back/' : ''}${dex}.gif`;
}

// Pokémon Showdown animated-sprite CDN — a proper CDN (no GitHub-raw rate
// limits), covers every gen incl. Megas, and serves back sprites. Keyed by a
// lowercase alphanumeric "showdown id" rather than dex number.
const SHOWDOWN = 'https://play.pokemonshowdown.com/sprites/';
export function showdownId(name) {
  return String(name).toLowerCase()
    .replace(/[.'’:]/g, '')
    .replace(/\s+/g, '')
    .replace(/♀/g, 'f').replace(/♂/g, 'm');
}
// style: 'ani' (Gen-5 BW animated) or 'xyani' (X/Y animated, wider coverage).
export function showdownUrl(name, { back = false, style = 'ani' } = {}) {
  const dir = back ? `${style}-back` : style;
  return `${SHOWDOWN}${dir}/${showdownId(name)}.gif`;
}

// Scenic battle backgrounds (real pixel-art scenes, same CDN). e.g. 'meadow',
// 'beach', 'forest', 'city', 'desert', 'earthycave', 'icecave', 'mountain'.
// Only full-scene backgrounds. (The gen3/gen4 bgs are structured DS battle
// backdrops with baked-in bases + side bars, so they look broken stretched.)
export const BATTLE_SCENES = [
  'meadow', 'forest', 'beach', 'beachshore', 'deepsea', 'city',
  'desert', 'mountain', 'earthycave', 'icecave', 'dampcave',
];
export function showdownBg(scene = 'meadow') {
  return `${SHOWDOWN.replace('sprites/', '')}fx/bg-${scene}.png`;
}
