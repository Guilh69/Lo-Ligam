// Recherche dans la bibliothèque des mots (maquette « Réviser et jouer »,
// 2026-12-05). Logique pure, sans navigateur : testée à part.
//
// Règle d'or : on cherche sans se soucier des accents ni de la ponctuation.
// Taper « cossi » doit trouver « Cossí vas ? » ; taper « oc » doit trouver
// « Òc ! ». Le français et l'occitan se cherchent ensemble.

const ACCENTS = /[̀-ͯ]/g;

// Un caractère, ramené à sa forme de comparaison : minuscule, sans accent ;
// tout ce qui n'est ni lettre ni chiffre devient une espace.
function carNorm(car) {
	return car
		.normalize('NFD')
		.replace(ACCENTS, '')
		.toLowerCase()
		.replace(/œ/g, 'oe')
		.replace(/æ/g, 'ae')
		.replace(/[^a-z0-9]/g, ' ');
}

/** La forme de comparaison d'un texte : « Cossí vas ? » devient « cossi vas ». */
export function normaliser(texte) {
	let sortie = '';
	for (const car of String(texte ?? '')) sortie += carNorm(car);
	return sortie.replace(/\s+/g, ' ').trim();
}

const cache = new WeakMap();

// Les champs d'une entrée, normalisés une fois pour toutes.
function champsNormalises(entree, champs) {
	let c = cache.get(entree);
	if (!c) cache.set(entree, (c = {}));
	const cle = champs.join('|');
	return (c[cle] ??= champs.map((champ) => normaliser(entree[champ])));
}

// Le rang d'une entrée pour une requête : 0 = ne convient pas ; plus c'est haut,
// mieux elle convient. Tous les mots tapés doivent se retrouver quelque part.
function rang(champsNorm, mots) {
	let total = 0;
	for (const mot of mots) {
		let meilleur = 0;
		for (const champ of champsNorm) {
			if (!champ.includes(mot)) continue;
			const debutDeMot = champ.startsWith(mot) || champ.includes(' ' + mot);
			meilleur = Math.max(meilleur, champ.startsWith(mot) ? 3 : debutDeMot ? 2 : 1);
		}
		if (!meilleur) return 0;
		total += meilleur;
	}
	return total;
}

/**
 * Les entrées qui répondent à la requête, les mieux classées d'abord (à rang
 * égal, l'ordre de départ est gardé). Requête vide : tout, dans l'ordre.
 */
export function chercher(entrees, requete, champs = ['oc', 'fr']) {
	const mots = normaliser(requete).split(' ').filter(Boolean);
	if (!mots.length) return [...entrees];
	return entrees
		.map((entree, i) => ({ entree, i, r: rang(champsNormalises(entree, champs), mots) }))
		.filter((x) => x.r > 0)
		.sort((a, b) => b.r - a.r || a.i - b.i)
		.map((x) => x.entree);
}

/**
 * Découpe un texte en morceaux { texte, ok } où ok marque ce que la requête a
 * trouvé. Les accents du texte d'origine sont gardés : on surligne « Cossí »
 * quand on a tapé « cossi ».
 */
export function surligner(texte, requete) {
	const original = String(texte ?? '');
	const mots = normaliser(requete).split(' ').filter(Boolean);
	if (!original || !mots.length) return original ? [{ texte: original, ok: false }] : [];

	// la forme normalisée, et pour chaque caractère normalisé sa place dans l'original
	let norm = '';
	const debut = [];
	const fin = [];
	let pos = 0;
	for (const car of original) {
		const n = carNorm(car);
		for (let k = 0; k < n.length; k += 1) {
			norm += n[k];
			debut.push(pos);
			fin.push(pos + car.length);
		}
		pos += car.length;
	}

	const plages = [];
	for (const mot of mots) {
		for (let d = norm.indexOf(mot); d !== -1; d = norm.indexOf(mot, d + 1)) {
			plages.push([debut[d], fin[d + mot.length - 1]]);
		}
	}
	plages.sort((a, b) => a[0] - b[0]);
	const fusion = [];
	for (const p of plages) {
		const dernier = fusion[fusion.length - 1];
		if (dernier && p[0] <= dernier[1]) dernier[1] = Math.max(dernier[1], p[1]);
		else fusion.push([...p]);
	}

	const morceaux = [];
	let curseur = 0;
	for (const [a, b] of fusion) {
		if (a > curseur) morceaux.push({ texte: original.slice(curseur, a), ok: false });
		morceaux.push({ texte: original.slice(a, b), ok: true });
		curseur = b;
	}
	if (curseur < original.length) morceaux.push({ texte: original.slice(curseur), ok: false });
	return morceaux;
}
