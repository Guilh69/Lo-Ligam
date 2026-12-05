// La leçon du nouveau parcours : /aprene/<unité>/<leçon>. Seules les leçons qui
// existent s'ouvrent (aujourd'hui l'unité 1, leçons 1 à 4) ; le reste est une 404.
import { error } from '@sveltejs/kit';
import { leconValide } from '#lib/camin/progression.js';

export function load({ params }) {
	if (!leconValide(params.unitat, params.leicon)) error(404, 'Cette leçon n’existe pas.');
	return { unitat: Number(params.unitat), leicon: Number(params.leicon) };
}
