// L'essai du nouvel accueil (4-5 décembre 2026) est devenu l'accueil : l'ancienne adresse y renvoie (307, provisoire :
// l'adresse d'essai pourra resservir), avec ses réglages d'essai (?t=clair|brun, ?v=premiere|revient, ?reduit=1).
import { redirect } from '@sveltejs/kit';

export function GET({ url }) {
	redirect(307, '/' + url.search);
}
