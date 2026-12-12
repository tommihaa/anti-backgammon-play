// Verkon nopea arvio: piilokerros WebAssemblyllä (SIMD f64x2), painot syöte kerrallaan. Syvän verkon ensimmäinen
// kerros käyttää samaa ydintä (wasmLayer).
// (Kaanon/Anti-Backgammon/mittaukset/13-laitteiden-nopeus.md › Verkon arvio WebAssemblyllä).
//
// Tulos on bitilleen sama kuin verkko.mjs:n forward: jokaisen piilosolun summa kertyy samassa
// järjestyksessä (bias ja sitten nollasta eroavat syötteet nousevassa järjestyksessä), ja
// WebAssembly pyöristää kertolaskun ja yhteenlaskun erikseen kuten JavaScript. Sigmoidi ja
// tulossolu lasketaan JavaScriptillä, koska WebAssemblyssä ei ole exp-funktiota.
//
// Painot kopioidaan transponoituina arvion luonnissa. Arvio ei siis näe myöhempiä muutoksia
// net.w1:een, joten koulutettava verkko ei saa nopeaa arviota (verkko.mjs fromJSON, train).
// Jos ympäristössä ei ole WebAssemblyn SIMD:tä, käytetään samaa järjestystä JavaScriptillä.
// Binääri kootaan tässä tiedostossa, joten kääntäjää ei tarvita.

const uleb = n => { const b = []; do { let x = n & 0x7f; n >>>= 7; if (n) x |= 0x80; b.push(x); } while (n); return b; };
const sleb = n => { const b = []; for (;;) { const x = n & 0x7f; n >>= 7; if ((n === 0 && !(x & 0x40)) || (n === -1 && (x & 0x40))) { b.push(x); return b; } b.push(x | 0x80); } };
const vec = items => [...uleb(items.length), ...items.flat()];
const section = (id, body) => [id, ...uleb(body.length), ...body];
const str = s => vec([...s].map(c => [c.charCodeAt(0)]));

const I32 = 0x7f, F64 = 0x7c, V128 = 0x7b;
const get = i => [0x20, ...uleb(i)], set = i => [0x21, ...uleb(i)];
const i32c = n => [0x41, ...sleb(n)];
const add = [0x6a], geU = [0x4f], shl = [0x74];
const block = [0x02, 0x40], loop = [0x03, 0x40], iff = [0x04, 0x40], end = [0x0b];
const br = d => [0x0c, ...uleb(d)], brIf = d => [0x0d, ...uleb(d)];
const simd = op => [0xfd, ...uleb(op)];
const v128load = [...simd(0x00), 0, 0], v128store = [...simd(0x0b), 0, 0];

// h(n, rowBytes, W, B, X, Z): Z = B; jokaiselle nollasta eroavalle X[i]: Z += W[i] * X[i].
// Parametrit 0–5, paikalliset: i 6, j 7, wp 8, xi 9, s 10.
function moduleBytes(pages) {
  const [n, rb, W, B, X, Z, i, j, wp, xi, s] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const body = [
    ...i32c(0), ...set(j),
    ...block, ...loop,
    ...get(j), ...get(rb), ...geU, ...brIf(1),
    ...get(Z), ...get(j), ...add, ...get(B), ...get(j), ...add, ...v128load, ...v128store,
    ...get(j), ...i32c(16), ...add, ...set(j), ...br(0),
    ...end, ...end,
    ...i32c(0), ...set(i), ...get(W), ...set(wp),
    ...block, ...loop,
    ...get(i), ...get(n), ...geU, ...brIf(1),
    ...get(X), ...get(i), ...i32c(3), ...shl, ...add, 0x2b, 3, 0, ...set(xi), // f64.load
    ...get(xi), 0x44, 0, 0, 0, 0, 0, 0, 0, 0, 0x62, ...iff, // f64.const 0, f64.ne
    ...get(xi), ...simd(0x14), ...set(s), // f64x2.splat
    ...i32c(0), ...set(j),
    ...block, ...loop,
    ...get(j), ...get(rb), ...geU, ...brIf(1),
    ...get(Z), ...get(j), ...add,
    ...get(Z), ...get(j), ...add, ...v128load,
    ...get(wp), ...get(j), ...add, ...v128load, ...get(s), ...simd(0xf2), // f64x2.mul
    ...simd(0xf0), ...v128store, // f64x2.add
    ...get(j), ...i32c(16), ...add, ...set(j), ...br(0),
    ...end, ...end,
    ...end,
    ...get(wp), ...get(rb), ...add, ...set(wp),
    ...get(i), ...i32c(1), ...add, ...set(i), ...br(0),
    ...end, ...end,
    ...end,
  ];
  const func = [...vec([[3, I32], [1, F64], [1, V128]]), ...body];
  return new Uint8Array([
    0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
    ...section(1, vec([[0x60, ...vec([I32, I32, I32, I32, I32, I32].map(t => [t])), 0x00]])),
    ...section(3, vec([[0x00]])),
    ...section(5, vec([[0x00, ...uleb(pages)]])),
    ...section(7, vec([[...str('h'), 0x00, 0x00], [...str('mem'), 0x02, 0x00]])),
    ...section(10, vec([[...uleb(func.length), ...func]])),
  ]);
}

