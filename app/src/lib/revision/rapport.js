// Le rapport « Réviser et jouer » (2026-12-05) : tout le texte de la page, en
// données, pour que la page reste fine et que `rapport.test.js` puisse vérifier
// que chaque renvoi existe. Textes publics : pas de tirets longs, pas de jargon
// anglais sans explication.
//
// Honnêteté sur les sources : la recherche a été faite par recherche web, sans
// lire chaque page en entier. Chaque source dit donc son niveau (NIVEAUX) ; aucune
// n'est « lue à la source » au sens où l'on aurait lu l'article complet.

export const NIVEAUX = {
	doc: 'Documentation ou texte officiel, vu dans les résultats de recherche',
	resume: 'Résumé de recherche : le lien et un extrait ont été vus, pas l’article entier',
	faible: 'Source faible : presse, blog ou forum, utile pour une idée, pas pour un chiffre'
};

export const RESUME = {
	objectif: 'Donner au cours de Lo Ligam ce qui se fait de mieux ailleurs en répétition, en jeux et en sons, sans toucher à la structure actuelle des modules.',
	constat:
		'Le cursus est solide, mais il enseigne puis passe à la suite. Il manque un lieu où les mots reviennent au bon moment (comme dans Anki), un lieu où l’on retrouve ce qu’on a appris, et des jeux courts qui font revenir chaque jour. Le son est aujourd’hui un détail ; il peut devenir une vraie qualité du site.',
	apports: [
		'Une séance de révision à la Anki, avec la vraie mécanique (FSRS), les quatre notes et le délai écrit sous chaque bouton : essayable dans la section « Réviser ».',
		'Une bibliothèque de tous les mots appris, qu’on cherche sans se soucier des accents, qu’on trie par état et par unité, et qu’on voit aussi d’en haut en rosace.',
		'Trois jeux de mots quotidiens inspirés de Wordle, du Paraulògic et de Connections, adaptés à l’occitan (digraphes, accents).',
		'Un atelier des sons : palette synthétisée sans aucun fichier, réglages communs, équivalent visuel, mesure du niveau réel.'
	]
};

/** Ce qui existe déjà dans le site, et l'écart avec ce qu'on veut. */
export const EXISTANT = [
	{ quoi: 'Le carnet', ou: 'lib/carnet', etat: 'Deux cartes par mot (je reconnais, je produis), planificateur FSRS, un mot est « su » après deux réussites à deux jours différents. Gardé dans le navigateur, rattaché au compte.', ecart: 'Il ne connaît que « réussi » ou « raté » : les quatre notes de FSRS, et donc de vrais délais, ne servent pas.' },
	{ quoi: 'Le parcours (lot 1, 05-12)', ou: 'lib/camin', etat: 'Une révision du jour à deux boutons (« À revoir bientôt », « Je l’avais »), sans score ni série, sur les phrases du nouveau parcours : leurs cartes s’écrivent « camin/… » dans le même carnet. Maquette 4B choisie par Romain le 05-12, apparue sur master pendant ce travail.', ecart: 'Elle ne couvre que les phrases du parcours : pas de bibliothèque de mots, pas de jeu de mots, pas de réglage du son. Cette maquette-ci est à lire comme des pistes à comparer, pas comme un remplacement.' },
	{ quoi: 'Les mots du cursus', ou: 'lib/carnet/choses.js', etat: 'Tirés des encadrés « À retenir » des modules (260 phrases et mots seuls dans 24 des 38 modules, soit environ 440 formes écrites), une seule source.', ecart: 'Aucun endroit pour les parcourir, les chercher, voir leur état.' },
	{ quoi: 'Les jeux', ou: 'lib/jocs', etat: 'La sèrp, les Panièrs, L’intrús, des exercices variés, avec les notes de l’échelle pentatonique.', ecart: 'Pas de jeu quotidien qui crée l’habitude ; pas de jeu de mots à grille.' },
	{ quoi: 'Les sons', ou: 'lib/lesson/sounds.js', etat: 'Un souffle d’air, une note douce, une note grave et brève, l’arpège de fin. Synthétisés, un seul contexte audio.', ecart: 'Pas de réglage commun, pas de sons de gestes, pas de mode silencieux iOS, pas de mesure.' }
];

