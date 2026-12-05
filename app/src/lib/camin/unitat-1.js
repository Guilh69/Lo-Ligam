// L'unité 1 du nouveau parcours : « Saluer », Adieu ! (lot 1, 2026-12-05).
// Source : ordre-A1-proposition.md (base privée, §5 « Unité 1 »), cahier des
// charges revisions/2026-12-05-parcours-lot1.md §4. Rien ici qui ne soit une
// forme vérifiée : l'occitan des phrases est passé par lo Congrès
// (verificar-oc.mjs) le 2026-12-05. Exclues de ce lot, faute de page vue :
// « Cossí vas ? » et « Va plan. ». Aucun personnage nommé.
//
// Format libre, lisible :
//  - frases : les neuf phrases, par identifiant (au carnet : « camin/<id> ») ;
//  - lecons : quatre leçons, chacune une suite d'étapes ; une étape a un
//    « tipe » (escotar, carta, causida, vertat, parelhs, dialòg, traucs) ;
//  - bilan : l'ordre des phrases du « Tu sais dire maintenant » ;
//  - defi : les deux marches du défi (Romain, 04-12).
// Les textes français marquent l'occitan par des astérisques : *Adieu !* se
// rend en lang="oc", sans coupure (voir textes.js, morceaux()).
// Les étapes de jeu portent « choses » : les phrases en jeu, que la page note
// au carnet à chaque réponse.

export const FRASES = {
	adieu: { oc: 'Adieu !', fr: 'Salut !', precision: 'bonjour et au revoir, à qui tu tutoies' },
	'adieu-siatz': { oc: 'Adieu-siatz !', fr: 'Bonjour ! Au revoir !', precision: 'en vouvoyant, ou à plusieurs' },
	'cossi-anatz': { oc: 'Cossí anatz ?', fr: 'Comment allez-vous ?', precision: null },
	'aquo-va-plan': { oc: 'Aquò va plan !', fr: 'Ça va bien !', precision: null },
	merce: { oc: 'Mercé', fr: 'Merci', precision: null },
	'amb-plaser': { oc: 'Amb plaser', fr: 'Avec plaisir', precision: 'la réponse à merci' },
	'a-leu': { oc: 'A lèu !', fr: 'À bientôt !', precision: null },
	'a-deman': { oc: 'A deman !', fr: 'À demain !', precision: null },
	'al-cop-que-ven': { oc: 'Al còp que ven !', fr: 'À la prochaine !', precision: null }
};

/** Les neuf phrases, dans l'ordre du bilan. */
export const BILAN = ['adieu', 'adieu-siatz', 'cossi-anatz', 'aquo-va-plan', 'merce', 'amb-plaser', 'a-leu', 'a-deman', 'al-cop-que-ven'];

/** Les livres cités par les sources (pages imprimées). */
export const LIBRES = {
	ocben: 'Òc-ben !, livre de l’élève',
	insolit: 'Petit dictionnaire insolite de l’occitan et des Occitans'
};

/**
 * « D'où ça vient ? » : les lignes de chaque phrase. Un appel de note (nota)
 * seulement après une affirmation qui n'est pas du vocabulaire de base (choix
 * de Romain, 2026-12-05) ; la note donne le livre et la page.
 */
export const EXPLICACIONS = {
	adieu: {
		lignes: [
			{ texte: '*Adieu* sert à dire bonjour et au revoir, à quelqu’un que tu tutoies.' },
			{ texte: 'À quelqu’un que tu vouvoies, ou à un groupe : *Adieu-siatz*.' },
			{ texte: 'C’est le mot occitan « par excellence ».', nota: 1 },
			{ texte: 'Attention au faux ami : en français standard, *adieu* se dit quand on ne se reverra plus. En occitan, c’est le salut de tous les jours.' }
		],
		notas: { 1: [{ livre: 'insolit', page: 'page 22' }] }
	},
	'adieu-siatz': { lignes: [{ texte: 'À quelqu’un que tu vouvoies, ou à un groupe. Comme *Adieu !*, il sert à dire bonjour et au revoir.' }], notas: {} },
	'cossi-anatz': { lignes: [{ texte: 'Pour demander comment ça va, en vouvoyant, ou à plusieurs personnes.' }], notas: {} },
	'aquo-va-plan': { lignes: [{ texte: 'Pour dire que ça va bien. *Plan* veut dire « bien ».' }], notas: {} },
	merce: { lignes: [{ texte: 'Pour remercier. L’accent sur le *é* montre où appuyer la voix : à la fin.' }], notas: {} },
	'amb-plaser': { lignes: [{ texte: 'La réponse à *Mercé* : « avec plaisir ».' }], notas: {} },
	'a-leu': { lignes: [{ texte: 'Au revoir, à quelqu’un qu’on reverra bientôt. *Lèu* veut dire « bientôt ».' }], notas: {} },
	'a-deman': { lignes: [{ texte: 'À demain. *Deman* veut dire « demain ».' }], notas: {} },
	'al-cop-que-ven': { lignes: [{ texte: 'À la prochaine. Mot à mot : « à la fois qui vient ».' }], notas: {} }
};

