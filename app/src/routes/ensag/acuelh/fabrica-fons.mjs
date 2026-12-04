// @ts-nocheck (script Node lancé à la main, hors du site : pas de vérification de types)
// La carte du début de l'essai (/ensag/acuelh) prend l'aspect de la carte de l'accueil public (Romain, 2026-12-04 :
// « un peu trop discrète », choix « Comme en ligne ») : relief doré, rivières dorées avec leur halo et leur nom en
// italique, les 36 villes de l'accueil (points blancs, noms par taille). Tout vient des données et du code de
// l'accueil public, copiés sans les modifier :
// - rivières, villes, rangs : lib/acuelh/carta-estelas.js (RIUS, LUOCS, rencDe) ;
// - placement des noms : placament.js (copie de la fonction plaçar de lib/acuelh/motor.js), calculé dans le
//   navigateur (il mesure le texte avec les vraies polices) et gardé dans fons-placament.json, pour trois profils :
//   P (ordinateur, plus de 1100 px), T (tablette, 561 à 1100 px), M (téléphone, 560 px et moins : comme l'accueil
//   public sur téléphone, seulement les grandes villes et les lieux nommés, sans nom de rivière), et Z (le zoom sur un
//   parler, à l'ordinateur ; en zoom, la tablette et le téléphone prennent le jeu P, à leur échelle) ;
// - relief : static/acuelh/relief.png (altitudes Terrarium de Mapzen), mêmes courbes de niveau que le fond WebGL de
//   l'accueil (tous les 200 m, plus marquées tous les 1000 m, effacées sur les pentes fortes), rendues une fois pour
//   toutes en image (relief-or.webp) : rien à calculer pendant le défilement.
// Couleurs : celles du thème sombre de l'accueil (TEMAS.sorne de motor.js), en variables locales de la page d'essai.
// Usage, depuis app/ : node src/routes/ensag/acuelh/fabrica-fons.mjs
// Pour refaire le placement (après un changement des données) : sur la page d'essai ouverte en local, dans la
// console : JSON.stringify(await (await import('/src/routes/ensag/acuelh/placament.js')).plaçar(…)) pour chaque
// profil (voir PROFILS ci-dessous : esc = 151.9087 × f0), à ranger dans fons-placament.json.
// Les noms vont dans un groupe .etiquetas, tout en haut : rien ne passe dessus. Un masque SVG fond les bords du dessin
// (relief, rivières, côte, étoiles) dans la nuit.
// Retire de carta.svg : les anciennes rivières (.riu), le groupe .noms et les villes dessinées dans chaque .reg.
import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const ICI = new URL('./', import.meta.url);
const APP = new URL('../../../../', import.meta.url);
const { RIUS, LUOCS, rencDe } = await import(new URL('src/lib/acuelh/carta-estelas.js', APP).href);
const P = JSON.parse(readFileSync(new URL('fons-placament.json', ICI), 'utf8'));
const fichierSvg = new URL('carta.svg', ICI);
let svg = readFileSync(fichierSvg, 'utf8');

// la projection de carta.svg (fabrica-limits.mjs)
const proj = (lon, lat) => [(lon - -1.607) * 108.2368, (46.549 - lat) * 151.9087];
const r1 = (v) => Math.round(v * 10) / 10;
const echap = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// du placement (px d'écran, relatifs au centre GEO, à l'échelle esc = 151.9087 × f0) aux unités de carta.svg
const { GEO } = P;
const [XC, YC] = proj((GEO.lon0 + GEO.lon1) / 2, (GEO.lat0 + GEO.lat1) / 2);
const versU = (f0) => (x, y) => [XC + (x / (GEO.kx * 151.9087 * f0)) * 108.2368, YC + y / f0];

// ——— 1. rivières : un chemin par épaisseur (rang de la rivière), nommées et sans nom à part ; un halo dessous ———
// (accueil : largeur 0,4 + 0,22 × rang px, opacité 0,75 nommée, 0,25 sans nom ; ici en trait non mis à l'échelle, que
// la caméra multiplie par son échelle, 0,45 à l'ouverture : d'où le facteur 2,2)
const groupes = new Map();
for (const [nom, pes, l] of RIUS) {
	const k = pes + (nom ? '' : 's');
	const d = l.map(([lo, la], i) => { const [x, y] = proj(lo, la); return (i ? 'L' : 'M') + r1(x) + ' ' + r1(y); }).join('');
	groupes.set(k, (groupes.get(k) || '') + d);
}
const cles = [...groupes.keys()].sort((a, b) => parseInt(a) - parseInt(b));
const largeur = (k) => r1((0.4 + parseInt(k) * 0.22) * 2.2);
const rius =
	'<g class="rius">' +
	cles.map((k) => `<path class="riu-halo${k.endsWith('s') ? ' s' : ''}" style="stroke-width:${r1(largeur(k) * 4)}px" d="${groupes.get(k)}"/>`).join('') +
	cles.map((k) => `<path class="riu${k.endsWith('s') ? ' s' : ''}" style="stroke-width:${largeur(k)}px" d="${groupes.get(k)}"/>`).join('') +
	'</g>';