/** Ce que dit la recherche, et ce que Lo Ligam en retient. `refs` renvoie à SOURCES. */
export const PRINCIPES = [
	{ id: 'p-repeter', titre: 'Répéter, espacer, retrouver, produire', texte: 'Paul Nation (2024) range la répétition, l’espacement, la récupération (retrouver le mot de tête) et la production parmi les principes que la recherche soutient le plus. Le carnet en applique déjà deux ; la séance ajoute l’espacement fin.', refs: ['nation'] },
	{ id: 'p-fsrs', titre: 'FSRS prédit mieux que l’ancienne méthode d’Anki', texte: 'Le banc d’essai des développeurs de FSRS annonce que l’algorithme prédit mieux le rappel que SM-2 pour plus de 99 % des utilisateurs testés (9 999 collections, environ 350 millions de révisions). C’est leur banc d’essai, pas une étude indépendante : on retient surtout qu’Anki l’a adopté, et que Lo Ligam l’emploie déjà.', refs: ['fsrs-bench', 'anki-algo'] },
	{ id: 'p-retention', titre: 'Le rythme est un compromis', texte: 'Viser que 95 % des mots restent en tête demande beaucoup plus de révisions que viser 85 %. Anki propose 90 % par défaut (réglage lu dans sa documentation, non revérifié ici). Lo Ligam le dit en clair (« tranquille, équilibré, soutenu ») au lieu de montrer un pourcentage obscur.', refs: ['fsrs-retention'] },
	{ id: 'p-reprise', titre: 'Recommencer jusqu’à réussir, puis revenir', texte: 'La reprise successive : on s’exerce jusqu’à réussir, et on exige la réussite à chaque séance espacée. C’est exactement ce que fait une carte « en apprentissage » puis « en mémoire longue ».', refs: ['relearning'] },
	{ id: 'p-voix', titre: 'Plusieurs voix valent mieux qu’une', texte: 'Entraîner l’oreille avec plusieurs locuteurs donne un petit bénéfice, mais fiable, par rapport à une seule voix. Les paires minimales en plusieurs voix (J5) en tirent parti, et c’est une raison de plus de recueillir de vraies voix occitanes plutôt qu’une voix de synthèse.', refs: ['hvpt'] },
	{ id: 'p-serie', titre: 'La série qui devient le but', texte: 'Les séries d’affilée déplacent l’attention de l’apprentissage vers la série elle-même. Le site garde sa règle : la série célèbre, elle ne menace jamais (pas de vies, pas de perte punitive). Romain a ouvert la série le 05-12, à cette condition : un cumul qui ne baisse jamais et une série douce.', refs: ['serie'] },
	{ id: 'p-integration', titre: 'Le savoir au cœur du jeu', texte: 'Habgood et Ainsworth montrent qu’un jeu apprend mieux quand le contenu est dans la mécanique même (et non une question posée entre deux niveaux). Les trois jeux de mots n’ont pas de « quiz » à côté : trouver le mot, c’est la leçon.', refs: ['integration'] },
	{ id: 'p-sources', titre: 'Une langue solide vient de ses sources, dans leurs conditions', texte: 'Les conditions d’utilisation des API de lo Congrès autorisent un site à s’en servir en retraitant les données, sans les redonner telles quelles, avec la mention « Lo Congrès » et l’année ; dicodòc réserve la reproduction à l’usage personnel et demande un accord pour un usage public. Lo Ligam interroge donc lo Basic à la demande, n’en garde rien et nomme la source ; une copie mise à jour de temps en temps attend l’accord écrit de lo Congrès, que Romain demandera par courriel. Les livres et les autres sources complètent.', refs: ['cgu-congres', 'drets-dicodoc'] },
	{ id: 'p-jeu-mots', titre: 'Un jeu de mots peut porter une langue', texte: 'Le Paraulògic, en catalan, s’est installé comme rendez-vous quotidien autour d’une langue minorée. Il n’admet que les mots d’un dictionnaire de référence : pour l’occitan, la liste d’un jeu devra venir de Lo Congrès.', refs: ['paraulogic', 'paraulogic-3cat'] }
];

/** Ce qui se fait ailleurs : ce qu'on en prend, ce qu'on laisse. */
export const COMPARATIF = [
	{ nom: 'Anki', mecanique: 'Cartes retournables, quatre notes, délai écrit sous chaque bouton, FSRS depuis les versions récentes.', prendre: 'Les quatre notes avec leur délai, le rythme réglable, la file du jour, les mots têtus.', laisser: 'L’austérité : pas de contexte, pas de jeu, une carte vide de sens si on n’a pas déjà tout compris.', refs: ['anki-algo'] },
	{ nom: 'Duolingo', mecanique: 'Planification par un modèle de mémoire (régression de demi-vie), séries, cours de langues menacées construits avec des communautés.', prendre: 'Le principe : un modèle de mémoire par mot ; la méthode communautaire pour une langue minorée.', laisser: 'Les vies, les classements, la pression de la série.', refs: ['duolingo-hlr', 'duolingo-langues'] },
	{ nom: 'Say Something in Welsh', mecanique: 'Cours à l’oral seulement, on construit des phrases à voix haute, rappel espacé.', prendre: 'L’oral d’abord, déjà un principe du site (le son avant l’écrit).', laisser: 'Rien de mesuré : aucune étude solide trouvée, surtout du discours commercial.', refs: ['welsh'] },
	{ nom: 'LingQ', mecanique: 'Chaque mot a un statut (nouveau, en apprentissage, connu), affiché par des couleurs dans les textes lus.', prendre: 'Trois états lisibles pour la bibliothèque : « Pas vu », « En cours », « Su ». Chacun a aussi un repère de forme, jamais la couleur seule.', laisser: 'Les couleurs seules pour dire l’état.', refs: ['lingq'] },
	{ nom: 'Paraulògic (VilaWeb)', mecanique: 'Sept lettres, une au centre, des mots d’au moins trois lettres ; le « tuti » emploie toutes les lettres.', prendre: 'La ruche, le tuti, le seul rendez-vous quotidien ; pas de compte obligatoire.', laisser: 'La ligue et le classement entre joueurs (règle du site : aucune compétition).', refs: ['paraulogic', 'paraulogic-3cat'] },
	{ nom: 'Wordle en occitan (wordle.global)', mecanique: 'Mot du jour, six essais, couleurs. Un « Waffle » en occitan existe sur ce site.', prendre: 'Le mot du jour identique pour tous, sans serveur.', laisser: 'Un site tiers : nous ne savons pas comment ses listes de mots sont contrôlées (page non lue).', refs: ['wordle-oc'] },
	{ nom: 'Math Garden', mecanique: 'Le niveau de chaque exercice et de chaque élève s’ajuste (un calcul de classement venu des échecs, le système Elo), la vitesse compte dans la note (source non lue : cité de mémoire).', prendre: 'L’idée de déduire la note du résultat ET du temps de réponse (note automatique).', laisser: 'La limite de temps affichée, interdite en A1 dans le site.', refs: [] }
];

/**
 * Les propositions. Familles : R réviser, B bibliothèque, J jeux, S sons, Q qualité.
 * `etat` : « en maquette » (jouable ici), « en croquis » (dessiné), « à étudier ».
 */
