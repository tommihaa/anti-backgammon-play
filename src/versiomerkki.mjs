// Version päivitysmerkki DG Androidista (Tommin tilaus 12.12.2026; DG:ssä `VersionBadge.kt`
// 10.12.2026). Lauta päivittyy hiljaa sivun latauksessa, joten otsikon versio saa Cube reminderin
// purppuran kehyksen kun versio on vaihtunut edellisen käynnin jälkeen. Kehys jää kunnes version
// linkki on avattu, koska linkki avaa muutoslokin, jonka ylin lohko on uusi versio.
//
// Ensikäynti ei näytä merkkiä: uudelle pelaajalle kaikki on uutta. Palaava pelaaja tunnistetaan
// laudan muista tallennuksista (ab-alkuiset avaimet), jotta merkki näkyy jo siinä päivityksessä joka
// sen tuo, vaikka vanha versio ei tallentanut nähtyä versiota. Sama ratkaisu kuin DG:n
// asennusaikojen vertailu.

export const SEEN_KEY = 'ab-versio-luettu';

// Onko SemVer-versio a uudempi kuin b.
export function newer(a, b) {
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
}

// seen on viimeksi kuitattu versio tai null, returning kertoo onko laudalla muita tallennuksia.
// Palauttaa näytetäänkö merkki ja mikä arvo tallennetaan heti (null: ei mitään).
export function badgeState(seen, returning, current) {
  if (typeof seen === 'string') return { unseen: newer(current, seen), save: null };
  return returning ? { unseen: true, save: null } : { unseen: false, save: current };
}
