// Pelin äänet DG Androidista (app/.../ui/WoodSounds.kt, tiedostot app/src/main/res/raw/), jotta lauta
// ja DG kuulostavat samalta (docs/ULKOASU.md, Tommin periaate 8.12.2026). Nopat ja nappula ovat
// 12.12.2026 alkaen oikeita äänityksiä ja seuraavat lautaa kuten DG:ssä 10.12.2026 alkaen
// (Freesoundin CC0-äänityksiä). Kuutio, ohi-napautus ja gongi on syntetisoitu DG:n skriptillä
// tyokalut/puuaanet.py, joten lisenssiä ei ole. Tuulikello ja koulukello ovat public domain
// -äänityksiä Wikimedia Commonsista. Lähteet: docs/ULKOASU.md › Äänitysten lähteet.
//
// Kytkin on oletuksena pois. Kunkin äänen voi jättää pois erikseen, kuten DG Androidissa.
// Peruminen on hiljainen. Ääni soi alle täyden voimakkuuden, koska se on taustaa.

// Asetusten rivit. gong on seuraavan pelin ääni, jonka lajin valitsee MATCH_SOUNDS (avain säilyi,
// jotta tallennettu pois jätettyjen lista pätee).
export const SOUNDS = {
  dice: 'aanet/dice_backgammon_a.ogg',
  checker: 'aanet/checker_wood.ogg',
  cube: 'aanet/wood_cube.wav',
  miss: 'aanet/wood_miss.wav',
  gong: 'aanet/match_gong.ogg',
};

// Noppien ja nappulan ääni laudan mukaan, sama kartta kuin DG:n boardSoundRes (Tommin valinnat
// 10.12.2026). Lauta ilman omaa ääntä saa Maplen äänet.
const BOARD_DICE = {
  mcVariant: 'aanet/dice_soft_tray.ogg',
  deco: 'aanet/dice_felt_pour.ogg',
  oakLeather: 'aanet/dice_leather_cup.ogg',
  walnut: 'aanet/dice_backgammon_b.ogg',
  olive: 'aanet/dice_backgammon_b.ogg',
};
const BOARD_CHECKER = {
  mcVariant: 'aanet/checker_felt_soft.ogg',
  deco: 'aanet/checker_felt.ogg',
  oakLeather: 'aanet/checker_leather.ogg',
};

// Seuraavan pelin ääni (DG:n MatchSound 10.12.2026). random ei ole ääni vaan tapa valita.
export const MATCH_SOUNDS = ['gong', 'windChime', 'schoolBell', 'random'];
const MATCH_FILES = {
  gong: 'aanet/match_gong.ogg',
  windChime: 'aanet/match_wind_chime.ogg',
  schoolBell: 'aanet/match_school_bell.ogg',
};

// Soitettava seuraavan pelin ääni. Satunnainen on ottelun oma kuten DG:ssä: ottelun tunnisteesta
// laskettu, joten saman ottelun pelit soivat samalla äänellä. Ilman tunnistetta (Kuuntele) arvotaan,
// ei samaa kuin last. Puhdas funktio testejä varten.
export function pickMatchSound(chosen, last = null, matchId = null, random = Math.random) {
  if (chosen !== 'random') return MATCH_FILES[chosen] ? chosen : 'gong';
  const sounds = Object.keys(MATCH_FILES);
  if (matchId === null || matchId === undefined) {
    const pool = sounds.filter(s => s !== last);
    return pool[Math.floor(random() * pool.length)];
  }
  // FNV-1a, sekoitettu eri tunnisteella kuin mikään muu, jotta ääni ei seuraa muita valintoja.
  let h = 0x811c9dc5;
  for (const c of `match-sound:${matchId}`) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
  h = (h ^ (h >>> 15)) >>> 0;
  return sounds[h % sounds.length];
}

// Äänen tiedosto. board on laudan tyyli (src/ulkoasu.mjs STYLES), match valittu seuraavan pelin
// ääni ilman satunnaista.
export function soundFile(name, board, match = 'gong') {
  if (name === 'dice') return BOARD_DICE[board] ?? SOUNDS.dice;
  if (name === 'checker') return BOARD_CHECKER[board] ?? SOUNDS.checker;
  if (name === 'gong') return MATCH_FILES[match] ?? SOUNDS.gong;
  return SOUNDS[name];
}

const VOLUME = 0.7;

const cache = {};
export function playFile(file) {
  try {
    const base = cache[file] ??= new Audio(file);
    // Kopio, jotta peräkkäiset kolahdukset voivat soida päällekkäin.
    const a = base.cloneNode();
    a.volume = VOLUME;
    a.play().catch(() => { /* selain esti äänen ennen ensimmäistä painallusta */ });
  } catch { /* ei ääntä tässä selaimessa */ }
}
