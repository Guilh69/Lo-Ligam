// @ts-nocheck (script Node lancé à la main, hors du site : pas de vérification de types)
// Redessine les limites des parlers de carta.svg (essai du nouvel accueil, retouche de Romain du 2026-12-04 :
// « les limites des dialectes sont un peu brouillonnes, attention aux formes bizarres »).
// Usage, depuis app/ : node src/routes/ensag/acuelh/fabrica-limits.mjs
// Ne touche ni static/data/dialectes.geojson (donnée de tout le site) ni la côte, les rivières, les villes : seulement
// le groupe .lim et le premier chemin de chaque .reg de carta.svg.
//
// Méthode :
// 1. Même source que la page La carta : static/data/dialectes.geojson (« Carta dels dialèctes d'Occitanica »),
//    projetée comme la côte de la carte (équirectangulaire du site, lib/data/carta-dialectes.js), sans arrondi.
// 2. Une topologie : les six parlers sont peints sur une grille fine (4 cases par unité, la carte fait 1000 unités de
//    large) ; les fentes entre deux voisins (le calque n'est pas jointif) sont refermées (fermeture de 1,5 unité, la
//    case rendue au parler le plus proche) ; les éclats de moins de 12 unités² (trous ou morceaux) sont rendus au
//    parler qui les entoure. Chaque limite entre deux parlers voisins devient UN arc, tiré de la grille ; les aplats
//    .reg sont refaits avec ces mêmes arcs : ni trou, ni double trait, ni éclat.
// 3. Les défauts du calque, vérifiés un par un sur la carte source de l'Occitanica (occitanica.eu/items/show/21242,
//    limites en dégradés doux) et sur la page La carta du site, sont retirés (COUPES : les sommets de la zone sont
//    enlevés, l'arc la traverse) : l'encoche lengadocian/auvernhat du Carladès, la langue gascon/lengadocian de
//    Lomagne, l'escalier vivaroaupenc/provençal entre Rhône et Durance, le coin à angle droit lemosin/auvernhat près de
//    Montluçon. Gardé (dans la source) : le morceau provençal de la Roya. L'enclave de la Gavacherie (autour de
//    Monségur : une zone qu'aucun parler ne couvre dans le calque) est fondue dans le gascon (FONDRE ; Romain,
//    2026-12-04 : « c'est juste une info historique »).
// 4. Lissage des limites entre parlers et de la limite du domaine à l'intérieur des terres : rééchantillonnage tous
//    les 0,5 unité, moyenne gaussienne (σ 3 unités, extrémités fixes), puis Visvalingam (aire 0,6 unité²). Le long de
//    la côte et des frontières d'États (moins de 3 unités du trait .cote) : seulement Douglas-Peucker 0,35 unité,
//    pour rester sur la côte dessinée. Coordonnées à une décimale, en relatif.
import { readFileSync, writeFileSync } from 'node:fs';

const ICI = new URL('./', import.meta.url);
const APP = new URL('../../../../', import.meta.url);
const geo = JSON.parse(readFileSync(new URL('static/data/dialectes.geojson', APP), 'utf8'));
const fichierSvg = new URL('carta.svg', ICI);
let svg = readFileSync(fichierSvg, 'utf8');
const proj = (lon, lat) => [(lon - -1.607) * 108.2368, (46.549 - lat) * 151.9087];
const ORDRE = ['gascon', 'lengadocian', 'provençal', 'lemosin', 'auvernhat', 'vivaroaupenc']; // .reg-1 à .reg-6

// ——— la grille ———
const R = 4, X0 = -10, Y0 = -10, W = 1020 * R, H = 624 * R;
const lab = new Uint8Array(W * H);
ORDRE.forEach((nom, n) => {
	const f = geo.features.find((x) => x.properties.oc === nom);
	const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
	const ar = [];
	for (const poly of polys) for (const ring of poly) {
		const p = ring.map(([lo, la]) => proj(lo, la));
		for (let k = 0; k < p.length - 1; k++) ar.push([p[k][0], p[k][1], p[k + 1][0], p[k + 1][1]]);
	}
	for (let j = 0; j < H; j++) {
		const y = Y0 + (j + 0.5) / R, xs = [];
		for (const [x1, y1, x2, y2] of ar) if ((y1 <= y) !== (y2 <= y)) xs.push(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1));
		xs.sort((a, b) => a - b);
		for (let k = 0; k + 1 < xs.length; k += 2) {
			const i0 = Math.max(0, Math.ceil((xs[k] - X0) * R - 0.5)), i1 = Math.min(W - 1, Math.floor((xs[k + 1] - X0) * R - 0.5));
			for (let i = i0; i <= i1; i++) if (!lab[j * W + i]) lab[j * W + i] = n + 1;
		}
	}
});

