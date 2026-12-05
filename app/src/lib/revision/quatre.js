// « Quatre per quatre » : seize mots, quatre familles de quatre, façon Connections
// (maquette « Réviser et jouer », 2026-12-05). Pure, testée à part.
//
// Pas de vies : on peut se tromper autant qu'on veut (règle du catalogue des
// exercices : l'erreur ne punit jamais). Quand trois mots sur quatre vont
// ensemble, on le dit (« presque ») : c'est l'indice qui fait chercher.

/** Les groupes doivent être quatre, de quatre mots chacun, sans mot en double. */
export function controlerGroupes(groupes) {
	const erreurs = [];
	if (groupes.length !== 4) erreurs.push(`il faut quatre familles, pas ${groupes.length}`);
	const vus = new Set();
	for (const g of groupes) {
		if (g.mots.length !== 4) erreurs.push(`« ${g.nom} » a ${g.mots.length} mots, il en faut quatre`);
		for (const m of g.mots) {
			if (vus.has(m)) erreurs.push(`« ${m} » est en double`);
			vus.add(m);
		}
	}
	return erreurs;
}

/**
 * Juge quatre mots choisis : { etat: 'juste', groupe } (une famille complète),
 * { etat: 'presque' } (trois mots d'une même famille) ou { etat: 'faux' }.
 */
export function verifierSelection(groupes, selection) {
	if (selection.length !== 4) return { etat: 'incomplet' };
	let meilleur = 0;
	for (const groupe of groupes) {
		const communs = selection.filter((m) => groupe.mots.includes(m)).length;
		if (communs === 4) return { etat: 'juste', groupe };
		meilleur = Math.max(meilleur, communs);
	}
	return { etat: meilleur === 3 ? 'presque' : 'faux' };
}

/** Les mots de la grille, dans un ordre mêlé et stable (même ordre côté serveur et navigateur). */
export function grille(groupes, grana = 11) {
	const tous = groupes.flatMap((g) => g.mots);
	let s = (grana + tous.length * 17) | 0;
	const suivant = () => {
		s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff;
		return s / 0x80000000;
	};
	for (let i = tous.length - 1; i > 0; i -= 1) {
		const j = Math.floor(suivant() * (i + 1));
		[tous[i], tous[j]] = [tous[j], tous[i]];
	}
	return tous;
}