export const FAMILLES = {
	R: 'Réviser',
	B: 'Bibliothèque',
	J: 'Jeux',
	S: 'Sons',
	Q: 'Qualité du code et intégration'
};
export const PROPOSITIONS = [
	{ id: 'R1', titre: 'Séance du jour à quatre notes', texte: 'À revoir, Difficile, Bien, Facile, avec le délai de chacune écrit dessous, comme dans Anki.', etat: 'en maquette', ou: 'Séance' },
	{ id: 'R2', titre: 'Note déduite du résultat', texte: 'Quand l’exercice se corrige seul, la note vient de l’exactitude et du coup de pouce ; la vitesse est écartée en unité 1 (règle du site : pas de chrono en A1) ; on peut changer la note avant de continuer. Un choix à quatre réponses ne donne jamais « Facile » : on peut le réussir au hasard.', etat: 'en maquette', ou: 'Séance' },
	{ id: 'R3', titre: 'Trois rythmes', texte: 'Tranquille, équilibré, soutenu : la part de mots qu’on veut garder en tête, dite avec des mots.', etat: 'en maquette', ou: 'Séance' },
	{ id: 'R4', titre: 'Les mots têtus', texte: 'Un mot raté trois fois n’est pas répété à l’identique : on propose une autre entrée (le dessin, une phrase, une astuce à soi) et on met en pause un mot voisin qui le brouille.', etat: 'en croquis', ou: 'Séance' },
	{ id: 'R5', titre: 'Prévision à 14 jours, aucun retard', texte: 'Un petit histogramme des cartes à venir ; en reprenant après une absence, les cartes se présentent sans « dette » qui s’accumule.', etat: 'en croquis', ou: 'Séance' },
	{ id: 'R6', titre: 'Deux sens, deux façons de répondre', texte: 'Reconnaître (choisir le sens) puis produire (écrire le mot), déjà dans le carnet ; la séance les montre dans l’ordre naturel.', etat: 'en maquette', ou: 'Séance' },
	{ id: 'R7', titre: 'Cartes à trous dans les phrases', texte: 'Un mot manquant dans une phrase du dialogue, plutôt qu’un mot nu : le contexte aide à retenir.', etat: 'à étudier', ou: '' },
	{ id: 'R8', titre: 'Export vers Anki', texte: 'Pour qui a déjà Anki : exporter ses mots en paquet .apkg (le fichier d’échange d’Anki). Des bibliothèques en JavaScript (le langage du navigateur) existent ; aucun test fait ici.', etat: 'à étudier', ou: '' },
	{ id: 'R9', titre: 'Paramètres personnels de mémoire', texte: 'Après quelques centaines de révisions, ajuster les paramètres de FSRS à la mémoire de la personne (un petit module d’apprentissage en WebAssembly, un format qui fait tourner du code très rapide dans le navigateur). Utile bien plus tard.', etat: 'à étudier', ou: '' },

	{ id: 'R10', titre: 'Cumul et série douce', texte: 'Un cumul qui ne baisse jamais (jours d’étude, mots sus, la rosace qui se remplit) et, à côté, une série douce : affichée seulement quand elle monte, avec deux jours de repos offerts par semaine, qui disparaît sans message quand elle s’arrête. Les scores ne comptent que des gains : jamais de pourcentage d’erreurs, de classement, de vies ni de chronomètre. Branché le 05-12 dans le Carnet du jour du parcours (/aprene/revision) ; les jours d’étude restent sur l’appareil, la base ne les connaît pas.', etat: 'en ligne', ou: 'Carnet du jour du parcours' },
	{ id: 'B1', titre: 'Recherche sans souci des accents', texte: '« cossi » trouve « Cossí », « fenestra » trouve « fenèstra » ; le mot trouvé est surligné avec ses vrais accents ; on cherche en occitan comme en français.', etat: 'en maquette', ou: 'Bibliothèque' },
	{ id: 'B2', titre: 'Filtres : état et unité', texte: 'Pas vu, en cours, su ; unité 1 à 8 ; les deux ensemble. Un nombre de mots à jour, annoncé aux lecteurs d’écran.', etat: 'en maquette', ou: 'Bibliothèque' },
	{ id: 'B3', titre: 'La rosace des mots', texte: 'Un point par mot, rangés comme les graines d’un tournesol (angle d’or) : le dessin reste rond, chaque mot garde sa place tant que la liste ne change pas, ce qu’on a appris se voit d’un coup d’œil. Depuis la phase 1, du plus ancien (au centre) au plus récent (au bord), chaque unité à sa couleur ; plein = su, demi = en cours, vide = pas vu ; on touche un point pour ouvrir sa fiche.', etat: 'en maquette', ou: 'Bibliothèque' },
	{ id: 'B4', titre: 'Fiche d’un mot', texte: 'Le mot, les phrases du cours où il apparaît (il y est surligné), les unités où on le rencontre, son état (le plus avancé de ses phrases), les mots qu’on croise avec lui. Son sens n’est donné que lorsque le cours le donne seul : aucun sens n’est inventé mot à mot. Plus tard : le son, « Réviser ce mot ».', etat: 'en maquette', ou: 'Bibliothèque' },
	{ id: 'B5', titre: 'Mes mots à moi', texte: 'Ajouter un mot rencontré hors cours (une conversation, une enseigne), avec une carte de révision. Vérifié par l’API de lo Congrès avant d’entrer.', etat: 'à étudier', ou: '' },
	{ id: 'B6', titre: 'Lien vers le dictionnaire', texte: 'Depuis la fiche : un lien vers dicodòc, le dictionnaire de lo Congrès, que chacun consulte lui-même ; et, pour l’administrateur seulement, un bouton qui interroge lo Basic à la demande, nomme la source et ne garde rien. Conjugaison, synonymes, exemples avec audio : à étudier, avec l’accord de lo Congrès.', etat: 'en maquette', ou: 'Bibliothèque' },

	{ id: 'J1', titre: 'Lo Mot', texte: 'Le mot du jour, six essais. Les digraphes lh, nh, ch, tz comptent pour une case ; les accents ne sont pas obligatoires et la case juste montre la bonne lettre accentuée.', etat: 'en maquette', ou: 'Jeux' },
	{ id: 'J2', titre: 'Las sèt letras', texte: 'La ruche : sept lettres, une au centre, et un mot bonus quand il emploie les sept (le « tuti » du Paraulògic). Pas de classement ; un seul compteur, le sien.', etat: 'en maquette', ou: 'Jeux' },
	{ id: 'J3', titre: 'Quatre per quatre', texte: 'Seize mots, quatre familles. Pas de vies : on peut se tromper autant qu’on veut ; trois sur quatre, et on le dit.', etat: 'en maquette', ou: 'Jeux' },
	{ id: 'J4', titre: 'Dictée avec clavier occitan', texte: 'On écoute, on écrit ; une rangée de touches pour à, è, é, í, ò, ó, ú, ç, ï. Correction qui montre l’accent oublié sans punir.', etat: 'en croquis', ou: 'Croquis' },
	{ id: 'J5', titre: 'Paires minimales, plusieurs voix', texte: 'Deux mots qui ne diffèrent que par un son ; on entend la même paire par plusieurs locuteurs. Demande de vraies voix.', etat: 'en croquis', ou: 'Croquis' },
	{ id: 'J6', titre: 'Dialogue à choix', texte: 'Un échange en occitan où chaque réponse mène ailleurs, avec le retour qui explique. Peut s’écrire avec ink, un langage ouvert pour les récits à embranchements.', etat: 'en croquis', ou: 'Croquis' },
	{ id: 'J7', titre: 'Le défi de la semaine, à plusieurs', texte: 'Dix mots pour tout un groupe, un compteur commun, aucun classement individuel.', etat: 'en croquis', ou: 'Croquis' },
	{ id: 'J8', titre: 'Répète et compare', texte: 'On écoute, on se réenregistre, on réécoute côte à côte. L’enregistrement reste sur l’appareil. Aucune étude d’ensemble trouvée sur l’effet : à tester avec de vraies personnes.', etat: 'en croquis', ou: 'Croquis' },
	{ id: 'J9', titre: 'Mots croisés et mots mêlés par thème', texte: 'Des grilles construites à partir des mêmes thèmes que les Panièrs. Un « Waffle » occitan existe déjà ailleurs.', etat: 'à étudier', ou: '' },
	{ id: 'J10', titre: 'Devine le village', texte: 'À partir d’un nom de lieu occitan et de sa carte, retrouver la commune (toponymes vérifiés).', etat: 'à étudier', ou: '' },
	{ id: 'J11', titre: 'Le mot caché dans le dessin', texte: 'Les dessins de Remira, un mot à retrouver parmi quelques-uns.', etat: 'à étudier', ou: '' },
	{ id: 'J12', titre: 'Chanter pour apprendre', texte: 'Un texte à trous sur une chanson en occitan, comme les sites de paroles à compléter. Les droits des chansons sont à régler d’abord.', etat: 'à étudier', ou: '' },

	{ id: 'S1', titre: 'Une palette sans aucun fichier', texte: 'Tous les sons sont fabriqués par le navigateur (bois, papier, pose, céramique, cloche, notes). Rien à télécharger : c’est le plus sobre.', etat: 'en maquette', ou: 'Atelier des sons' },
	{ id: 'S2', titre: 'Réglages communs', texte: 'Son coupé, volume, mode discret, équivalent visuel : un seul jeu pour tout le site, gardé sur l’appareil.', etat: 'en maquette', ou: 'Atelier des sons' },
	{ id: 'S3', titre: 'Équivalent visuel de chaque son', texte: 'Une pulsation à chaque événement sonore, pour celles et ceux qui n’entendent pas ou ont coupé le son.', etat: 'en maquette', ou: 'Atelier des sons' },
	{ id: 'S4', titre: 'L’échelle des bonnes réponses', texte: 'Cinq notes qui montent à chaque bonne réponse d’affilée (on garde la gamme déjà validée à l’oreille par Romain).', etat: 'en maquette', ou: 'Atelier des sons' },
	{ id: 'S5', titre: 'Un son par note de révision', texte: 'Du grave pour « À revoir » au clair pour « Facile » : on sait ce qu’on a noté sans lire.', etat: 'en maquette', ou: 'Atelier des sons' },
	{ id: 'S6', titre: 'Ambiances discrètes', texte: 'Cigales, vent, fontaine, jamais lancées seules, éteintes dès que le son est coupé.', etat: 'en maquette', ou: 'Atelier des sons' },
	{ id: 'S7', titre: 'Téléphone en mode silencieux', texte: 'Sur iPhone, le commutateur silencieux coupe le son du navigateur ; la demande « lecture media » du navigateur peut le contourner, mais sa fiabilité a varié d’une version d’iOS à l’autre. La vibration n’existe pas sur iPhone.', etat: 'en maquette', ou: 'Atelier des sons' },
	{ id: 'S8', titre: 'Mesurer, pas supposer', texte: 'Le niveau de sortie est lu sur la vraie sortie audio et affiché en décibels : une preuve que le son sort, et qu’il ne sature pas. Mesuré sur un ordinateur le 5 décembre 2026 : de -27 dB pour le frottement de papier à -12 dB pour la cloche, donc jamais près de la saturation.', etat: 'en maquette', ou: 'Atelier des sons' },
	{ id: 'S9', titre: 'Sons enregistrés (écarté)', texte: 'Des enregistrements réels (sources libres de droits) seraient plus riches, mais pèsent, demandent des licences à suivre, et le format audio Opus n’est pas lu de la même façon par tous les navigateurs (à vérifier avant de s’y fier). À garder pour de vraies voix occitanes, pas pour les bruits.', etat: 'à étudier', ou: '' },

	{ id: 'Q1', titre: 'Un noyau pur, des écrans fins', texte: 'Toute la logique (notes, recherche, jeux) vit dans de petits modules sans écran, testés à part ; les écrans ne font que montrer.', etat: 'en maquette', ou: 'Code' },
	{ id: 'Q2', titre: 'Chaque règle testée', texte: 'Les règles de la maquette ont leurs essais automatiques ; le rapport en vérifie même les renvois.', etat: 'en maquette', ou: 'Code' },
	{ id: 'Q3', titre: 'Un garde-fou pour l’occitan', texte: 'Aucun mot de la maquette n’est nouveau : chacun se retrouve dans les modules du site, donc déjà vérifié ; un essai le contrôle.', etat: 'en maquette', ou: 'Code' },
	{ id: 'Q4', titre: 'Charger après l’affichage', texte: 'Les mots des modules ne se chargent qu’une fois la page affichée, dans un morceau à part (environ 178 Ko compressés) : la page s’ouvre vite, mais ce morceau part dès l’ouverture. Charger seulement à la demande reste à faire.', etat: 'en maquette', ou: 'Code' },
	{ id: 'Q5', titre: 'Clavier, lecteurs d’écran, mouvement réduit', texte: 'Tout se fait au clavier ; les annonces passent par des zones vivantes ; les animations s’arrêtent si on le demande ; les cibles font au moins 24 pixels (le minimum exigé), 38 pour les puces ; la taille de 44 reste à viser.', etat: 'en maquette', ou: 'Code' },
	{ id: 'Q6', titre: 'Aucun glisser-déposer obligatoire', texte: 'La règle WCAG 2.2 sur les gestes de glisser demande une autre façon de faire : tout est ici au simple clic.', etat: 'en maquette', ou: 'Code' },
	{ id: 'Q7', titre: 'Un stockage qui ne s’efface pas', texte: 'Safari peut effacer les données d’un site après sept jours sans visite ; demander un stockage « persistant » et rattacher au compte limite la perte. À traiter avant d’ouvrir la séance au public.', etat: 'à étudier', ou: '' },
	{ id: 'Q8', titre: 'Une seule source de vérité', texte: 'La bibliothèque lit l’état des mots dans le carnet, sans le doubler. Dans la maquette, l’état est simulé ou lu sans écriture.', etat: 'en maquette', ou: 'Bibliothèque' },
	{ id: 'Q9', titre: 'Un numéro de version du carnet', texte: 'Le jour où le carnet garde les quatre notes, une version distincte permet de migrer les anciens carnets sans rien perdre.', etat: 'à étudier', ou: '' },
	{ id: 'Q10', titre: 'Journaliser pour régler', texte: 'Les seuils de la note déduite (3 s, 10 s) sont posés « à l’oreille » : il faut les ajuster sur des séances réelles, sans identifier personne.', etat: 'à étudier', ou: '' },
	{ id: 'Q11', titre: 'Essais d’écrans dans un vrai navigateur', texte: 'Un mode de test de Vitest (l’outil d’essais automatiques du projet) permet d’essayer les composants dans un navigateur ; il demande une installation à part.', etat: 'à étudier', ou: '' },
	{ id: 'Q12', titre: 'Une marque pour chaque état', texte: 'Plein, demi, creux dans la bibliothèque ; point, demi-point, pointillés dans Lo Mot : jamais la couleur seule.', etat: 'en maquette', ou: 'Bibliothèque' }
];

