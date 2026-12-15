// Laitteen tallennus (localStorage) yhden fasadin kautta (kompositioauditointi H7, 15.12.2026).
// Ennen tätä fasadi oli src/ui.mjs:ssä, ja kieli.mjs ohitti sen omilla localStorage-kutsuillaan.
// Tallennus voi puuttua tai olla estetty (yksityinen ikkuna, kiintiö), joten virheet niellään:
// luku palauttaa oletuksen ja kirjoitus jää tekemättä.
//
// get ja set tallentavat JSON-muodossa. text ja setText tallentavat raa'an merkkijonon. Kieli
// (ab-kieli) on raakana, koska index.html:n inline-skripti lukee sen ennen moduuleja.

export const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ei tallennusta */ } },
  text(k, d = null) { try { return localStorage.getItem(k) ?? d; } catch { return d; } },
  setText(k, v) { try { localStorage.setItem(k, v); } catch { /* ei tallennusta */ } },
  keys() { try { return Object.keys(localStorage); } catch { return []; } },
};
