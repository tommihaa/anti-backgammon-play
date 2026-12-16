// Moottoriprotokolla (Kaanon/Anti-Backgammon §5 kohta 9 › Protokolla ensin, kuitattu 25.11.2026).
// Rivipohjainen viestimuoto shakin UCI:n tapaan: asiakas (lauta, otteluohjelma) kirjoittaa
// komentorivejä ja moottori vastaa riveillä. Tässä moduulissa on kummankin puolen yhteinen osa:
// siirron merkintä ja jäsennys, aseman rivi ja oman moottorin komentokäsittelijä. Moduuli ei
// käytä tiedostoja eikä prosesseja, joten se toimii samana Nodessa ja selaimessa.
//
// Komennot ja vastaukset (vastauksen viimeinen rivi on aina yksi, id-, option- ja info-rivit
// tulevat ennen sitä):
//   abg                      → id name …, id author …, id protocol 1, id rules …, abgok
//   isready                  → readyok
//   newgame                  (ei vastausta) uusi peli alkaa, moottori nollaa pelikohtaisen tilan
//   setoption name N value V (ei vastausta)
//   position xgid X half H   (ei vastausta) asema ja pelatut puolisiirrot (rivi on kaksi)
//   move                     → bestmove <siirto> | bestmove none (nopat ovat XGID:ssä)
//   cube                     → double | draw | roll (vuorossa oleva ennen heittoa)
//                            → take | pass (XGID:n nopat D: vuorossa oleva vastaa tuplaukseen)
//   drawoffer                → accept | decline (vastaaja on se, joka EI ole vuorossa)
//   eval                     → eval win <P(vuorossa oleva voittaa)>
//   quit                     lopettaa
// BGAP 1 (bgbotarena.net/developers/protocol, Kaanon §5 kohta 9 › BGAP-yhteensopivuus): ensimmäinen
// rivi bgap 1 vaihtaa moottorin BGAP-tilaan. Siinä komennot ovat
//   bgap 1                   → id name …, id version …, id maxmatch 15, id variant anti-backgammon,
//                              id rules …, option-rivit, bgapok
//   setoption NIMI ARVO      (plies, threads, drawoffers; myös UCI-muoto name N value V)
//   position XGID=X [half H] päättäjä on aina X, vuorokenttä 1
//   go move                  → move <siirto>
//   go cube                  → double | nodouble | draw (draw vain asetuksella drawoffers true)
//   go take                  → take | pass
//   go draw                  → accept | decline (laajennus: X vastaa, tarjoaja O on vuorossa)
// Tuntematon tai virheellinen komento → error <komento> <selitys>. Siirto kirjoitetaan siirtäjän
// numeroinnissa noppa kerrallaan (24/18 13/11, bar/22, 6/off, lyönti merkitään *:llä).
// Toisto (n) on sallittu jäsennyksessä, esimerkiksi 13/11(2).

import { legalPlays, key, clone, BAR } from './engine.mjs';
import { applyMove, moveText, BAR_PROTOCOL } from './merkinta.mjs';
import { toXGID, fromXGID } from './xgid.mjs';
import { netBot, netCube } from './verkko.mjs';
import { tablePolicy, MAX_LIMIT } from './kuutio.mjs';
import { newStall, turnStart, stuck, botOffers, botAccepts } from './jumi.mjs';
import { VERSION } from './versio.mjs';

export const PROTOCOL = 1;
// Sääntöversio nimeää ANTI-BACKGAMMON.md:n §2:n tilan. Uusi nimi, kun sääntö muuttuu.
export const RULES = 'anti-backgammon-2026-11';
export const VARIANT = 'anti-backgammon';
// Pisin ottelu, jonka kuutiopäätökset tulevat voittotaulukosta: taulukko on mitattu 15 pisteen rajaan
// (Kaanon §2.5, Tommi 16.12.2026).
export const MAXMATCH = MAX_LIMIT;

// BGAP-aseman rivi: päättäjä q on X, joten lauta, pisteet ja kuution omistaja käännetään hänen
// näkökulmaansa ja vuoro on aina X. Puolisiirrot tulevat laajennuksena perään.
export function bgapPositionLine(g, q, half) {
  const f = x => (q === 0 ? x : [x[1], x[0]]);
  const owner = g.cube.owner === -1 ? -1 : g.cube.owner === q ? 0 : 1;
  return `position ${toXGID({ ...g, s: f(g.s), pen: f(g.pen), cube: { ...g.cube, owner }, turn: 0 })} half ${half}`;
}