/** La feuille de route proposée, par phases ; `items` renvoie à PROPOSITIONS. */
export const ROADMAP = [
	{ phase: 'Phase 1', titre: 'Brancher la bibliothèque sur le vrai carnet, enrichir la révision du jour du parcours', duree: '1 à 2 séances de travail', modele: 'Opus 5.5', effort: 'élevé', items: ['R1', 'R2', 'R5', 'R6', 'R10', 'B1', 'B2', 'B4', 'Q8', 'Q9'], avancement: 'Commencée le 05-12 : la bibliothèque lit le carnet, a un niveau « Mots » (les formes écrites des phrases) à côté des phrases, une fiche de mot, une rosace par unité et un bouton lo Congrès à la demande. Reste : la révision du jour du parcours (prévision à 14 jours, deux sens, note déduite, cumul et série douce) ; les rythmes et les mots têtus sont en phase 4.', livrable: 'Une page « Mes mots » qui lit le carnet (cartes anciennes et cartes « camin/… »), et la révision du jour du parcours enrichie de la prévision à 14 jours, des deux sens et du cumul avec série douce ; ses deux boutons restent la façon de noter par défaut.' },
	{ phase: 'Phase 2', titre: 'Un son commun partout', duree: '1 séance', modele: 'Sonnet 5.5', effort: 'moyen', items: ['S1', 'S2', 'S3', 'S4', 'S5', 'S7', 'S8'], livrable: 'La palette et les réglages remplacent les sons dispersés ; le niveau réel est mesuré.' },
	{ phase: 'Phase 3', titre: 'Les trois jeux de mots, avec de vraies listes', duree: '2 séances', modele: 'Sonnet 5.5', effort: 'moyen', items: ['J1', 'J2', 'J3', 'Q3'], livrable: 'Lo Mot, Las sèt letras et Quatre per quatre en ligne, les listes vérifiées par l’API de lo Congrès (à lancer depuis l’ordinateur de Romain, la clé n’est pas dans la maquette).' },
	{ phase: 'Phase 4', titre: 'Le reste de la révision et de la bibliothèque', duree: '2 à 3 séances', modele: 'Sonnet 5.5, Opus 5.5 pour R4', effort: 'moyen', items: ['R3', 'R4', 'B3', 'B5', 'B6', 'Q7'], livrable: 'Rythmes, mots têtus, rosace, mots à soi, lien vers le dictionnaire, stockage durable.' },
	{ phase: 'Phase 5', titre: 'Jeux d’oral et récits', duree: 'selon les voix disponibles', modele: 'Opus 5.5', effort: 'élevé', items: ['J4', 'J5', 'J6', 'J7', 'J8'], livrable: 'Dictée, paires minimales, dialogue à choix, défi collectif, répète et compare : demandent de vraies voix, donc Romain et son réseau.' }
];