const sigmoid = x => 1 / (1 + Math.exp(-x));
const align16 = x => (x + 15) & ~15;

const modules = new Map();
function wasmModule(pages) {
  if (!modules.has(pages)) {
    const bytes = moduleBytes(pages);
    modules.set(pages, typeof WebAssembly !== 'undefined' && WebAssembly.validate(bytes) ? new WebAssembly.Module(bytes) : null);
  }
  return modules.get(pages);
}

function transpose(net, wt) {
  const { n, hidden, w1 } = net;
  for (let j = 0; j < hidden; j++) for (let i = 0; i < n; i++) wt[i * hidden + j] = w1[j * n + i];
  return wt;
}

// Yksi kerros WebAssemblyllä: z = b + Σ w[j * n + i] * x[i] nollasta eroaville x[i]. Palauttaa { x, z, step } tai
// null, jos SIMD puuttuu tai soluja on pariton määrä. Syvä verkko laskee tällä ensimmäisen kerroksensa
// (verkko.mjs deepFastEval), jossa syöte on harva ja työ suurin.
export function wasmLayer(n, hidden, w, b) {
  if (hidden % 2) return null;
  const rowBytes = hidden * 8;
  const W = 0, B = align16(n * rowBytes), X = align16(B + rowBytes), Z = align16(X + n * 8);
  const mod = wasmModule(Math.ceil((Z + rowBytes) / 65536));
  if (!mod) return null;
  const { h, mem } = new WebAssembly.Instance(mod).exports;
  transpose({ n, hidden, w1: w }, new Float64Array(mem.buffer, W, n * hidden));
  new Float64Array(mem.buffer, B, hidden).set(b);
  const x = new Float64Array(mem.buffer, X, n), z = new Float64Array(mem.buffer, Z, hidden);
  return { x, z, step: () => h(n, rowBytes, W, B, X, Z) };
}

// WebAssembly-arvio. Palauttaa { x, run } tai null, jos SIMD puuttuu tai piilosoluja on pariton määrä.
function wasmEval(net) {
  const { n, hidden, w1, b1, w2 } = net;
  const l = wasmLayer(n, hidden, w1, b1);
  if (!l) return null;
  const { x, z, step } = l;
  const run = () => {
    step();
    let o = net.b2;
    for (let j = 0; j < hidden; j++) o += w2[j] * sigmoid(z[j]);
    return sigmoid(o);
  };
  return { x, run };
}

// Sama järjestys JavaScriptillä: varatie ja testien vertailukohta.
export function jsEval(net) {
  const { n, hidden, b1, w2 } = net;
  const wt = transpose(net, new Float64Array(n * hidden));
  const x = new Float64Array(n), z = new Float64Array(hidden);
  const run = () => {
    z.set(b1);
    for (let i = 0; i < n; i++) {
      const xi = x[i];
      if (xi !== 0) { const base = i * hidden; for (let j = 0; j < hidden; j++) z[j] += wt[base + j] * xi; }
    }
    let o = net.b2;
    for (let j = 0; j < hidden; j++) o += w2[j] * sigmoid(z[j]);
    return sigmoid(o);
  };
  return { x, run };
}

// Nopea arvio verkolle: { x, run, wasm }. Kutsuja koodaa syötteen x:ään ja kutsuu run().
export function fastEval(net) {
  const w = wasmEval(net);
  return w ? { ...w, wasm: true } : { ...jsEval(net), wasm: false };
}