// Siirron merkintä src/merkinta.mjs:n moveTextillä muurin muodossa bar/. Tyhjä siirto on none.
export const formatMove = (base, p, moves) => (moves.length ? moveText(base, p, moves, BAR_PROTOCOL) : 'none');

// Jäsentää siirron ja palauttaa laillisen siirron ({ s, moves, hits }) tai null. plays on valmiiksi
// laskettu legalPlays-lista, jos kutsujalla on se.
export function parseMove(text, s, p, d1, d2, plays = legalPlays(s, p, d1, d2)) {
  const t = String(text).trim().toLowerCase();
  if (t === 'none' || t === '') return plays.length === 1 && !plays[0].moves.length ? plays[0] : null;
  const steps = [];
  for (const part of t.split(/\s+/)) {
    const m = part.match(/^(bar|\d+)((?:\/(?:off|\d+)\*?)+)(?:\((\d)\))?$/);
    if (!m) return null;
    const pts = [m[1] === 'bar' ? BAR : Number(m[1]), ...m[2].split('/').slice(1).map(x => (x.startsWith('off') ? 0 : parseInt(x, 10)))];
    for (let r = 0; r < Number(m[3] ?? 1); r++) for (let i = 1; i < pts.length; i++) steps.push([pts[i - 1], pts[i]]);
  }
  const tmp = clone(s);
  for (const [f, to] of steps) {
    if (f < 1 || f > BAR || to < 0 || to > 24 || !tmp[p][f]) return null;
    applyMove(tmp, p, f, to);
  }
  const k = key(tmp);
  return plays.find(pl => key(pl.s) === k) ?? null;
}

// Aseman rivi. g: { s, cube, turn, dice, offered, pen, crawford, limit } kuten src/xgid.mjs.
export const positionLine = (g, half) => `position xgid ${toXGID(g)} half ${half}`;

// Komentorivin jäsennys asiakkaalle ja moottorille: [komento, loput sanat].
export const splitLine = line => {
  const w = String(line).trim().split(/\s+/);
  return [w[0] ?? '', w.slice(1)];
};

// Rivi päättää vastauksen, jos se ei ole id-, option- tai info-rivi.
export const isFinal = line => !/^(id|option|info)\b/.test(line);
// Komennot, joihin tulee vastaus. Silta ja asiakas laskevat niistä odotettavat vastaukset.
export const ANSWERED = new Set(['abg', 'bgap', 'isready', 'move', 'cube', 'drawoffer', 'eval', 'go']);