/** Les décisions de Romain. Une à la fois dans la discussion ; toutes ici, pour mémoire. */
export const DECISIONS = [
	{ id: 'D1', question: 'Par quoi commencer ?', tranche: 'Romain, le 05-12 : « on avance avec le plus logique », c’est la phase 1, dans le respect de lo Congrès (voir la source « cgu-congres »). Il écrira à lo Congrès avant l’ouverture au public.', conseil: 'La phase 1 : la séance et la bibliothèque, parce que tout le reste (jeux, sons) prend sa valeur quand les mots reviennent au bon moment.', options: [
		{ nom: 'Séance et bibliothèque sur le vrai carnet', effet: 'Le plus utile aux élèves ; touche aux données, donc le plus délicat.' },
		{ nom: 'Les sons d’abord', effet: 'Le plus rapide, sans risque, et la qualité se sent partout ; aucun nouveau contenu.' },
		{ nom: 'Les jeux de mots d’abord', effet: 'Le plus visible et le plus plaisant ; demande de vraies listes vérifiées.' }
	] },
	{ id: 'D2', question: 'La façon de noter par défaut', conseil: 'Les deux boutons du Carnet du jour (déjà choisis par Romain pour le parcours) par défaut ; la note corrigée ou les quatre notes en réglage pour qui connaît Anki.', options: [
		{ nom: 'Deux boutons, comme le Carnet du jour', effet: 'Choisi par Romain le 05-12 pour le parcours : le plus simple, sans score ni série ; deux délais seulement.' },
		{ nom: 'Automatique, modifiable', effet: 'Zéro réflexion pour l’élève ; la note peut se tromper, d’où la possibilité de la changer.' },
		{ nom: 'À la Anki, on se note soi-même', effet: 'Plus fidèle à la méthode, mais demande de savoir s’évaluer.' }
	] },
	{ id: 'D3', question: 'Les digraphes dans Lo Mot', conseil: 'Une case pour lh, nh, ch, tz : c’est un seul son, et les listes de mots de cinq cases restent honnêtes.', options: [
		{ nom: 'Une case par digraphe', effet: '« solelh » tient en cinq cases ; plus fidèle à l’oral.' },
		{ nom: 'Une case par lettre', effet: 'Plus simple à programmer ; « solelh » en demande six.' }
	] },
	{ id: 'D4', question: 'Le rythme par défaut', conseil: 'Équilibré, 90 % : c’est le réglage d’Anki, et on l’explique en mots.', options: [
		{ nom: 'Équilibré (90 %)', effet: 'Un compromis connu.' },
		{ nom: 'Tranquille (85 %)', effet: 'Moins de révisions, plus d’oublis : pour les débutants fragiles.' }
	] },
	{ id: 'D5', question: 'Compter sans culpabiliser', tranche: 'Romain, le 05-12 : option B, un cumul qui ne baisse jamais plus une série douce (affichée seulement quand elle monte, deux jours de repos offerts par semaine, aucun message quand elle s’arrête) ; des scores qui ne comptent que des gains. Cela rouvre le « ni score, ni série » du Carnet du jour : branché là le 05-12 (R10), pas dans la maquette.', conseil: 'Le cumul seul (A) : il n’y a rien à perdre ; la série douce vient en plus si on la voit bien vécue.', options: [
		{ nom: 'Un cumul qui ne baisse jamais', effet: 'Jours d’étude et mots sus, la rosace se remplit : aucune peur de casser quoi que ce soit, même après une longue absence.' },
		{ nom: 'Le cumul plus une série douce', effet: 'Plus de rythme visible ; elle n’apparaît que si elle monte, avec deux repos offerts par semaine, et s’efface sans message. Le risque de pression reste faible mais n’est pas nul.' }
	] }
];