// distance (en cases) à la case la plus proche où dedans(k) est vrai : chanfrein 3-4
function distance(dedans) {
	const d = new Float32Array(W * H);
	for (let k = 0; k < W * H; k++) d[k] = dedans(k) ? 0 : 1e9;
	for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
		const k = j * W + i; let v = d[k];
		if (i > 0) v = Math.min(v, d[k - 1] + 3);
		if (j > 0) { v = Math.min(v, d[k - W] + 3); if (i > 0) v = Math.min(v, d[k - W - 1] + 4); if (i < W - 1) v = Math.min(v, d[k - W + 1] + 4); }
		d[k] = v;
	}
	for (let j = H - 1; j >= 0; j--) for (let i = W - 1; i >= 0; i--) {
		const k = j * W + i; let v = d[k];
		if (i < W - 1) v = Math.min(v, d[k + 1] + 3);
		if (j < H - 1) { v = Math.min(v, d[k + W] + 3); if (i < W - 1) v = Math.min(v, d[k + W + 1] + 4); if (i > 0) v = Math.min(v, d[k + W - 1] + 4); }
		d[k] = v;
	}
	for (let k = 0; k < W * H; k++) d[k] /= 3;
	return d;
}

// ——— fermer les fentes entre voisins ———
const RC = 1.5 * R;
const dExt = distance((k) => lab[k] > 0);
const dil = new Uint8Array(W * H);
for (let k = 0; k < W * H; k++) dil[k] = dExt[k] <= RC ? 1 : 0;
const dInt = distance((k) => !dil[k]);
{
	const q = new Int32Array(W * H); let a = 0, b = 0;
	for (let k = 0; k < W * H; k++) if (lab[k]) q[b++] = k;
	while (a < b) {
		const k = q[a++], i = k % W;
		for (const v of [i > 0 ? k - 1 : -1, i < W - 1 ? k + 1 : -1, k - W, k + W]) {
			if (v < 0 || v >= W * H || lab[v] || dInt[v] <= RC) continue;
			lab[v] = lab[k]; q[b++] = v;
		}
	}
}

// ——— rendre les éclats (moins de 12 unités²) à ce qui les entoure ———
const AMIN = 12 * R * R;
for (let passe = 0; passe < 2; passe++) {
	const vu = new Int32Array(W * H).fill(-1);
	const q = new Int32Array(W * H);
	let nc = 0;
	for (let s = 0; s < W * H; s++) {
		if (vu[s] >= 0) continue;
		const L = lab[s]; let a = 0, b = 0; q[b++] = s; vu[s] = nc;
		const voisins = new Map();
		while (a < b) {
			const k = q[a++], i = k % W;
			for (const v of [i > 0 ? k - 1 : -1, i < W - 1 ? k + 1 : -1, k >= W ? k - W : -1, k + W < W * H ? k + W : -1]) {
				if (v < 0) continue;
				if (lab[v] !== L) { voisins.set(lab[v], (voisins.get(lab[v]) || 0) + 1); continue; }
				if (vu[v] < 0) { vu[v] = nc; q[b++] = v; }
			}
		}
		if (b < AMIN && voisins.size) {
			const L2 = [...voisins].sort((x, y) => y[1] - x[1])[0][0];
			for (let t = 0; t < b; t++) lab[q[t]] = L2;
		}
		nc++;
	}
}