/** Les deux rôles de la scène de la leçon 1.4 : sans prénom. */
export const PERSONATGES = {
	voisina: { nom: 'La voisine', costat: 'esquèrra' },
	tu: { nom: 'Toi', costat: 'drecha' }
};

/** Le défi de l'unité : deux marches, à choisir soi-même (échelle d'audace, maquette 5B). */
export const DEFI = {
	parDefaut: 'mot',
	marches: [
		{ id: 'mot', frasa: 'merce', nivel: 'Un petit mot', oc: 'Mercé', texte: 'Dis *Mercé* à quelqu’un aujourd’hui, en payant ou quand on te rend service.' },
		{ id: 'expression', frasa: 'amb-plaser', nivel: 'Une expression', oc: 'Amb plaser', texte: 'Quand on te dit merci, réponds *Amb plaser*.' }
	]
};

export const UNITAT_1 = {
	n: 1,
	fr: 'Saluer',
	oc: 'Adieu !',
	scena: 'Dans la rue ou au marché, tu croises quelqu’un que tu connais, puis une voisine âgée que tu vouvoies.',
	frases: FRASES,
	bilan: BILAN,
	defi: DEFI,
	explicacions: EXPLICACIONS,
	libres: LIBRES,
	lecons: [
		{
			n: 1,
			oc: 'Adieu !',
			fr: 'Saluer',
			etapes: [
				{ tipe: 'escotar', frasa: 'adieu' },
				{
					tipe: 'carta',
					titol: 'Ton accent est bienvenu',
					paras: [
						'Tu as peut-être peur de mal prononcer, ou l’impression que cette langue n’est pas à toi. Ton accent est bienvenu. Tu as le droit de chercher tes mots, et de mélanger avec le français. La honte, en occitan, se dit *vergonha* ; beaucoup l’ont ressentie avant toi.'
					]
				},
				{ tipe: 'escotar', frasa: 'adieu-siatz' },
				{
					tipe: 'carta',
					titol: '*Adieu* ne veut pas dire adieu',
					paras: [
						'En français, *adieu* se dit quand on ne se reverra plus. En occitan, *Adieu !* est le salut de tous les jours : pour dire bonjour comme au revoir.'
					],
					frasaLien: 'adieu'
				},
				{
					tipe: 'causida',
					question: 'Tu croises un ami. Tu lui dis :',
					opcions: [
						{
							oc: 'Adieu-siatz !',
							just: false,
							explic: '*Adieu-siatz !* sert à vouvoyer, ou à saluer plusieurs personnes. Pour un ami : *Adieu !*'
						},
						{ oc: 'Adieu !', just: true, explic: 'Oui : entre amis, on se tutoie.' }
					],
					choses: ['adieu', 'adieu-siatz']
				},
				{
					tipe: 'vertat',
					afirmacion: '*Adieu !* se dit seulement quand on ne se reverra plus.',
					responsa: false,
					explic: 'En occitan, *Adieu !* sert tous les jours, pour dire bonjour comme au revoir.',
					choses: ['adieu']
				},
				{
					tipe: 'causida',
					question: 'Tu entres dans une salle où il y a plusieurs personnes. Tu dis :',
					opcions: [
						{ oc: 'Adieu-siatz !', just: true, explic: 'Oui : *Adieu-siatz !* salue aussi un groupe.' },
						{ oc: 'Adieu !', just: false, explic: '*Adieu !* s’adresse à une seule personne, que tu tutoies.' }
					],
					choses: ['adieu', 'adieu-siatz']
				}
			]
		},
		{
			n: 2,
			oc: 'Cossí anatz ?',
			fr: 'Demander des nouvelles',
			etapes: [
				{ tipe: 'escotar', frasa: 'cossi-anatz' },
				{ tipe: 'escotar', frasa: 'aquo-va-plan' },
				{
					tipe: 'parelhs',
					parelhs: [
						{ oc: 'Adieu !', fr: 'Salut !' },
						{ oc: 'Adieu-siatz !', fr: 'Bonjour (en vouvoyant)' },
						{ oc: 'Cossí anatz ?', fr: 'Comment allez-vous ?' },
						{ oc: 'Aquò va plan !', fr: 'Ça va bien !' }
					],
					choses: ['adieu', 'adieu-siatz', 'cossi-anatz', 'aquo-va-plan']
				},
				{
					tipe: 'causida',
					question: 'On te demande *Cossí anatz ?* Tu réponds :',
					opcions: [
						{ oc: 'Adieu-siatz !', just: false, explic: 'C’est un salut. On te demande comment tu vas : *Aquò va plan !*' },
						{ oc: 'Aquò va plan !', just: true, explic: 'Oui : ça va bien.' }
					],
					choses: ['cossi-anatz', 'aquo-va-plan']
				},
				{
					tipe: 'vertat',
					afirmacion: '*Plan* veut dire « bien ».',
					responsa: true,
					explic: 'Oui : *Aquò va plan !*, ça va bien.',
					choses: ['aquo-va-plan']
				}
			]
		},
		{
			n: 3,
			oc: 'Mercé',
			fr: 'Remercier',
			etapes: [
				{ tipe: 'escotar', frasa: 'merce' },
				{ tipe: 'escotar', frasa: 'amb-plaser' },
				{
					tipe: 'carta',
					titol: 'Où appuyer la voix',
					paras: [
						'Un mot qui finit par une consonne appuie sur sa dernière syllabe : *plaser*, *anatz*. Un mot qui finit par une voyelle appuie d’habitude sur l’avant-dernière ; quand il appuie sur la dernière, un accent le montre : *mercé*, *cossí*, *aquò*.'
					]
				},
				{
					tipe: 'causida',
					question: 'Quelqu’un te dit *Mercé*. Tu réponds :',
					opcions: [
						{ oc: 'Mercé', just: false, explic: 'Tu lui renvoies son merci ! La réponse : *Amb plaser*.' },
						{ oc: 'Amb plaser', just: true, explic: 'Oui : avec plaisir.' },
						{ oc: 'Aquò va plan !', just: false, explic: 'Ça veut dire « ça va bien ». La réponse au merci : *Amb plaser*.' }
					],
					choses: ['merce', 'amb-plaser']
				},
				{
					tipe: 'vertat',
					afirmacion: 'Dans *mercé*, on appuie la voix sur *mer*.',
					responsa: false,
					explic: 'L’accent sur le *é* montre qu’on appuie à la fin : mer-CÉ.',
					choses: ['merce']
				}
			]
		},
		{
			n: 4,
			oc: 'A lèu !',
			fr: 'Dire au revoir',
			etapes: [
				{ tipe: 'escotar', frasa: 'a-leu' },
				{ tipe: 'escotar', frasa: 'a-deman' },
				{ tipe: 'escotar', frasa: 'al-cop-que-ven' },
				{
					tipe: 'parelhs',
					parelhs: [
						{ oc: 'A lèu !', fr: 'À bientôt !' },
						{ oc: 'A deman !', fr: 'À demain !' },
						{ oc: 'Al còp que ven !', fr: 'À la prochaine !' },
						{ oc: 'Mercé', fr: 'Merci' }
					],
					choses: ['a-leu', 'a-deman', 'al-cop-que-ven', 'merce']
				},
				{
					tipe: 'dialòg',
					replicas: [
						{ qui: 'voisina', oc: 'Adieu !', fr: 'Salut !' },
						{ qui: 'tu', oc: 'Adieu-siatz ! Cossí anatz ?', fr: 'Bonjour ! Comment allez-vous ?' },
						{ qui: 'voisina', oc: 'Aquò va plan !', fr: 'Ça va bien !' },
						{ qui: 'tu', oc: 'A deman !', fr: 'À demain !' },
						{ qui: 'voisina', oc: 'A deman !', fr: 'À demain !' }
					],
					nota: 'Elle te tutoie, tu la vouvoies : *Adieu !* d’un côté, *Adieu-siatz !* de l’autre.'
				},
				{
					tipe: 'traucs',
					replicas: [
						{ qui: 'voisina', parts: ['Adieu !'] },
						{ qui: 'tu', parts: [{ trauc: 'Adieu-siatz !' }, ' Cossí anatz ?'] },
						{ qui: 'voisina', parts: ['Aquò va plan !'] },
						{ qui: 'tu', parts: [{ trauc: 'A deman !' }] },
						{ qui: 'voisina', parts: ['A deman !'] }
					],
					// les réponses à choisir : les deux attendues, et deux phrases de l'unité
					tèulas: ['A deman !', 'Mercé', 'Adieu-siatz !', 'A lèu !'],
					explics: {
						'Adieu-siatz !': 'Tu vouvoies la voisine : *Adieu-siatz !* (*Adieu !* est pour celles et ceux que tu tutoies).',
						'A deman !': 'Vous vous reverrez demain : *A deman !* (*deman* veut dire « demain »).'
					},
					choses: ['adieu-siatz', 'a-deman']
				}
			]
		}
	]
};