/**
 * Les sources. `niveau` renvoie à NIVEAUX ; `url` peut manquer (le lien n'a pas
 * été gardé) : on le dit plutôt que d'en inventer un.
 */
export const SOURCES = [
	{ id: 'cgu-congres', titre: 'Conditions générales d’utilisation des API de lo Congrès', url: 'https://api.locongres.org/cgu.php', niveau: 'doc', retenu: 'Usage dans un site permis si les données sont retraitées et intégrées, jamais redonnées telles quelles ; ni robot ni extraction par les utilisateurs ; mention « Lo Congrès » et année obligatoires, logo interdit ; copie et stockage soumis à leurs conditions.' },
	{ id: 'drets-dicodoc', titre: 'Droits d’utilisation de dicodòc', url: 'https://dicodoc.eu/oc/drets-d-utilizacion', niveau: 'doc', retenu: 'Reproduction réservée à l’usage personnel, accès par l’interface du site seulement, accord de l’institution pour un usage public ; certaines rubriques ont leur propre licence.' },
	{ id: 'anki-algo', titre: 'Anki, quel algorithme de répétition espacée', url: 'https://docs.ankiweb.net/faqs/what-spaced-repetition-algorithm', niveau: 'doc', retenu: 'Anki propose FSRS en plus de SM-2.' },
	{ id: 'fsrs-bench', titre: 'Banc d’essai des algorithmes de répétition espacée', url: 'https://expertium.github.io/Benchmark.html', niveau: 'resume', retenu: 'FSRS plus précis que SM-2 pour plus de 99 % des utilisateurs testés (le chiffre exact change avec les versions) ; 9 999 collections, environ 350 millions de révisions.' },
	{ id: 'fsrs-retention', titre: 'La rétention optimale (wiki de FSRS)', url: 'https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-optimal-retention', niveau: 'doc', retenu: 'Le rythme visé est un compromis entre le nombre de révisions et les oublis.' },
	{ id: 'ts-fsrs', titre: 'ts-fsrs, planificateur FSRS en TypeScript', url: 'https://open-spaced-repetition.github.io/ts-fsrs', niveau: 'doc', retenu: 'La bibliothèque déjà utilisée par le carnet.' },
	{ id: 'fsrs-browser', titre: 'fsrs-browser, apprentissage des paramètres dans le navigateur', url: 'https://github.com/open-spaced-repetition/fsrs-browser', niveau: 'doc', retenu: 'Existe ; demande une construction particulière. Aucun exemple trouvé qui l’associe à ts-fsrs.' },
	{ id: 'nation', titre: 'Nation (2024), Repenser les principes de l’apprentissage du vocabulaire', url: 'https://mdpi.com/2226-471X/9/5/160', niveau: 'resume', retenu: 'Répétition, espacement, récupération et production comme principes bien soutenus.' },
	{ id: 'relearning', titre: 'La reprise successive (revue en sciences de l’apprentissage)', url: 'https://journals.sagepub.com/doi/full/10.1177/09637214221100484', niveau: 'resume', retenu: 'S’exercer jusqu’à réussir, puis exiger la réussite à chaque séance espacée. Aucune méta-analyse trouvée avec un effet chiffré pour le vocabulaire.' },
	{ id: 'duolingo-hlr', titre: 'Duolingo, comment nous apprenons comment vous apprenez', url: 'https://blog.duolingo.com/how-we-learn-how-you-learn', niveau: 'faible', retenu: 'Régression de demi-vie : un modèle de mémoire par mot ; selon le blog de l’entreprise, une erreur presque moitié moindre que l’ancien système à boîtes.' },
	{ id: 'duolingo-langues', titre: 'Duolingo et les langues menacées', url: 'https://amp.cnn.com/cnn/2019/10/04/tech/duolingo-endangered-languages-intl-hnk', niveau: 'faible', retenu: 'Cours de langues menacées construits avec des communautés de locuteurs.' },
	{ id: 'hvpt', titre: 'Entraînement à plusieurs locuteurs, variabilité faible ou forte', url: 'https://www.cambridge.org/core/journals/applied-psycholinguistics/article/comparing-lower-and-higher-variability-multitalker-perceptual-training/2755FEDEFB74EC4A3DD83011015BCB97', niveau: 'resume', retenu: 'Un petit bénéfice fiable des plusieurs voix ; l’effet n’est pas le même dans toutes les études.' },
	{ id: 'serie', titre: 'Streak creep : quand les séries se retournent contre l’usage', url: 'https://thedecisionlab.com/insights/consumer-insights/streak-creep-the-perils-of-too-much-gamification', niveau: 'faible', retenu: 'Les séries peuvent déplacer la motivation de l’apprentissage vers la série ; preuves surtout qualitatives.' },
	{ id: 'integration', titre: 'Habgood et Ainsworth (2011), intégration intrinsèque du contenu dans le jeu', url: 'https://doi.org/10.1080/10508406.2010.508029', niveau: 'faible', retenu: 'Le contenu éducatif dans la mécanique même du jeu apprend mieux que placé à côté.' },
	{ id: 'paraulogic', titre: 'Paraulògic (VilaWeb)', url: 'https://www.vilaweb.cat/paraulogic/', niveau: 'faible', retenu: 'Jeu de la ruche en catalan, publié par VilaWeb ; mots du dictionnaire de l’Institut d’Estudis Catalans.' },
	{ id: 'paraulogic-3cat', titre: 'Paraulògic, le jeu addictif (3Cat)', url: 'https://www.3cat.cat/3catinfo/paraulogic-el-joc-addictiu-que-planteja-un-repte-linguistic-diari/noticia/3136925/', niveau: 'faible', retenu: 'Inspiré du Spelling Bee du New York Times ; le tuti emploie toutes les lettres.' },
	{ id: 'wordle-oc', titre: 'Waffle en occitan (wordle.global)', url: 'https://wordle.global/oc/waffle', niveau: 'faible', retenu: 'Un jeu de mots existe déjà en occitan sur ce site, qui se décrit lui-même ; non vérifié par une source extérieure.' },
	{ id: 'lingq', titre: 'LingQ, comment fonctionnent les statuts', url: 'https://forum.lingq.com/t/how-lingq-statuses-work/6841', niveau: 'faible', retenu: 'Statuts de 1 à 4, nouveau, en apprentissage, connu ; couleurs dans les textes.' },
	{ id: 'welsh', titre: 'Say Something in Welsh, la micro-immersion', url: 'https://nation.cymru/feature/how-micro-immersion-can-help-you-become-a-welsh-speaker', niveau: 'faible', retenu: 'Méthode orale ; aucune étude évaluée trouvée, surtout des avis et du discours de l’éditeur.' },
	{ id: 'webkit-silence', titre: 'WebKit, le commutateur silencieux coupe Web Audio (l’outil du navigateur qui fabrique les sons)', url: 'https://bugs.webkit.org/show_bug.cgi?id=252746', niveau: 'doc', retenu: 'Signalement d’un son du navigateur coupé par le commutateur silencieux.' },
	{ id: 'audio-session', titre: 'Audio Session (W3C)', url: 'https://www.w3.org/TR/audio-session/', niveau: 'doc', retenu: 'Régler le type à « playback » est la façon documentée de garder le son ; la fiabilité a varié selon les versions d’iOS.' },
	{ id: 'wcag-glisser', titre: 'WCAG 2.2, 2.5.7 gestes de glisser', url: 'https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements', niveau: 'doc', retenu: 'Toute action de glisser doit avoir une alternative à un seul pointeur.' },
	{ id: 'wcag-cible', titre: 'WCAG 2.2, 2.5.8 taille des cibles', url: 'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html', niveau: 'doc', retenu: 'Cibles d’au moins 24 par 24 pixels (niveau AA).' },
	{ id: 'safari-sept-jours', titre: 'Safari efface les données locales après sept jours', url: 'https://www.itnews.com.au/news/apple-cops-flak-for-deleting-local-browser-storage-after-7-days-539833', niveau: 'faible', retenu: 'Le plafond de sept jours visait le stockage écrit par les scripts ; les applications ajoutées à l’écran d’accueil ont leur propre compteur. Sources de 2020 à 2024 : à revérifier.' },
	{ id: 'mdn-stockage', titre: 'MDN, quotas et expulsion du stockage', url: 'https://developer.mozilla.org/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria', niveau: 'doc', retenu: 'Le stockage peut être demandé « persistant » pour ne pas être expulsé en cas de manque de place.' },
	{ id: 'ink', titre: 'ink, le langage de récits à embranchements d’inkle', url: 'https://github.com/inkle/ink', niveau: 'doc', retenu: 'Licence MIT ; un moteur JavaScript communautaire (inkjs) existe, souvent une version en retard.' },
	{ id: 'freesound', titre: 'Freesound, questions sur les licences', url: 'https://www.freesound.org/help/faq', niveau: 'doc', retenu: 'Trois licences possibles (zéro, attribution, attribution non commerciale), chaque son a la sienne.' },
	{ id: 'aina-tts', titre: 'Projet Aina, voix de synthèse en catalan', url: 'https://huggingface.co/projecte-aina/matxa-tts-cat-multiaccent', niveau: 'doc', retenu: 'Voix catalanes ouvertes ; aucune voix occitane publiée trouvée (l’aranais était en préparation).' }
];

