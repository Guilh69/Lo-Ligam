// Les libellés d'interface du nouveau parcours (lot 1, 2026-12-05) : { oc, fr },
// lus par tria() (#lib/stores/lang.svelte.js, qui retombe sur l'occitan puis le
// français). L'occitan est celui qu'a confirmé lo Congrès le 2026-12-05
// (camin, començar, contunhar, veire, acuèlh, passar, bilanç, audàcia) ; « lo »
// fait planter l'API, mais il est déjà dans les textes validés du site. Un
// libellé dont l'occitan n'est pas confirmé (carnet, bientôt, « volta »…) reste
// en français seul, et les textes longs (accueils, cartes, retours,
// explications, défis) aussi : l'occitan vit dans les phrases.

export const T = {
	camin: { oc: 'Lo camin', fr: 'Le chemin' },
	acuelh: { oc: 'Acuèlh', fr: 'Accueil' },
	començar: { oc: 'Començar', fr: 'Commencer' },
	contunhar: { oc: 'Contunhar', fr: 'Continuer' },
	veireCamin: { oc: 'Veire lo camin', fr: 'Voir le chemin' },
	reprendre: { fr: 'Reprendre' },
	teEnEtaisLa: { fr: 'Tu en étais là' },
	pourCommencer: { fr: 'Pour commencer' },
	douzeScenes: { fr: 'Les douze scènes de l’A1' },
	bientot: { fr: 'Bientôt' },
	carnetDuJour: { fr: 'Le carnet du jour' },
	revoirAccueil: { fr: 'Revoir l’accueil' },
	ancienParcours: { fr: 'L’ancien parcours, aux archives' },
	bilan: { oc: 'Bilanç', fr: 'Bilan' },
	fermerLecon: { fr: 'Quitter la leçon' },
	sonsOn: { fr: 'Couper les sons de l’interface' },
	sonsOff: { fr: 'Remettre les sons de l’interface' },
	sonAVenir: { fr: 'Son à venir' }
};

/**
 * Coupe un texte marqué en morceaux : l'occitan est entre astérisques,
 * « *Adieu !* se dit… » → [{ t: 'Adieu !', oc: true }, { t: ' se dit…', oc: false }].
 * Un nombre impair d'astérisques laisse le dernier morceau en français.
 */
export function morceaux(texte) {
	const parts = String(texte ?? '').split('*');
	const res = [];
	parts.forEach((t, i) => {
		if (t === '') return;
		res.push({ t, oc: i % 2 === 1 && i < parts.length - 1 ? true : false });
	});
	return res;
}

/** Le même texte sans marques : *Adieu !* → « Adieu ! » (pour ce qui s'écrit en texte brut). */
export function sansMarques(texte) {
	return morceaux(texte)
		.map((m) => (m.oc ? `« ${m.t} »` : m.t))
		.join('');
}