// ——— les enclaves fondues dans un parler voisin (Romain, 2026-12-04) : une zone qu'aucun parler ne couvre dans le
// calque, entourée de parlers, est rendue au parler indiqué. Seulement si elle est bien fermée (elle ne touche pas le
// bord de la grille), sinon le script s'arrête.
const FONDRE = [
	// la Gavacherie (autour de Monségur, entre Garonne et Dordogne) : « c'est juste une info historique »
	{ nom: 'enclave de la Gavacherie', lon: 0.06, lat: 44.66, dins: 'gascon' }
];
for (const f of FONDRE) {
	const [x, y] = proj(f.lon, f.lat);
	const s = Math.floor((y - Y0) * R) * W + Math.floor((x - X0) * R);
	if (lab[s] !== 0) throw new Error(`${f.nom} : le point n'est pas dans une zone vide`);
	const vu = new Uint8Array(W * H), q = [s];
	vu[s] = 1;
	for (let a = 0; a < q.length; a++) {
		const k = q[a], i = k % W, j = (k - i) / W;
		if (i === 0 || j === 0 || i === W - 1 || j === H - 1) throw new Error(`${f.nom} : la zone n'est pas fermée`);
		for (const v of [k - 1, k + 1, k - W, k + W]) if (!vu[v] && lab[v] === 0) { vu[v] = 1; q.push(v); }
	}
	const n = ORDRE.indexOf(f.dins) + 1;
	for (const k of q) lab[k] = n;
	console.log(`${f.nom} : ${(q.length / R / R).toFixed(0)} unités² rendues au ${f.dins}`);
}

// ——— la côte et les frontières d'États (trait .cote), pour reconnaître les arcs qui la suivent ———
const cotePts = [];
for (const m of svg.match(/<path class="cote" d="([^"]+)"/)[1].matchAll(/[ML]\s*(-?[\d.]+)[ ,](-?[\d.]+)/g)) cotePts.push([+m[1], +m[2], m[0][0]]);
const surCote = new Uint8Array(W * H);
for (let t = 1; t < cotePts.length; t++) {
	if (cotePts[t][2] === 'M') continue;
	const [x1, y1] = cotePts[t - 1], [x2, y2] = cotePts[t];
	const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) * R * 2) + 1;
	for (let s = 0; s <= n; s++) {
		const i = Math.floor((x1 + ((x2 - x1) * s) / n - X0) * R), j = Math.floor((y1 + ((y2 - y1) * s) / n - Y0) * R);
		if (i >= 0 && i < W && j >= 0 && j < H) surCote[j * W + i] = 1;
	}
}
const dCote = distance((k) => surCote[k] === 1);

// ——— les arcs : arêtes de la grille entre deux étiquettes différentes, orientées (A d'un côté, B de l'autre) ———
const VW = W + 1;
const ar = []; // [début, fin, A, B]
for (let j = 0; j < H; j++) for (let i = 0; i <= W; i++) {
	const a = i < W ? lab[j * W + i] : 0, b = i > 0 ? lab[j * W + i - 1] : 0;
	if (a !== b) ar.push([j * VW + i, (j + 1) * VW + i, a, b]);
}
for (let j = 0; j <= H; j++) for (let i = 0; i < W; i++) {
	const a = j > 0 ? lab[(j - 1) * W + i] : 0, b = j < H ? lab[j * W + i] : 0;
	if (a !== b) ar.push([j * VW + i, j * VW + i + 1, a, b]);
}
// chaque arête orientée pour avoir la plus petite étiquette du même côté (A < B) : les arêtes d'une même limite
// s'enchaînent alors bout à bout
for (const e of ar) if (e[2] > e[3]) { [e[0], e[1]] = [e[1], e[0]]; [e[2], e[3]] = [e[3], e[2]]; }
const parDebut = new Map(), degre = new Map(), paires = new Map();
ar.forEach((e, n) => {
	if (!parDebut.has(e[0])) parDebut.set(e[0], []);
	parDebut.get(e[0]).push(n);
	for (const v of [e[0], e[1]]) {
		degre.set(v, (degre.get(v) || 0) + 1);
		const p = Math.min(e[2], e[3]) * 8 + Math.max(e[2], e[3]);
		if (!paires.has(v)) paires.set(v, new Set());
		paires.get(v).add(p);
	}
});
const jonction = (v) => degre.get(v) !== 2 || paires.get(v).size > 1;
const pris = new Uint8Array(ar.length);
const arcs = []; // { v: [sommets de grille], A, B, boucle }
const suivre = (n0) => {
	const e0 = ar[n0], v = [e0[0]];
	let n = n0;
	for (;;) {
		pris[n] = 1;
		const e = ar[n];
		v.push(e[1]);
		if (jonction(e[1]) || e[1] === e0[0]) break;
		const suite = (parDebut.get(e[1]) || []).find((m) => !pris[m] && ar[m][2] === e0[2] && ar[m][3] === e0[3]);
		if (suite === undefined) break;
		n = suite;
	}
	arcs.push({ v, A: e0[2], B: e0[3], boucle: v[0] === v[v.length - 1] && !jonction(v[0]) });
};
ar.forEach((e, n) => { if (!pris[n] && jonction(e[0])) suivre(n); });
ar.forEach((e, n) => { if (!pris[n]) suivre(n); });

