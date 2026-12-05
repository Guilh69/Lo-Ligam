// « D'où ça vient ? » d'une phrase du parcours : /aprene/frasa/<identifiant>.
import { error } from '@sveltejs/kit';
import { phraseDe } from '#lib/camin/escenas.js';

export function load({ params }) {
	const phrase = phraseDe(params.id);
	if (!phrase) error(404, 'Cette phrase n’existe pas.');
	return { id: params.id, oc: phrase.oc };
}
