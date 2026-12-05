// @ts-nocheck (copie fidèle d'un code de l'accueil public, vérifié là-bas)
// Placement des noms de la carte de l'essai (/ensag/acuelh), copié de l'accueil public sans le modifier :
// lib/acuelh/motor.js, fonction plaçar (villes : la place la moins encombrée parmi huit ; rivières : le nom suit un arc
// doux le long de l'eau, lettre par lettre, sans rien toucher). Seules différences : la mesure du texte est passée en
// paramètre (mesura(police, texte) → largeur en px) et le résultat garde le dialecte de chaque ville.
// Les coordonnées rendues sont en px d'écran, relatives au centre de la carte (GEO), à l'échelle esc (px par degré de
// latitude). fabrica-fons.mjs les convertit en unités de carta.svg.
import { LUOCS, RIUS, NOMENATS, rencDe } from '#lib/acuelh/carta-estelas.js';

export const GEO = { lon0: -1.6, lon1: 7.55, lat0: 42.65, lat1: 46.4, kx: Math.cos((44.5 * Math.PI) / 180) };
const rius_nomenats = {};
for (const [nom, , l] of RIUS) if (nom) (rius_nomenats[nom] ||= []).push(l);

/** @param {{ esc: number, zw: number, fv?: number, mesura: (polissa: string, tèxt: string) => number }} o */
export function plaçar({ esc, zw, fv = 12, mesura }) {
	const estelas = LUOCS.map(([lon, lat, nom, , dia, dia2]) => ({ lon, lat, nom, dia, dia2, renc: rencDe(nom), vila: rencDe(nom) <= 2 }));
		const lonM = (GEO.lon0 + GEO.lon1) / 2, latM = (GEO.lat0 + GEO.lat1) / 2;
		const loc = (lon, lat) => [(lon - lonM) * GEO.kx * esc, -(lat - latM) * esc];
		const res = { vilas: [], rius: [] };
		// Obstacles dins una grasilha (16 px) : etiquetas e pomètas (pes 5, interdich),
		// traçats dels rius (pes 1, evitat se se pòt). Cada obstacle a un proprietari :
		// un riu se destorba pas el meteis.
		const CEL = 16, grilha = new Map();
		const cases = (b, fn) => { for (let i = Math.floor(b[0] / CEL); i <= Math.floor(b[2] / CEL); i++) for (let j = Math.floor(b[1] / CEL); j <= Math.floor(b[3] / CEL); j++) fn(i + ',' + j); };
		const metre = (b, pes, prop) => { const o = { b, pes, prop }; cases(b, (k) => { if (!grilha.has(k)) grilha.set(k, []); grilha.get(k).push(o); }); };
		const cost = (b, prop) => {
			const vist = new Set(); let c = 0, fort = 0;
			cases(b, (k) => { for (const o of grilha.get(k) || []) {
				if (vist.has(o) || o.prop === prop) continue; vist.add(o);
				if (b[0] < o.b[2] && b[2] > o.b[0] && b[1] < o.b[3] && b[3] > o.b[1]) { c += o.pes; if (o.pes >= 5) fort++; }
			} });
			return [c, fort];
		};
		const liss = (pts, n) => { for (let k = 0; k < n; k++) { const q = [pts[0]]; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } q.push(pts[pts.length - 1]); pts = q; } return pts; };

		// Òrdre de plaçament : las primièras causisson lor plaça. Montpelhièr passa
		// davant (demanda Romain 2026-10-07) ; se cal ne sacrificar una sus telefon,
		// serà una de las darrièras (Nimes, Ais…), pas jamai Montpelhièr.
		const PRIORITAT = ['Montpelhièr', 'Tolosa', 'Marselha', 'Bordèu', 'Niça', 'Clarmont-Ferrand', 'Limòtges', 'Avinhon', 'Baiona', 'Vielha', 'Draonier', 'Pau', 'Valença', 'Tolon', 'Nimes', 'Ais de Provença'];
		const rang = (n) => { const i = PRIORITAT.indexOf(n); return i < 0 ? 99 : i; };
		// Sus telefon la carta es pichona : sonque las metropòlis e los luòcs nomenats
		// (Vielha, Draonier, Baiona) ; las autras vilas se legisson al tòc
		const vilas = estelas
			.filter((e) => e.vila && (fv >= 12 || e.renc === 1 || NOMENATS.includes(e.nom)))
			.sort((a, b) => a.renc - b.renc || rang(a.nom) - rang(b.nom));
		for (const e of vilas) { const [x, y] = loc(e.lon, e.lat); e.lx = x; e.ly = y; metre([x - 4, y - 4, x + 4, y + 4], 5, e.nom); }
		RIUS.forEach(([nom, , l], n) => {
			const pts = l.map(([lon, lat]) => loc(lon, lat)), prop = nom || 'riu' + n;
			for (let i = 1; i < pts.length; i++) {
				const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
				for (let d = 0; d < L; d += 4) { const x = a[0] + ((b[0] - a[0]) * d) / L, y = a[1] + ((b[1] - a[1]) * d) / L; metre([x - 1.5, y - 1.5, x + 1.5, y + 1.5], 1, prop); }
			}
		});

		// Vilas : la plaça la mens encombrada entre drecha, esquèrra, naut e bas
		for (const e of vilas) {
			const fe = e.renc === 1 ? fv * 1.35 : fv * 0.92, k = fe / 12;
			const polissa = '700 ' + fe + 'px Luciole, sans-serif';
			const w = mesura(polissa, e.nom), x = e.lx, y = e.ly;
			const cand = [
				{ x: x + 7 * k, y: y + 4 * k, al: 'left', b: [x + 5 * k, y - 8 * k, x + 9 * k + w, y + 7 * k], bonus: 0 },
				{ x: x - 7 * k, y: y + 4 * k, al: 'right', b: [x - 9 * k - w, y - 8 * k, x - 5 * k, y + 7 * k], bonus: 0.4 },
				{ x, y: y - 9 * k, al: 'center', b: [x - w / 2 - 2, y - 21 * k, x + w / 2 + 2, y - 5 * k], bonus: 0.6 },
				{ x, y: y + 18 * k, al: 'center', b: [x - w / 2 - 2, y + 5 * k, x + w / 2 + 2, y + 21 * k], bonus: 0.8 },
				{ x: x + 5 * k, y: y - 7 * k, al: 'left', b: [x + 3 * k, y - 19 * k, x + 7 * k + w, y - 4 * k], bonus: 1 },
				{ x: x + 5 * k, y: y + 15 * k, al: 'left', b: [x + 3 * k, y + 3 * k, x + 7 * k + w, y + 18 * k], bonus: 1 },
				{ x: x - 5 * k, y: y - 7 * k, al: 'right', b: [x - 7 * k - w, y - 19 * k, x - 3 * k, y - 4 * k], bonus: 1.2 },
				{ x: x - 5 * k, y: y + 15 * k, al: 'right', b: [x - 7 * k - w, y + 3 * k, x - 3 * k, y + 18 * k], bonus: 1.2 }
			];
			let c = cand[0], mendre = Infinity;
			// Un nom pòt crosar un riu (son liseré lo destaca) : quasi gratuit ; tocar un autre
			// nom o una pomèta, enebit. Atal Clarmont-Ferrand tòrna a drecha de son ponch.
			// Un nom sortís pas de la carta (Baiona, Draonier, sus los bòrds)
			const bòrd = zw / 2 + 10;
			for (const k of cand) {
				const [v, f] = cost(k.b, e.nom);
				const defòra = k.b[0] < -bòrd || k.b[2] > bòrd ? 1 : 0;
				const sc = (v - 5 * f) * 0.03 + (f + defòra) * 100 + k.bonus;
				if (sc < mendre) { mendre = sc; c = k; }
			}
			// Cap de plaça liura (ciutats sarradas sus telefon) : lo nom se mòstra pas,
			// puslèu que de se pilar sus un autre ; demòra visible al tòc
			if (mendre >= 100) continue;
			metre(c.b, 5, 'etiqueta'); res.vilas.push({ nom: e.nom, renc: e.renc, dia: e.dia, dia2: e.dia2, lx: e.lx, ly: e.ly, x: c.x, y: c.y, al: c.al, f: fe });
		}

		// Rius : dels mai grands als mai pichons ; lo nom seguís lo traçat lissat,
		// en naut o en bas de l'aiga, sus un tròç calm, sens tocar res
		const rius = Object.entries(rius_nomenats).map(([nom, linhas]) => ({ nom, linhas, pes: Math.max(...RIUS.filter((r) => r[0] === nom).map((r) => r[1])) }))
			.sort((a, b) => b.pes - a.pes);
		for (const { nom, linhas, pes } of rius) {
			const fs = Math.round(12 + pes * 0.75), trac = fs * 0.09;
			const polissa = 'italic ' + fs + 'px "Cormorant Garamond", Georgia, serif';
			const larg = [...nom].map((c) => mesura(polissa, c)), tot = larg.reduce((a, b) => a + b, 0) + trac * (nom.length - 1);
			const ofs = fs * 0.55 + 3;
			let melhor = null;
			for (const l of linhas) {
				const pts = liss(l.map(([lon, lat]) => loc(lon, lat)), 3);
				const cum = [0];
				for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
				const L = cum[cum.length - 1];
				if (L < tot + 20) continue;
				const ponch = (d) => {
					d = Math.max(0, Math.min(L, d));
					let lo = 1, hi = cum.length - 1;
					while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < d) lo = m + 1; else hi = m; }
					const i = lo, f = (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
					return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
				};
				for (const frac of [0.5, 0.44, 0.56, 0.38, 0.62, 0.31, 0.69, 0.24, 0.76, 0.17, 0.83, 0.1, 0.9]) {
					const d0 = frac * L - tot / 2;
					if (d0 < 6 || d0 + tot > L - 6) continue;
					// Lo nom seguís pas lo traçat exacte mas un ARC DOÇ ajustat sus tres ponches
					// del tròç (debuta, mièg, fin). Sa corbatura es plafonada segon la talha del
					// nom, e las letras son espaçadas al long de l'arc meteis : se pòdon pas
					// cavalcar, a cap de talha de fenèstra.
					const span = tot * 1.08;
					let P0 = ponch(d0 + tot / 2 - span / 2), P1 = ponch(d0 + tot / 2), P2 = ponch(d0 + tot / 2 + span / 2);
					if (P2[0] < P0[0]) [P0, P2] = [P2, P0];
					const cl = Math.hypot(P2[0] - P0[0], P2[1] - P0[1]);
					if (cl < tot * 0.6) continue;
					const u = [(P2[0] - P0[0]) / cl, (P2[1] - P0[1]) / cl], nv = [u[1], -u[0]];
					// corbatura del riu sul tròç (positiva = arc bombat cap amont del tèxte)
					const M = [(P0[0] + P2[0]) / 2, (P0[1] + P2[1]) / 2];
					const sag = (P1[0] - M[0]) * nv[0] + (P1[1] - M[1]) * nv[1];
					const kr = (8 * sag) / (cl * cl + 4 * sag * sag);
					for (const costat of [1, -1]) {
						let kb = kr / (1 + kr * ofs * costat);
						const kmax = Math.min(1 / (7 * fs), 0.9 / tot);
						kb = Math.max(-kmax, Math.min(kmax, kb));
						const A = [P1[0] + nv[0] * ofs * costat, P1[1] + nv[1] * ofs * costat];
						const letras = [], bs = [];
						let d = -tot / 2;
						[...nom].forEach((c, k) => {
							const sL = d + larg[k] / 2, th = sL * kb;
							const x = A[0] + (Math.abs(kb) < 1e-6 ? u[0] * sL : (u[0] * Math.sin(th) - nv[0] * (1 - Math.cos(th))) / kb);
							const y = A[1] + (Math.abs(kb) < 1e-6 ? u[1] * sL : (u[1] * Math.sin(th) - nv[1] * (1 - Math.cos(th))) / kb);
							const t = [u[0] * Math.cos(th) - nv[0] * Math.sin(th), u[1] * Math.cos(th) - nv[1] * Math.sin(th)];
							letras.push({ c, x, y, a: Math.atan2(t[1], t[0]) });
							bs.push([x - larg[k] / 2 - 1, y - fs * 0.42, x + larg[k] / 2 + 1, y + fs * 0.42]);
							d += larg[k] + trac;
						});
						// L'arc deu demorar a l'entorn del riu : ni sus l'aiga, ni tròp luènh
						let dmin = Infinity, dmax = 0;
						for (const g of letras) {
							let m = Infinity;
							for (let dd = Math.max(0, d0 - fs * 2); dd <= Math.min(L, d0 + tot + fs * 2); dd += 3) { const q = ponch(dd); m = Math.min(m, Math.hypot(q[0] - g.x, q[1] - g.y)); }
							dmin = Math.min(dmin, m); dmax = Math.max(dmax, m);
						}
						if (dmin < ofs * 0.55 || dmax > ofs + fs * 1.3) continue;
						let sc = (dmax - ofs) / fs + Math.abs(frac - 0.5) * 3 + (costat < 0 ? 0.3 : 0), fort = 0;
						for (const bx of bs) { const r = cost(bx, nom); sc += r[0]; fort += r[1]; }
						if (!fort && (!melhor || sc < melhor.sc)) melhor = { letras, bs, sc };
					}
				}
			}
			if (!melhor) continue;
			for (const b of melhor.bs) metre([b[0] - 2, b[1] - 2, b[2] + 2, b[3] + 2], 5, 'etiqueta');
			const m = melhor.letras[Math.floor(melhor.letras.length / 2)];
			res.rius.push({ nom, pes, letras: melhor.letras, cx: m.x, cy: m.y, fs });
		}
		return res;
}