// ——— 2. relief : les courbes de niveau de l'accueil, en or, sur fond transparent ———
const REL = { lon0: -3, lon1: 8.5, lat0: 42, lat1: 47 };
const { data: alt, info } = await sharp(new URL('static/acuelh/relief.png', APP).pathname.replace(/^\/(\w:)/, '$1')).greyscale().raw().toBuffer({ resolveWithObject: true });
const RW = info.width, RH = info.height;
const ech = (u, v) => {
	u = Math.max(0, Math.min(RW - 1.001, u)); v = Math.max(0, Math.min(RH - 1.001, v));
	const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, a = alt[j * RW + i], b = alt[j * RW + i + 1], c = alt[(j + 1) * RW + i], d = alt[(j + 1) * RW + i + 1];
	return ((a * (1 - fu) + b * fu) * (1 - fv) + (c * (1 - fu) + d * fu) * fv) * (4080 / 255);
};
const PX = 1.5; // px de l'image par unité de la carte
const X0 = -10, Y0 = -10, IW = Math.round(1020 * PX), IH = Math.round(624 * PX);
const F0 = 0.943; // px d'écran par unité à l'ouverture, sur ordinateur (les seuils de l'accueil sont en px d'écran)
const E = new Float32Array((IW + 2) * (IH + 2)), DINS = new Float32Array((IW + 2) * (IH + 2));
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
for (let j = -1; j <= IH; j++) for (let i = -1; i <= IW; i++) {
	const xu = X0 + (i + 0.5) / PX, yu = Y0 + (j + 0.5) / PX;
	const lon = xu / 108.2368 - 1.607, lat = 46.549 - yu / 151.9087;
	const tu = (lon - REL.lon0) / (REL.lon1 - REL.lon0), tv = (REL.lat1 - lat) / (REL.lat1 - REL.lat0);
	const k = (j + 1) * (IW + 2) + i + 1;
	E[k] = ech(tu * RW - 0.5, tv * RH - 0.5);
	DINS[k] = ss(0, 0.05, tu) * ss(1, 0.95, tu) * ss(0, 0.07, tv) * ss(1, 0.93, tv);
}
const OR = [237, 176, 51]; // vec3(0.93, 0.69, 0.20) : l'« aur » du fond de l'accueil
const rgba = Buffer.alloc(IW * IH * 4);
for (let j = 0; j < IH; j++) for (let i = 0; i < IW; i++) {
	const k = (j + 1) * (IW + 2) + i + 1, e = E[k], lv = e / 200;
	const dx = (E[k + 1] - E[k - 1]) / 2 / 200, dy = (E[k + IW + 2] - E[k - IW - 2]) / 2 / 200;
	const fw = Math.max((Math.abs(dx) + Math.abs(dy)) * (PX / F0), 1e-4);
	const lm = 1 - ss(0, 1, Math.abs((((lv - 0.5) % 1) + 1) % 1 - 0.5) / fw);
	const lM = 1 - ss(0, 1.4, Math.abs((((lv / 5 - 0.5) % 1) + 1) % 1 - 0.5) / (fw / 5));
	const dens = ss(0.4, 0.1, fw);
	const kc = (lm * 0.1 * dens + lM * 0.2 * ss(1.6, 0.4, fw)) * ss(4, 40, e) * DINS[k];
	const o = (j * IW + i) * 4;
	rgba[o] = OR[0]; rgba[o + 1] = OR[1]; rgba[o + 2] = OR[2];
	rgba[o + 3] = Math.round(Math.min(1, kc * 2.6) * 255); // l'accueil ajoute l'or au fond ; ici une image posée dessus, un peu plus franche
}
const fichierRelief = new URL('relief-or.webp', ICI);
await sharp(rgba, { raw: { width: IW, height: IH, channels: 4 } }).webp({ quality: 70, alphaQuality: 60, effort: 6 }).toFile(fichierRelief.pathname.replace(/^\/(\w:)/, '$1'));
const relief = `<image class="relief" href="__RELIEF__" x="${X0}" y="${Y0}" width="1020" height="624" preserveAspectRatio="none"/>`;

// ——— 3. noms des rivières (P et T ; pas sur téléphone, comme l'accueil) : lettre par lettre, sur l'arc calculé ———
const nomsRius = (prof) => {
	const p = P.profils[prof], u = versU(p.f0);
	return `<g class="rnoms r${prof}">` + p.rius.map((r) => {
		const fs = r1(r.fs / p.f0), lis = r1(3 / p.f0);
		return `<g class="rn" style="font-size:${fs}px;stroke-width:${lis}px">` + r.letras.map((g) => {
			const [x, y] = u(g.x, g.y);
			return `<text transform="translate(${r1(x)} ${r1(y)}) rotate(${r1((g.a * 180) / Math.PI)})">${echap(g.c)}</text>`;
		}).join('') + '</g>';
	}).join('') + '</g>';
};