// ——— les défauts du calque à retirer (unités de la carte) : les sommets dans la zone sont enlevés ———
const COUPES = [
	{ nom: 'encoche du Carladès (lengadocian/auvernhat)', x0: 483, x1: 500, y0: 269, y1: 293 },
	{ nom: 'langue de Lomagne (gascon/lengadocian)', x0: 257, x1: 276, y0: 375, y1: 389 },
	{ nom: 'escalier entre Rhône et Durance (vivaroaupenc/provençal)', x0: 687, x1: 740, y0: 312, y1: 347 },
	{ nom: 'coin à angle droit et trait à la règle de la Combraille (lemosin/auvernhat)', x0: 404, x1: 470, y0: 60, y1: 160 }
];

const enUnites = (v) => [X0 + (v % VW) / R, Y0 + Math.floor(v / VW) / R];
function dp(p, tol) {
	if (p.length < 3) return p;
	const garde = new Uint8Array(p.length); garde[0] = garde[p.length - 1] = 1;
	const pile = [[0, p.length - 1]];
	while (pile.length) {
		const [a, b] = pile.pop();
		let m = -1, dm = tol;
		const [ax, ay] = p[a], [bx, by] = p[b], L = Math.hypot(bx - ax, by - ay) || 1e-9;
		for (let k = a + 1; k < b; k++) {
			const d = Math.abs((bx - ax) * (ay - p[k][1]) - (ax - p[k][0]) * (by - ay)) / L;
			if (d > dm) { dm = d; m = k; }
		}
		if (m > 0) { garde[m] = 1; pile.push([a, m], [m, b]); }
	}
	return p.filter((_, k) => garde[k]);
}
function reechantillonne(p, pas, boucle) {
	const out = [p[0]];
	let reste = pas;
	for (let k = 1; k < p.length; k++) {
		let [ax, ay] = p[k - 1];
		const [bx, by] = p[k];
		let L = Math.hypot(bx - ax, by - ay);
		while (L >= reste) {
			const t = reste / L; ax += (bx - ax) * t; ay += (by - ay) * t; L -= reste; reste = pas; out.push([ax, ay]);
		}
		reste -= L;
	}
	if (!boucle) out.push(p[p.length - 1]);
	return out;
}
function gauss(p, sigma, boucle) {
	const n = p.length, r = Math.ceil(sigma * 3), w = [];
	for (let k = -r; k <= r; k++) w.push(Math.exp(-(k * k) / (2 * sigma * sigma)));
	return p.map((pt, i) => {
		if (!boucle && (i === 0 || i === n - 1)) return pt;
		// près d'une extrémité fixe, la fenêtre se resserre (symétrique) pour garder la jonction
		const rr = boucle ? r : Math.min(r, i, n - 1 - i);
		let sx = 0, sy = 0, sw = 0;
		for (let k = -rr; k <= rr; k++) {
			const q = p[((i + k) % n + n) % n], c = w[k + r];
			sx += q[0] * c; sy += q[1] * c; sw += c;
		}
		return [sx / sw, sy / sw];
	});
}
function visvalingam(p, aire, boucle) {
	const pts = p.map((q) => [...q]);
	const vivant = pts.map(() => true);
	const prec = pts.map((_, k) => k - 1), suiv = pts.map((_, k) => k + 1);
	const tri = (k) => {
		const a = pts[prec[k]], b = pts[k], c = pts[suiv[k]];
		return Math.abs((a[0] - c[0]) * (b[1] - a[1]) - (a[0] - b[0]) * (c[1] - a[1])) / 2;
	};
	if (pts.length < (boucle ? 5 : 3)) return pts;
	if (boucle) { prec[0] = pts.length - 1; suiv[pts.length - 1] = 0; }
	const fixe = (k) => !boucle && (k === 0 || k === pts.length - 1);
	let restant = pts.length;
	for (;;) {
		let m = -1, am = aire;
		for (let k = 0; k < pts.length; k++) if (vivant[k] && !fixe(k)) { const t = tri(k); if (t < am) { am = t; m = k; } }
		if (m < 0 || restant <= (boucle ? 4 : 2)) break;
		vivant[m] = false; restant--;
		suiv[prec[m]] = suiv[m]; prec[suiv[m]] = prec[m];
	}
	return pts.filter((_, k) => vivant[k]);
}