// Oman moottorin komentokäsittelijä. net on src/verkko.mjs:n verkko. Palauttaa funktion, joka
// ottaa komentorivin ja palauttaa vastausrivit. Siirron tasapelit ratkaistaan ensimmäisellä
// parhaalla, joten moottori on deterministinen.
export function createEngine(net, { ply = 0, name = 'Anti-Backgammon', author = 'tommihaa' } = {}) {
  const opts = { ply, drawoffers: false };
  const bots = {};
  const policy = netCube(net);
  let pos = null, half = 0, stall = newStall(), lastHalf = -1, bgap = false;
  const first = () => 0;
  // Voittotaulukko on mitattu rajalle 15 (id maxmatch 15). Pidempi ottelu pelataan rahapelin kuutiolla
  // eikä kaadu, koska tuomari voi ajoittaa päätökset pidemmällä ottelulla (auditointi 15.12.2026, kysymys 7).
  const cubeOf = g => (g.limit && g.limit <= MAXMATCH
    ? tablePolicy(policy, { away: g.pen.map(x => g.limit - x), crawford: g.crawford }) : policy);
  const setPly = x => { if (Number.isInteger(x) && x >= 0 && x <= 3) opts.ply = x; };
  const bestMove = () => {
    bots[opts.ply] ??= netBot(net, opts.ply);
    const p = pos.turn;
    return formatMove(pos.s, p, bots[opts.ply](pos.s, p, pos.dice[0], pos.dice[1], first).moves);
  };
  // Vuorossa olevan päätös ennen heittoa: double, draw tai roll.
  const cubeDecision = allowDraw => {
    const p = pos.turn, c = cubeOf(pos);
    // Jumin tunnistus näkee vain ne vuorot, joilla moottorilta kysytään (Kaanon §5 kohta 9).
    if (half < lastHalf) stall = newStall();
    // Tunnistus on moottorin omasta näkökulmasta: vuorossa oleva on sen pelaaja 0, joten arviosarjaan
    // kirjataan vuorossa olevan arvio (src/jumi.mjs turnStart). Sama kysely uudelleen samalla
    // puolisiirrolla ei kirjaa vuoroa toista kertaa, joten päätös lasketaan silloin suoraan.
    const own = (s, q) => policy.winProb(s, q === 0 ? p : 1 - p);
    if (half !== lastHalf) turnStart(stall, half, pos.s, 0, own);
    lastHalf = half;
    if (c.double(pos.s, p, pos.cube)) return 'double';
    if (allowDraw && botOffers(own(pos.s, 0), half, stuck(stall))) return 'draw';
    return 'roll';
  };
  const takes = () => cubeOf(pos).take(pos.s, pos.turn, pos.cube);
  // Tarjoukseen vastaaja; tarjoaja on 1 − vastaaja ja vuorossa.
  const accepts = offerer => botAccepts(policy.winProb(pos.s, offerer), half);
  const setPosition = (xgid, hArg) => {
    const g = xgid ? fromXGID(xgid, { katto: 15 }) : null;
    if (!g) { pos = null; return ['error position missing or invalid XGID']; }
    g.offered = /:D:/.test(xgid);
    // Rahapelissä XGID:n CJ on BGAP:ssa Jacoby- ja beaver-tieto eikä Crawford.
    if (bgap && !g.limit) g.crawford = false;
    pos = g; half = Number(hArg) || 0;
    return [];
  };
  const bgapLine = (cmd, args) => {
    switch (cmd) {
      case 'setoption': {
        const [k, v] = args[0] === 'name' ? [args[1], args[args.indexOf('value') + 1]] : args;
        if (k === 'plies' || k === 'ply') setPly(Number(v));
        if (k === 'drawoffers') opts.drawoffers = v === 'true';
        return [];
      }
      case 'position': {
        const hi = args.indexOf('half');
        return setPosition(args.find(a => /^XGID=/i.test(a)), hi < 0 ? 0 : args[hi + 1]);
      }
      case 'go': {
        if (!pos) return ['error go no position'];
        switch (args[0]) {
          case 'move': return pos.dice ? [`move ${bestMove()}`] : ['error go position has no dice'];
          case 'cube': { const a = cubeDecision(opts.drawoffers); return [a === 'roll' ? 'nodouble' : a]; }
          case 'take': return [takes() ? 'take' : 'pass'];
          case 'draw': return [accepts(1) ? 'accept' : 'decline'];
          default: return [`error go unknown request ${args[0] ?? ''}`.trim()];
        }
      }
      default: return null;
    }
  };
  return line => {
    const [cmd, args] = splitLine(line);
    if (bgap) { const out = bgapLine(cmd, args); if (out) return out; }
    switch (cmd) {
      case '': return [];
      case 'abg':
        bgap = false;
        return [`id name ${name}`, `id author ${author}`, `id protocol ${PROTOCOL}`, `id rules ${RULES}`,
          'option name ply type spin default 0 min 0 max 3', 'abgok'];
      case 'bgap':
        if (args[0] !== '1') return [`error bgap version ${args[0] ?? ''} not supported`.trim()];
        bgap = true; opts.drawoffers = false;
        return [`id name ${name}`, `id version ${VERSION}`, `id maxmatch ${MAXMATCH}`, `id variant ${VARIANT}`, `id rules ${RULES}`,
          `option name plies type combo default ${opts.ply} var 0 var 1 var 2 var 3`, 'option name plies label Search depth',
          'option name threads type spin default 1 min 1 max 64',
          'option name drawoffers type check default false', 'option name drawoffers label Draw offers (Anti-Backgammon rule 2.8)',
          'bgapok'];
      case 'isready': return ['readyok'];
      case 'newgame': stall = newStall(); lastHalf = -1; return [];
      case 'setoption': {
        const n = args.indexOf('name'), v = args.indexOf('value');
        if (args[n + 1] === 'ply' && v > 0) setPly(Number(args[v + 1]));
        return [];
      }
      case 'position': {
        const xi = args.indexOf('xgid'), hi = args.indexOf('half');
        return setPosition(xi < 0 ? null : args[xi + 1], hi < 0 ? 0 : args[hi + 1]);
      }
      case 'move':
        if (!pos?.dice) return ['error move position has no dice'];
        return [`bestmove ${bestMove()}`];
      case 'cube':
        if (!pos) return ['error cube no position'];
        if (pos.offered) return [takes() ? 'take' : 'pass'];
        return [cubeDecision(true)];
      case 'drawoffer':
        if (!pos) return ['error drawoffer no position'];
        return [accepts(pos.turn) ? 'accept' : 'decline'];
      case 'eval':
        if (!pos) return ['error eval no position'];
        return [`eval win ${policy.winProb(pos.s, pos.turn).toFixed(4)}`];
      default: return [`error ${cmd} unknown command`];
    }
  };
}