// ——— 4. villes : les 36 de l'accueil (rangs 1 et 2), point blanc et nom ; classe d<n> = parler (reg-<n+1>) ———
const VILAS = LUOCS.filter((l) => rencDe(l[2]) <= 2);
const villes = (prof) => {
	const p = P.profils[prof], u = versU(p.f0), places = new Map(p.vilas.map((v) => [v.nom, v]));
	return `<g class="villes v${prof}">` + VILAS.map(([lon, lat, nom, , dia, dia2]) => {
		const renc = rencDe(nom), [x, y] = proj(lon, lat), v = places.get(nom);
		const cl = `v d${dia}${dia2 != null ? ' d' + dia2 : ''}${renc === 1 ? ' r1' : ''}`;
		// point : rayon 3,2 px (rang 1) ou 2,2 px à l'ouverture, comme l'accueil
		const pt = `<path style="stroke-width:${r1((renc === 1 ? 6.4 : 4.4) / p.f0)}px" d="M${r1(x)} ${r1(y)}h0"/>`;
		if (!v) return `<g class="${cl}">${pt}</g>`;
		const [tx, ty] = u(v.x, v.y);
		const ancre = v.al === 'left' ? '' : ` text-anchor="${v.al === 'right' ? 'end' : 'middle'}"`;
		return `<g class="${cl}">${pt}<text x="${r1(tx)}" y="${r1(ty)}"${ancre} lang="oc" style="font-size:${r1(v.f / p.f0)}px;stroke-width:${r1((renc === 1 ? 4.5 : 3.2) / p.f0)}px">${echap(nom)}</text></g>`;
	}).join('') + '</g>';
};

// ——— 5. assemblage ———
const retire = (re, quoi) => { const n = (svg.match(re) || []).length; if (!n) throw new Error('introuvable : ' + quoi); svg = svg.replace(re, ''); return n; };
// (si le script a déjà tourné : on repart de la carte sans la couche)
svg = svg.replace(/<image class="relief"[^>]*\/>/, '').replace(/<g class="rius">[\s\S]*?<\/g>/, '').replace(/<g class="etiquetas">[\s\S]*$/, '</svg>');
svg = svg.replace(/<linearGradient id="bord-[\s\S]*?<\/linearGradient>/g, '').replace(/<mask id="bord[\s\S]*?<\/mask>/g, '').replace(' mask="url(#bord)"', '');
svg = svg.replace(/<path class="riu[^"]*"[^>]*\/>/g, '');
if (svg.includes('<g class="noms">')) retire(/<g class="noms">[\s\S]*?<\/g>/, '.noms');
// les villes dessinées dans chaque parler : remplacées par la couche des villes
svg = svg.replace(/(<g class="reg reg-\d"[^>]*>)([\s\S]*?)(<\/g>)/g, (_, a, corps, b) => a + corps.replace(/<circle[^>]*\/>|<text[^>]*>[^<]*<\/text>/g, '') + b);
// relief tout en bas (sous la côte), rivières entre la côte et les étoiles
svg = svg.replace('<g class="geo">', '<g class="geo" mask="url(#bord)">' + relief);
// le masque des bords : 10 % en haut et en bas, 6 % à gauche et à droite (un dégradé dans chaque sens, l'un masquant l'autre)
const grad = (id, x2, y2, e) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="#000"/><stop offset="${e}" stop-color="#fff"/><stop offset="${1 - e}" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>`;
const boite = 'maskUnits="userSpaceOnUse" x="-10" y="-10" width="1020" height="624"';
const rect = (fill, m = '') => `<rect x="-10" y="-10" width="1020" height="624" fill="url(#${fill})"${m}/>`;
svg = svg.replace('</defs>', grad('bord-v', 0, 1, 0.1) + grad('bord-h', 1, 0, 0.06) +
	`<mask id="bord-h0" ${boite}>${rect('bord-h')}</mask><mask id="bord" ${boite}>${rect('bord-v', ' mask="url(#bord-h0)"')}</mask></defs>`);
svg = svg.replace(/(<path class="cote"[^>]*\/>)/, '$1' + rius);
// noms tout en haut : rivières, puis villes
svg = svg.replace('</svg>', '<g class="etiquetas">' + nomsRius('P') + nomsRius('T') + nomsRius('Z') + villes('P') + villes('T') + villes('M') + villes('Z') + '</g></svg>');
writeFileSync(fichierSvg, svg);
const kb = (n) => (n / 1024).toFixed(1) + ' Ko';
console.log('carta.svg :', kb(Buffer.byteLength(svg)), '; relief-or.webp :', kb(readFileSync(fichierRelief).length), `(${IW} × ${IH})`);