export const LIMITES = [
	'Les cartes du parcours qui n’ont pas de phrase dans les modules (par exemple « aquo-va-plan », « amb-plaser ») n’apparaissent pas dans la bibliothèque : elle ne montre que les phrases des modules. Une carte « camin/merce » (« Mercé ») donne son état à la phrase « Mercés ! · Plan mercés ! », qui porte le même identifiant avec un autre texte : à démêler quand le parcours et les modules se rejoindront.',
	'Dans la rosace, quelques couleurs d’unité ont un contraste de 2 à 3 contre le fond (l’unité 6 en clair, plusieurs en sombre). Elle est décorative : plein, demi et vide disent l’état, et la liste dit la même chose avec des mots. À regarder par Romain.',
	'La bibliothèque indexe les formes écrites des 260 phrases du cours (environ 440 mots) : elle ne sait pas regrouper « parlam » et « parlar », ni donner le sens d’un mot que le cours ne traduit pas seul. Les remarques « d’après les livres » (grammaire, dictionnaire) ne viendront que de textes réellement lus, jamais de mémoire.',
	'Le bloc « Chez lo Congrès » interroge lo Basic à chaque clic, sans rien garder, et n’est ouvert qu’à l’administrateur. Ouvrir ce bloc au public, ou garder une copie du site mise à jour de temps en temps, attend l’accord écrit de lo Congrès. La lecture des conditions d’utilisation est celle d’un non-juriste : la formule sur la copie « à des fins autres que celles prévues » est ambiguë, d’où le courriel.',
	'Aucun mot occitan nouveau n’a été écrit : la clé de l’API de lo Congrès n’est pas disponible dans cette séance. Toutes les listes viennent de mots déjà présents dans les modules, et un essai le vérifie. Les vraies listes (mots de cinq cases, ruches, familles) devront passer par l’API depuis l’ordinateur de Romain.',
	'La recherche a été faite sur le web sans lire chaque article en entier : les chiffres cités sont ceux des résumés, avec leur niveau de confiance affiché. Le chiffre de FSRS vient des auteurs de FSRS eux-mêmes.',
	'Rien n’est branché sur le vrai carnet : la séance a son propre petit paquet et un temps simulé ; la bibliothèque simule l’état des mots (ou lit le carnet gardé sur l’appareil sans y écrire, cartes anciennes et cartes « camin/… » du parcours).',
	'La révision du jour du parcours (deux boutons, « ni score, ni série », choisie par Romain le 05-12, qui a ensuite ouvert un cumul et une série douce, voir D5) existe déjà sur le site. La séance de cette maquette (quatre notes, mode corrigé, prévision à 14 jours) est une piste à comparer avec elle ; une phrase du parcours n’a pas les mêmes cartes qu’un mot de la bibliothèque.',
	'La vitesse n’entre pas dans la note de la maquette (règle du site : pas de chrono en A1). Le code sait la compter (3 secondes pour « rapide », 10 pour « lent »), éteinte ; ces seuils sont des valeurs de départ, à régler si Romain décide un jour de s’en servir hors unité 1.',
	'Lo Mot s’arrête après six essais, comme Wordle : cela ressemble à une vie, que la règle du site écarte. La maquette dit simplement « Ce n’était pas celui-là » et propose un autre mot ; une variante sans limite, avec des indices, est possible : à trancher par Romain.',
	'Les titres occitans « Lo Mot », « Las sèt letras » et « Quatre per quatre », les phrases du dialogue à choix et les petits glossaires ne sont pas contrôlés par l’essai des listes : ils doivent passer par l’API de lo Congrès depuis l’ordinateur de Romain (le « per » de « Quatre per quatre » en particulier). Les formes « cossi » et « fenestra » sont écrites sans accent dans les exemples de recherche, volontairement.',
	'Un vrai lecteur d’écran (NVDA, VoiceOver) et un iPhone n’ont pas été essayés : les annonces vocales et le son sur téléphone sont écrits selon les règles, pas encore écoutés.',
	'Aucune étude solide n’a été trouvée sur l’effet du « répète et compare » (le « shadowing » : répéter à voix haute juste après une voix enregistrée) ni sur la méthode Say Something in Welsh ; ces idées sont des paris à tester, pas des acquis.',
	'Les sources sur Safari et le commutateur silencieux sont de 2020 à 2024 : l’état actuel d’iOS est à vérifier sur un vrai iPhone avant de s’y fier.',
	'La mesure du niveau sonore a été faite sur un ordinateur ; le rendu sur téléphone et casque n’est pas mesuré.',
	'Le cumul de jours d’étude du Carnet du jour est gardé sur l’appareil, pas dans le compte : après une déconnexion, ou sur un autre appareil, il repart de ce que disent les dates déjà au compte (un jour par leçon, défi ou carte), et peut donc baisser. Le garder dans le compte demande une nouvelle clé dans la base : une migration, donc l’accord de Romain. Le nombre de phrases au carnet, lui, revient avec le compte.'
];
