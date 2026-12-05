// Les textes de l'accueil (mêmes clés que l'accueil public, lib/server/elements.js : lecture publiée, filet de
// secours), lus par l'essai du nouvel accueil, qui ne les modifie pas.
import { legirElements } from '#lib/server/elements.js';

export async function load() {
	return { elements: await legirElements('acuelh') };
}
