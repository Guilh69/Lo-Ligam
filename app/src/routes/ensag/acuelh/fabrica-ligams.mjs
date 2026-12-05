// Les liens de la carte 03 « Amassa » (Romain, 2026-12-05 : liens refaits avec soin) : chaque lien joint deux vraies
// villes voisines ; un arbre (aucun double chemin), aucun croisement, au plus trois liens par ville ; même courbure
// pour tous les arcs (flèche = 14 % de la corde, côté choisi pour s'écarter du bord) ; chaque lien s'arrête au bord
// de son point ; rien ne colle au bord de la silhouette (contrôlé ici, le script s'arrête sinon) : Marselha et Niça,
// sur la côte même, cèdent la place à Ais de Provença et à Grassa.
// Le lien n'est plus un trait : de petits points blancs posés le long de l'arc, qui s'allument à tour de rôle
// (opacité seulement, voir .flux dans acuelh-nou.css).
// Usage, depuis app/ : node src/routes/ensag/acuelh/fabrica-ligams.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const fichier = new URL('fig-amassa.svg', import.meta.url);
let svg = readFileSync(fichier, 'utf8');
const estelas = readFileSync(new URL('../../../lib/acuelh/carta-estelas.js', import.meta.url), 'utf8');
const LUOCS = JSON.parse(estelas.match(/export const LUOCS = (\[.*?\]);/s)[1]);
// la projection de carta.svg (fabrica-limits.mjs)
const proj = (lon, lat) => [(lon - -1.607) * 108.2368, (46.549 - lat) * 151.9087];

const VILAS = ['Tolosa', 'Pau', 'Bordèu', 'Limòtges', 'Clarmont-Ferrand', 'Carcassona', 'Montpelhièr', 'Ais de Provença', 'Grassa', 'Valença'];
// [ville, ville, vague] : la vague donne le départ (les liens partent de Tolosa, de proche en proche)
const LIGAMS = [
	['Tolosa', 'Pau', 0],
	['Tolosa', 'Bordèu', 0],
	['Tolosa', 'Carcassona', 0],
	['Bordèu', 'Limòtges', 1],
	['Carcassona', 'Montpelhièr', 1],
	['Limòtges', 'Clarmont-Ferrand', 2],
	['Montpelhièr', 'Ais de Provença', 2],
	['Clarmont-Ferrand', 'Valença', 3],
	['Ais de Provença', 'Grassa', 3]
];
const R_VILA = 9, BORD_VILA = 1.7, ECART = 5; // le lien s'arrête à 5 unités du bord du point
const FLECHA = 0.14, PAS = 15, MARGE_BORD = 9;

const P = Object.fromEntries(
	VILAS.map((n) => {
		const l = LUOCS.find((q) => q[2] === n);
		if (!l) throw new Error('lieu absent : ' + n);
		return [n, proj(l[0], l[1])];
	})
);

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
	return { long: Math.abs(da) * R, pt: (t) => [cx + R * Math.cos(a0 + da * t), cy + R * Math.sin(a0 + da * t)] };
}
const coupe = (s1, s2) => {
	const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
	return o(s1[0], s1[1], s2[0]) * o(s1[0], s1[1], s2[1]) < 0 && o(s2[0], s2[1], s1[0]) * o(s2[0], s2[1], s1[1]) < 0;
};

