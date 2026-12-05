// Les liens de la carte 03 « Amassa ». Refait le 2026-12-05 à la demande de Romain : « reprendre la forme de l’ancien »,
// des pointillés qui circulent entre les villes, des liens qui se croisent, une vraie densité de connexion, et des villes
// au milieu, pas seulement sur les bords. Chaque ville est reliée à ses deux plus proches voisines, et quelques grandes
// lignes traversent tout le pays, comme des lignes aériennes ; tous les arcs ont la même courbure (flèche = 14 % de la
// corde), du côté qui reste dans la silhouette ; chaque lien s’arrête au bord de ses deux points. Le dessin : un trait
// fin qui se tire d’une ville à l’autre, puis des pointillés ronds qui y coulent (.liam et .flux dans acuelh-nou.css).
// Usage, depuis app/ : node src/lib/acuelh-ensag/fabrica-ligams.mjs (copie d’essai, voir Acuelh.svelte de ce dossier)
import { readFileSync, writeFileSync } from 'node:fs';

const fichier = new URL('fig-amassa.svg', import.meta.url);
let svg = readFileSync(fichier, 'utf8');
const estelas = readFileSync(new URL('../acuelh/carta-estelas.js', import.meta.url), 'utf8');
const LUOCS = JSON.parse(estelas.match(/export const LUOCS = (\[.*?\]);/s)[1]);
// la projection de carta.svg (fabrica-limits.mjs)
const proj = (lon, lat) => [(lon - -1.607) * 108.2368, (46.549 - lat) * 151.9087];

// les villes, par ordre d’importance : une ville trop près d’une autre déjà prise (moins de ECART_VILAS) ou du bord de
// la silhouette est laissée de côté (dit à l’écran) ; celles du milieu (Rodés, Milhau, Albi, Lo Puèi…) gardent leur place
const CANDIDATAS = ['Tolosa', 'Bordèu', 'Montpelhièr', 'Clarmont-Ferrand', 'Limòtges', 'Pau', 'Ais de Provença', 'Rodés', 'Agen', 'Carcassona', 'Nimes', 'Valença', 'Lo Puèi de Velai', 'Milhau', 'Albi', 'Gap', 'Grassa', 'Brageirac', 'Mende', 'Tula'];
const ECART_VILAS = 95;
// quelques grandes lignes qui traversent le pays et croisent les autres (en plus de la plus proche voisine)
const LONGAS = [['Bordèu', 'Clarmont-Ferrand'], ['Tolosa', 'Montpelhièr'], ['Limòtges', 'Rodés'], ['Pau', 'Carcassona'], ['Rodés', 'Nimes'], ['Clarmont-Ferrand', 'Valença'], ['Montpelhièr', 'Ais de Provença']];
const VOISINAS_MAX = 3;
const ANGLE_MIN = Math.PI / 5; // deux liens d’une même ville s’écartent d’au moins 36° : pas de liens en double
const R_VILA = 8, BORD_VILA = 1.7, ECART = 5; // le lien s’arrête à 5 unités du bord du point
const FLECHA = 0.14, MARGE_BORD = 6;
const ORIGINA = 'Tolosa'; // les liens partent d’ici, de proche en proche

// le bord de la silhouette, en segments
const silh = svg.match(/<g class="silh"[^>]*>([\s\S]*?)<\/g>/)[1];
// (la silhouette est faite des six parlers accolés : seuls comptent les segments du bord extérieur)
const anels = [];
for (const [, d] of silh.matchAll(/d="([^"]+)"/g))
	for (const anel of d.split(/[ZM]/).filter((s) => s.trim())) anels.push([...anel.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map((m) => [+m[1], +m[2]]));
const dins = ([x, y]) =>
	anels.some((r) => {
		let c = false;
		for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c;
		return c;
	});
const segs = [];
for (const r of anels)
	r.forEach((p, i) => {
		const q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
		const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], n = [(-(q[1] - p[1]) / l) * 2, ((q[0] - p[0]) / l) * 2];
		if (!dins([m[0] + n[0], m[1] + n[1]]) || !dins([m[0] - n[0], m[1] - n[1]])) segs.push([p, q]);
	});
