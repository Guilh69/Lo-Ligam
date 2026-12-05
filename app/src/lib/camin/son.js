// Le son d'une phrase du nouveau parcours (lot 1, 2026-12-05). Aucun
// enregistrement n'existe encore : VOTZ (#lib/voix/voix-index.js, réécrit par
// le script de mise au propre des enregistrements, lot 3) est vide, donc
// sonFrasa() renvoie null et le bouton son affiche « Son à venir ». Quand les
// voix arriveront, la clé « camin/<id> » suffira ; rien d'autre à changer.
import { VOTZ } from '#lib/voix/voix-index.js';

/** Le chemin public du son de la phrase, ou null s'il n'est pas encore enregistré. */
export function sonFrasa(id) {
	return VOTZ[`camin/${id}`] ?? null;
}
