// Le bilan d'une unité : /aprene/<unité>/bilanc. Seules les unités qui ont du contenu s'ouvrent.
import { error } from '@sveltejs/kit';
import { unitatValide } from '#lib/camin/progression.js';

export function load({ params }) {
	if (!unitatValide(params.unitat)) error(404, 'Cette unité n’existe pas.');
	return { unitat: Number(params.unitat) };
}