const distSeg = ([x, y], [[ax, ay], [bx, by]]) => {
	const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
	const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
	return Math.hypot(x - ax - t * dx, y - ay - t * dy);
};
const distBord = (p) => Math.min(...segs.map((s) => distSeg(p, s)));

// arc de cercle de même flèche relative : point à t (0..1) et longueur
function arc(a, b, sens) {
	const [ax, ay] = a, [bx, by] = b, c = Math.hypot(bx - ax, by - ay);
	const h = FLECHA * c, R = (c * c) / (8 * h) + h / 2;
	const mx = (ax + bx) / 2, my = (ay + by) / 2, nx = (-(by - ay) / c) * sens, ny = ((bx - ax) / c) * sens;
	const cx = mx - nx * (R - h), cy = my - ny * (R - h);
	const a0 = Math.atan2(ay - cy, ax - cx);
	let a1 = Math.atan2(by - cy, bx - cx), da = a1 - a0;
	while (da > Math.PI) da -= 2 * Math.PI;
	while (da < -Math.PI) da += 2 * Math.PI;
	return { R, sweep: da > 0 ? 1 : 0, long: Math.abs(da) * R, pt: (t) => [cx + R * Math.cos(a0 + da * t), cy + R * Math.sin(a0 + da * t)] };
}
const coupe = (s1, s2) => {
	const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
	return o(s1[0], s1[1], s2[0]) * o(s1[0], s1[1], s2[1]) < 0 && o(s2[0], s2[1], s1[0]) * o(s2[0], s2[1], s1[1]) < 0;
};

