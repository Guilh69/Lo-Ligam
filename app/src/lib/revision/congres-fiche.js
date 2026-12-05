// Ce que la fiche d'un mot montre de lo Congrès (phase 1, 2026-12-05). Pure,
// testée à part. Le composant qui appelle le serveur est `ApercuCongres.svelte`.
//
// Règles tenues (CGU de l'API, relues le 2026-12-05 ; accord de lo Congrès à
// demander par écrit avant l'ouverture au public) :
// - l'API n'est appelée qu'à un clic, jamais en lot, jamais par un robot ;
// - la réponse vit dans l'écran, le temps de la fiche : rien n'est copié ni gardé ;
// - les données sont retraitées (quelques lignes dans la fiche), jamais redonnées en bloc ;
// - la source est nommée : « Lo Congrès » et l'année (jamais son logo).

/**
 * Comment le site se sert des données de lo Congrès.
 * 'direct' : à la demande, au clic, sans rien garder (le seul mode aujourd'hui).
 * 'instantane' : une copie du site mise à jour de temps en temps ; à n'ouvrir qu'avec
 * l'accord écrit de lo Congrès (info@locongres.org). Rien n'est écrit pour ce mode.
 */
export const MODE_CONGRES = 'direct';

const VARIETES = { lengadoc: 'languedocien', gascon: 'gascon', provençal: 'provençal', provencau: 'provençal' };

/** Le libellé d'une variété, tel que l'API la nomme ; vide si elle n'en dit rien. */
export const libelleVariete = (v) => (v ? (VARIETES[String(v).toLowerCase()] ?? String(v)) : '');

/**
 * Les lignes à montrer à partir de la réponse de `/api/congres/cercar` : seulement
 * celles de lo Basic (les autres sources ne sont pas de lo Congrès), six au plus.
 */
export function lireCongres(donnees, max = 6) {
	const lignes = Array.isArray(donnees?.resultats) ? donnees.resultats : [];
	return lignes
		.filter((r) => r && r.font === 'basic' && r.oc)
		.slice(0, max)
		.map((r) => ({ oc: String(r.oc), fr: String(r.fr ?? ''), variete: libelleVariete(r.var) }));
}

/** L'état de lo Basic dans la réponse : 'ok', 'error', ou 'absent' (clé manquante, source non appelée). */
export const etatBasic = (donnees) => donnees?.estats?.basic ?? 'absent';

/** La mention de source, à placer près de ce que lo Congrès a fourni. */
export const creditCongres = (annee = new Date().getFullYear()) => `Source : Lo Congrès, ${annee}`;
