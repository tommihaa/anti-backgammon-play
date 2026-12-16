// Siirtovirhe ja PR yhdessä paikassa (kompositioauditointi H1, 15.12.2026). Ennen tätä kaava oli
// 14 kopiona laudassa, moottorissa, analyysissa ja HTML-viennissä. Yksi kopio oli jo eriytynyt.
// Moduuli ei tuo mitään, jotta lauta, moottori ja vienti voivat käyttää sitä kevyesti.
//
// r on siirron analyysin tulos { best, played }: parhaan ja pelatun siirron P(voitto) siirtäjälle.
// Equity on 2 × P(voitto) − 1, joten ero equityinä on 2 × (best − played). Ero ei ole negatiivinen,
// vaikka syvempi haku voisi arvioida pelatun siirron parhaan yli.
export const moveLoss = r => Math.max(0, 2 * (r.best - r.played));

// PR: keskimääräinen virhe pakottamatonta siirtoa kohden kertaa 500, kuten gnubg:ssä ja
// DailyGammonissa. null, kun siirtoja ei ole.
export const prOf = (loss, n) => (n ? (500 * loss) / n : null);

// Virheen tasot: raja, merkki ja T.levels-indeksi. Rajat ovat alarajoja (>=). Siirtolistan ja
// HTML-viennin värit seuraavat samoja rajoja (Tommin päätös 15.12.2026, kompositioauditoinnin
// kysymys 2): vihreä on taso ?! ja punainen tasot ? ja ??. Ennen tätä värit käyttivät omia rajojaan
// 0,02 ja 0,08 vertailulla >, jolloin 0,10:n siirto oli listassa punainen mutta yhteenvedossa ?.
export const LEVELS = [[0.16, '??', 0], [0.08, '?', 1], [0.04, '?!', 2]];
export const levelOf = loss => LEVELS.find(([t]) => loss >= t) ?? null;
// Värirajat: punainen tasosta ? alkaen ja vihreä tasosta ?! alkaen.
export const BLUNDER = LEVELS[1][0], ERROR = LEVELS[2][0];

// Pelatun siirron virhe yhteenvetoon ja PR:ään, tai null kun siirtoa ei lasketa: se ei ole siirto,
// sitä ei ole analysoitu (pakkosiirto tai kesken) tai se on avoin eli ilman pelattua siirtoa.
// Paneeli ja HTML-vienti laskevat tällä, jotta niiden PR on sama (kompositioauditointi H1,
// 16.12.2026: vienti laski avoimen siirron nollavirheenä ja PR jäi pienemmäksi).
export const countedLoss = d => (d.k === 'move' && d.r && !d.open ? moveLoss(d.r) : null);