let nCote = 0, nLisses = 0;
for (const a of arcs) {
	let p = a.v.map(enUnites);
	const ext = a.A === 0 || a.B === 0;
	let moy = 0;
	if (ext) {
		for (const [x, y] of p) moy += dCote[Math.min(H - 1, Math.max(0, Math.floor((y - Y0) * R))) * W + Math.min(W - 1, Math.max(0, Math.floor((x - X0) * R)))] / R;
		moy /= p.length;
	}
	if (ext && moy < 3) { a.p = dp(p, 0.35); nCote++; continue; }
	for (const c of COUPES) p = p.filter(([x, y], k) => k === 0 || k === p.length - 1 || !(x > c.x0 && x < c.x1 && y > c.y0 && y < c.y1));
	p = dp(p, 0.3); // l'escalier de la grille
	p = reechantillonne(p, 0.5, a.boucle);
	p = gauss(p, 6, a.boucle); // σ = 6 pas de 0,5 unité = 3 unités
	p = visvalingam(p, 0.6, a.boucle);
	a.p = p; nLisses++;
}

// ——— écriture : coordonnées relatives, une décimale ———
const r1 = (x) => Math.round(x * 10) / 10;
function trace(pts, ferme) {
	let s = '', px = 0, py = 0;
	pts.forEach(([x, y], k) => {
		const X = r1(x), Y = r1(y);
		if (k === 0) s += `M${X} ${Y}`;
		else { const dx = r1(X - px), dy = r1(Y - py); if (!dx && !dy) return; s += `l${dx}${dy < 0 ? '' : ' '}${dy}`; }
		px = X; py = Y;
	});
	return s.replace(/ -/g, '-') + (ferme ? 'z' : '');
}
const lim = arcs.map((a) => trace(a.p, a.boucle)).join('');
const regs = ORDRE.map((_, n) => {
	const L = n + 1;
	// les arcs du parler, orientés pour l'avoir toujours du même côté, puis enchaînés bout à bout en anneaux
	const mes = [];
	for (const a of arcs) {
		if (a.A === L) mes.push({ p: a.p, d: a.v[0], f: a.v[a.v.length - 1], boucle: a.boucle });
		else if (a.B === L) mes.push({ p: [...a.p].reverse(), d: a.v[a.v.length - 1], f: a.v[0], boucle: a.boucle });
	}
	const libres = new Map();
	mes.forEach((m, k) => { if (!libres.has(m.d)) libres.set(m.d, []); libres.get(m.d).push(k); });
	const fait = new Uint8Array(mes.length);
	let d = '';
	for (let k = 0; k < mes.length; k++) {
		if (fait[k]) continue;
		let anneau = [], c = k;
		while (c !== undefined && !fait[c]) {
			fait[c] = 1;
			anneau = anneau.concat(anneau.length ? mes[c].p.slice(1) : mes[c].p);
			if (mes[c].boucle) break;
			c = (libres.get(mes[c].f) || []).find((m) => !fait[m]);
		}
		d += trace(anneau, true);
	}
	return d;
});

svg = svg.replace(/<g class="lim" mask="url\(#msk\)">.*?<\/g>/, `<g class="lim" mask="url(#msk)"><path d="${lim}"/></g>`);
regs.forEach((d, n) => {
	svg = svg.replace(new RegExp(`(<g class="reg reg-${n + 1}"[^>]*>)<path d="[^"]*"/>`), `$1<path d="${d}"/>`);
});
writeFileSync(fichierSvg, svg);
const nb = (s) => (s.match(/[Ml]/g) || []).length;
console.log(`arcs : ${arcs.length} (côte et frontières : ${nCote}, lissés : ${nLisses}) ; points : limites ${nb(lim)}, aplats ${regs.map(nb).join(' + ')} ; carta.svg ${(svg.length / 1024).toFixed(1)} Ko`);
