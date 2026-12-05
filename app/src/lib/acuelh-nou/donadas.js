// Données de l'accueil (essai du 2026-12-04) qui ne sont pas des textes : ordre des parlers, chiffres et leurs sources,
// rubriques et leurs portes. Les textes sont dans la base (clés acuelh.*, filet lib/data/elements-filet.json),
// modifiables sur place sur l'accueil public, et dans textes.js ; les six langues par Aran, l'occitan vérifié par
// l'API de lo Congrès (scripts/verificar-oc.mjs). Sources des chiffres : maquette, _IA/sources_chiffres.md.
import { VISIO } from '#lib/data/planSite.js';

// Les six parlers, dans l'ordre où la caméra les visite (celui des groupes .reg de carta.svg)
export const PARLARS = ['gascon', 'lengadocian', 'provencal', 'lemosin', 'auvernhat', 'vivaroaupenc'];

// Le bandeau : les deux listes que Romain choisit sur place (acuelh.bandel.causida), comme l'ancien accueil
export const LISTAS_BANDEL = { francitan: 'acuelh.bandel.francitan', roqueta: 'acuelh.bandel' };
export const QUALQUES_MOTS = { oc: 'Qualques mots', fr: 'Quelques mots', es: 'Algunas palabras', en: 'A few words', ca: 'Unes quantes paraules', ar: 'بعض الكلمات' };

// Les chiffres : leur phrase est dans la base (acuelh.nou.xifra.N.lib et .nota), la source reste ici.
// Arabe (Aran, 2026-12-05) : le mot sous le nombre suit le nombre : 3 à 10 au pluriel, 11 et plus au singulier
// (1 et 2 : formes à part). Si 10 devient 11 ou plus, « قرون من الأدب » devient « قرنًا من الأدب ».
export const XIFRAS = [
	{
		environ: true,
		num: '600 000',
		titol: 'Office public de la langue occitane, enquête sociolinguistique 2020 (synthèse)',
		ligam: 'https://www.ofici-occitan.eu/wp-content/uploads/2020/08/Synthese-4-pages-sans-traits-de-coupe.pdf'
	},
	{
		num: '39',
		titol: 'Office public de la langue occitane, projet d’établissement 2025',
		ligam: 'https://www.felco-creo.org/wp-content/uploads/2025/08/20250306_DoC-projet-detablissement-OPLO.pdf'
	},
	{
		num: '10',
		avans: 'édition Lavaud et Machicot (Institut d’études occitanes, 1950) et ',
		titol: 'ARLIMA',
		ligam: 'https://www.arlima.net/ad/boeci.html'
	}
];

// Les rubriques : tuiles numérotées ; le nom des portes vient du plan du site (lib/data/planSite.js). clau : la
// rubrique dans les clés de l'ancien accueil (acuelh.sec.<clau>.titol, acuelh.mondes.<clau>.sota) ; desc : la ligne
// de la page Dintrar (acuelh.nou.porta.<desc>)
export const RUBRICAS = [
	{
		id: 'parla', clau: 'parla', num: '01', c: 'b1', href: '/parla',
		portes: [
			{ oc: 'La carta', href: '/carta', desc: 'carta' },
			{ oc: 'Cultura', href: '/cultura', desc: 'cultura' },
			{ oc: 'Òbras', href: '/obras', desc: 'obras' },
			{ oc: 'Articles', aviat: true, desc: 'articles' },
			{ oc: 'Mèdias', href: '/medias', desc: 'medias' }
		]
	},
	{
		id: 'apren', clau: 'apren', num: '02', c: 'b2', href: '/apren',
		portes: [
			{ oc: 'Lo parcors', href: '/aprene', desc: 'parcors' },
			{ oc: 'Anem !', href: '/anem', sota: true, desc: 'anem' },
			{ oc: 'Jòcs', href: '/apren/jocs', desc: 'jocs' },
			{ oc: 'Mots en imatges', href: '/mots', desc: 'mots' },
			{ oc: 'Remira', href: '/apren/remira', desc: 'remira' },
			{ oc: 'Gramatica', href: '/apren/gramatica', desc: 'gramatica' },
			{ oc: 'Corses en visio', href: VISIO, desc: 'visio' },
			{ oc: 'Ma progression', href: '/compte', desc: 'progression' }
		]
	},
	{
		id: 'amassa', clau: 'viu', num: '03', c: 'b3', href: '/amassa',
		portes: [
			{ oc: 'Grops', href: '/grops', desc: 'grops' },
			{ oc: 'Boita d’idèas', href: '/ideas', desc: 'ideas' }
		]
	}
];
