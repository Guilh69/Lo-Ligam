// Les marques de l'occitan dans un texte d'exercice (nouveau parcours, lot 1,
// 2026-12-05) : l'occitan est entre astérisques, « *Adieu !* se dit… » ; il
// se rend en lang="oc", sans coupure (voir Marques.svelte). Un texte sans
// astérisque passe tel quel, comme avant : les exemples des gabarits n'en ont pas.
//
// Coupe un texte marqué en morceaux :
// « *Adieu !* se dit… » → [{ t: 'Adieu !', oc: true }, { t: ' se dit…', oc: false }].
// Un nombre impair d'astérisques laisse le dernier morceau en français.
export function morceaux(texte) {
	const parts = String(texte ?? '').split('*');
	const res = [];
	parts.forEach((t, i) => {
		if (t === '') return;
		res.push({ t, oc: i % 2 === 1 && i < parts.length - 1 });
	});
	return res;
}

/** Vrai si le texte porte des marques d'occitan. */
export const aDesMarques = (texte) => typeof texte === 'string' && texte.includes('*');