const deg = {};
const traces = [];
const croise = (A, B) => A.some((p, a) => a < A.length - 1 && B.some((q, b) => b < B.length - 1 && coupe([p, A[a + 1]], [q, B[b + 1]])));
// la direction d'un lien au départ d'une ville (deux liens d'une même ville restent à 30° au moins : pas de faisceau)
const depart = (points, deb) => { const [p, q] = deb ? [points[0], points[1]] : [points.at(-1), points.at(-2)]; return Math.atan2(q[1] - p[1], q[0] - p[0]); };
const ecartAng = (u, v) => Math.abs(((u - v + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
// les deux côtés possibles de la courbure de chaque lien
const cotes = LIGAMS.map(([na, nb, vaga]) => {
	deg[na] = (deg[na] || 0) + 1;
	deg[nb] = (deg[nb] || 0) + 1;
	return [1, -1].map((s) => {
		const g = arc(P[na], P[nb], s);
		const t0 = (R_VILA + BORD_VILA / 2 + ECART) / g.long;
		const n = Math.max(3, Math.round((g.long * (1 - 2 * t0)) / PAS));
		const points = Array.from({ length: n + 1 }, (_, i) => g.pt(t0 + ((1 - 2 * t0) * i) / n));
		const fin = Array.from({ length: 41 }, (_, i) => g.pt(t0 + ((1 - 2 * t0) * i) / 40));
		return { na, nb, vaga, points, fin, marge: Math.min(...fin.map(distBord)), da: depart(fin, true), db: depart(fin, false) };
	});
});
// parmi toutes les combinaisons de côtés : aucune ne croise, ne fait faisceau ni ne frôle le bord ; la plus éloignée du bord
let meilleure = null;
for (let m = 0; m < 1 << cotes.length; m++) {
	const t = cotes.map((c, i) => c[(m >> i) & 1]);
	const marge = Math.min(...t.map((x) => x.marge));
	if (marge < MARGE_BORD || (meilleure && marge <= meilleure.marge)) continue;
	let ok = true;
	for (let i = 0; ok && i < t.length; i++)
		for (let j = i + 1; ok && j < t.length; j++) {
			const [a, b] = [t[i], t[j]];
			for (const [va, da] of [[a.na, a.da], [a.nb, a.db]])
				for (const [vb, db] of [[b.na, b.da], [b.nb, b.db]]) if (va === vb && ecartAng(da, db) < Math.PI / 6) ok = false;
			if (ok && croise(a.fin, b.fin)) ok = false;
		}
	if (ok) meilleure = { t, marge };
}
if (!meilleure) throw new Error('aucune combinaison sans croisement, faisceau ni bord');
traces.push(...meilleure.t);
for (const n of VILAS) {
	if ((deg[n] || 0) > 3) throw new Error(n + ' : plus de trois liens');
	if (!deg[n]) throw new Error(n + ' : sans lien');
	const m = distBord(P[n]);
	if (m < R_VILA + 4) throw new Error(`${n} trop près du bord (${m.toFixed(1)})`);
}
if (LIGAMS.length !== VILAS.length - 1) throw new Error('pas un arbre');

const r1 = (v) => Math.round(v * 10) / 10;
const VAGAS = [1.35, 2.0, 2.65, 3.3];
const ligams =
	'<g class="ligams">' +
	traces
		.map(({ vaga, points }, k) => {
			// chaque lien a sa phase : plusieurs liens s'allument en même temps, pas tous ensemble
			const o = ((k * 1.7) % 5).toFixed(2);
			const pts = points.map(([x, y], i) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="3" style="--i:${i}"/>`).join('');
			return `<g class="ligam" style="--d:${VAGAS[vaga].toFixed(2)}s;--u:0.5s;--o:${o}s">${pts}</g>`;
		})
		.join('') +
	'</g>';
const vilas = VILAS.map(
	(n, i) => `<circle class="vila" style="--d:${(0.7 + 0.06 * i).toFixed(2)}s;--u:.3s" cx="${r1(P[n][0])}" cy="${r1(P[n][1])}" r="${R_VILA}"/>`
).join('');
svg = svg.replace(/<g class="ligams">[\s\S]*<\/svg>/, ligams + vilas + '</svg>');
writeFileSync(fichier, svg);
for (const t of traces) console.log(`${t.na}–${t.nb} : ${t.points.length} points, marge au bord ${t.marge.toFixed(1)}`);
console.log('fig-amassa.svg :', (Buffer.byteLength(svg) / 1024).toFixed(1), 'Ko');
