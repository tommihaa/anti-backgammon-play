// Siirron merkintä ja osasiirron soveltaminen yhdessä paikassa (kompositioauditointi H3, 15.12.2026).
// Ennen tätä laudalla ja analyysissa oli notation, protokollassa formatMove ja työkaluissa omat
// kopiot. Protokollan kopio oli jo eriytynyt, koska se kirjoitti muurin eri tavalla. Moduuli tuo
// vain sääntömoottorin, jotta rollout, protokolla ja tuonti eivät riipu analyysista.
//
// Muurin kirjoitustapa on parametri (Tommin päätös 15.12.2026, kysymys 3): lauta ja
// analyysitiedostot kirjoittavat 25/, protokolla bar/. Analyysitiedostoihin on jo tallennettu muoto
// 25/, joten laudan oletus pysyy.

import { clone, OFF, BAR } from './engine.mjs';

export const BAR_BOARD = 25, BAR_PROTOCOL = 'bar';

// Yhden osasiirron soveltaminen paikallaan ilman laillisuustarkistusta, palauttaa lyönnin.
// Kohde 0 tai pienempi on ulos pelattu.
export function applyMove(s, p, from, to) {
  const me = s[p], opp = s[1 - p];
  me[from]--;
  if (to <= 0) { me[OFF]++; return false; }
  me[to]++;
  if (opp[25 - to] === 1) { opp[25 - to]--; opp[BAR]++; return true; }
  return false;
}

// Siirron teksti siirtäjän p numeroinnissa asemasta base: osasiirrot suurimmasta lähtöpisteestä
// alkaen kuten backgammonin notaatiossa (Tommin pyyntö 1.11.2026), ulos pelattu on off ja lyönti
// merkitään *:llä. Lyönnit lasketaan base-aseman kopiosta. Tyhjästä siirrosta tulee tyhjä teksti.
export function moveText(base, p, moves, bar = BAR_BOARD) {
  const tmp = clone(base);
  return moves.map(([f, t]) => ({ f, t, hit: applyMove(tmp, p, f, t) }))
    .sort((a, b) => b.f - a.f || b.t - a.t)
    .map(({ f, t, hit }) => `${f === BAR ? bar : f}/${t <= 0 ? 'off' : t}${hit ? '*' : ''}`)
    .join(' ');
}

// Laudan siirtolistan ja tallennettujen päätösten muoto on heitto etuliitteenä: "31: 8/5 6/5".
// diceText kirjoittaa sen ja moveOf lukee siirron takaisin. Tallennetuissa peleissä teksti on jo
// tässä muodossa, joten lukija tarvitaan. Teksti ilman etuliitettä palautuu sellaisenaan.
export const diceText = (dice, text) => `${dice[0]}${dice[1]}: ${text}`;
export const moveOf = text => text.replace(/^\d\d: /, '');