const r1 = (v) => Math.round(v * 10) / 10;
// les villes retenues
const P = {};
for (const n of CANDIDATAS) {
	const l = LUOCS.find((q) => q[2] === n);
	if (!l) throw new Error('lieu absent : ' + n);
	const p = proj(l[0], l[1]);
	const m = distBord(p);
	const proche = Object.entries(P).find(([, q]) => Math.hypot(p[0] - q[0], p[1] - q[1]) < ECART_VILAS);
	if (!dins(p) || m < R_VILA + 4) console.log(`${n} laissée de côté (trop près du bord : ${m.toFixed(1)})`);
	else if (proche) console.log(`${n} laissée de côté (trop près de ${proche[0]})`);
	else P[n] = p;
}
const VILAS = Object.keys(P);
const dist = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]);
// les paires
const cle = (a, b) => [a, b].sort().join('|');
const paires = new Map();
const voisinas = (a) => VILAS.filter((b) => b !== a).sort((b, c) => dist(a, b) - dist(a, c));
const dir = (a, b) => Math.atan2(P[b][1] - P[a][1], P[b][0] - P[a][0]);
const ecartA = (u, v) => Math.abs(((u - v + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
const serra = (a, b) => [...paires.values()].some(([x, y]) => { const o = x === a ? y : y === a ? x : null; return o && o !== b && ecartA(dir(a, o), dir(a, b)) < ANGLE_MIN; });
const degre = (a) => [...paires.values()].filter((p) => p.includes(a)).length;
// d’abord les grandes lignes ; puis, du plus court au plus long, les voisines : trois liens au plus par ville, jamais
// plus de deux fois la distance à sa plus proche voisine, jamais presque dans la direction d’un lien déjà là
for (const [a, b] of LONGAS) if (P[a] && P[b]) paires.set(cle(a, b), [a, b]);
const proche = Object.fromEntries(VILAS.map((a) => [a, dist(a, voisinas(a)[0])]));
const toutes = VILAS.flatMap((a, i) => VILAS.slice(i + 1).map((b) => [a, b])).sort((p, q) => dist(...p) - dist(...q));
for (const [a, b] of toutes)
	if (!paires.has(cle(a, b)) && degre(a) < VOISINAS_MAX && degre(b) < VOISINAS_MAX && dist(a, b) < 2.4 * Math.min(proche[a], proche[b]) && !serra(a, b) && !serra(b, a))
		paires.set(cle(a, b), [a, b]);
// tout se tient : tant que des villes restent à part, le lien le plus court qui les rattache
const groupe = (a) => { const vu = new Set([a]); for (let f = [a]; f.length; ) { const x = f.shift(); for (const [u, v] of paires.values()) for (const [p, q] of [[u, v], [v, u]]) if (p === x && !vu.has(q)) (vu.add(q), f.push(q)); } return vu; };
for (let g = groupe(ORIGINA); g.size < VILAS.length; g = groupe(ORIGINA)) {
	let best = null;
	for (const a of g) for (const b of VILAS) if (!g.has(b) && (!best || dist(a, b) < dist(...best))) best = [a, b];
	paires.set(cle(...best), best);
}
// la vague de chaque ville : sa distance (en liens) depuis l'origine
const vaga = { [ORIGINA]: 0 };
for (let file = [ORIGINA]; file.length; ) {
	const a = file.shift();
	for (const [x, y] of paires.values())
		for (const [u, v] of [[x, y], [y, x]]) if (u === a && vaga[v] === undefined) ((vaga[v] = vaga[a] + 1), file.push(v));
}
for (const n of VILAS) if (vaga[n] === undefined) throw new Error(n + ' : sans lien vers ' + ORIGINA);
// chaque lien, orienté de la ville la plus proche de l'origine vers l'autre (les pointillés coulent dans ce sens) ;
// la courbure du côté qui reste le mieux dans la silhouette
const traces = [];
for (const [x, y] of paires.values()) {
	const [na, nb] = vaga[x] < vaga[y] || (vaga[x] === vaga[y] && dist(ORIGINA, x) <= dist(ORIGINA, y)) ? [x, y] : [y, x];
	const opt = [1, -1].map((s) => {
		const g = arc(P[na], P[nb], s);
		const t0 = (R_VILA + BORD_VILA / 2 + ECART) / g.long;
		const fin = Array.from({ length: 41 }, (_, i) => g.pt(t0 + ((1 - 2 * t0) * i) / 40));
		return { g, t0, marge: Math.min(...fin.map((p) => (dins(p) ? distBord(p) : -distBord(p)))) };
	});
	const o = opt[0].marge >= opt[1].marge ? opt[0] : opt[1];
	if (o.marge < MARGE_BORD) {
		console.log(`${na}–${nb} laissé de côté (sort de la silhouette)`);
		continue;
	}
	const [a, b] = [o.g.pt(o.t0), o.g.pt(1 - o.t0)];
	const d = `M${r1(a[0])} ${r1(a[1])}A${r1(o.g.R)} ${r1(o.g.R)} 0 0 ${o.g.sweep} ${r1(b[0])} ${r1(b[1])}`;
	traces.push({ na, nb, v: vaga[na], d, long: o.g.long * (1 - 2 * o.t0) });
}
traces.sort((p, q) => p.v - q.v || p.long - q.long);
let croisements = 0;
const pts = (t) => {
	const [, ax, ay, , , , bx, by] = t.d.match(/M([\d.-]+) ([\d.-]+)A([\d.-]+) ([\d.-]+) 0 0 (\d) ([\d.-]+) ([\d.-]+)/) || [];
	return [[+ax, +ay], [+bx, +by]];
};
for (let i = 0; i < traces.length; i++) for (let j = i + 1; j < traces.length; j++) if (coupe(pts(traces[i]), pts(traces[j]))) croisements++;

// la vague donne le départ : le trait se tire (0,9 s), puis ses pointillés s'allument et coulent ; chaque lien a sa phase
const ligams =
	'<g class="ligams">' +
	traces
		.map(({ v, d }, k) => {
			const dep = (1.2 + v * 0.45 + (k % 3) * 0.08).toFixed(2);
			return `<g class="ligam" style="--d:${dep}s;--u:.9s;--o:${(-((k * 0.37) % 1.4)).toFixed(2)}s"><path class="liam" d="${d}" pathLength="1"/><path class="flux" d="${d}"/></g>`;
		})
		.join('') +
	'</g>';
const vilas = VILAS.map((n) => `<circle class="vila" style="--d:${(0.7 + 0.12 * vaga[n]).toFixed(2)}s;--u:.35s" cx="${r1(P[n][0])}" cy="${r1(P[n][1])}" r="${R_VILA}"/>`).join('');
svg = svg.replace(/<g class="ligams">[\s\S]*<\/svg>/, ligams + vilas + '</svg>');
writeFileSync(fichier, svg);
console.log(`${VILAS.length} villes, ${traces.length} liens, ${croisements} croisements (cordes) ; fig-amassa.svg : ${(Buffer.byteLength(svg) / 1024).toFixed(1)} Ko`);
