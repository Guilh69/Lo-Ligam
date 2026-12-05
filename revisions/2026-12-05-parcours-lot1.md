# Parcours, étape 4, lot 1 : le chemin et la leçon (cahier des charges)

Chantier 68 (« Parcours repris de zéro »), étape 4 « Fabriquer l'appli ». Feu vert de Romain le 05-12 (« Oui, lance ») ; il veut à son réveil l'interface **testable, en ligne**. Rédigé par L'amic le 05-12.

- **Qui fait** : Sonnet 5.5, effort élevé. L'amic relit, regarde les pages à l'écran, fait relire par Joan, puis met en ligne.
- **But** : les six écrans retenus (maquettes `/ensag/aplicacion`, versions **B**, téléphone, tablette et ordinateur) deviennent de vraies pages sous `/aprene` ; l'unité 1 (« Adieu ! ») se joue de bout en bout avec les seules phrases vérifiées listées ici ; l'ancien parcours (38 modules, Yasmine) passe aux archives **sans rien supprimer**.

## 1. Ce qui existe (inventaire du 05-12)

| Pièce | Où | Usage dans le lot |
|---|---|---|
| Maquettes retenues | `app/src/routes/ensag/aplicacion/` : `E1Acuelh` … `E6Font` (branche `version === 'B'`), `Telefon`, `mesura.js`, `aplicacion.css`, `donadas.js`, `Scena`, `SonFals` | référence visuelle et code à **copier** dans `#lib/camin/` (ne pas importer depuis `routes/`, ne pas modifier les maquettes) |
| Gabarits d'exercice (lot du 17-11, tête « Teula » choisie par Romain le 18-11) | `app/src/lib/gabarits/` : `Ecran`, `EscotarRepetir`, `CausidaMultipla`, `VertatFals`, `Parelhs`, `RemetreOrdre`, `DialogBulles`, `DialogTraucs`, `CartaMot`, `TextLegir`, `Bilanc`, `Audacia`, `BotonSon`, `BotonGest`, `Causidas`, `Bulla`, `barrejar.js` ; essai d'emploi : `app/src/routes/ensag/gabarits/` | moteur des étapes de la leçon (à réutiliser, pas à réécrire) |
| Couleurs d'unité | `#lib/parcors/colors.js` (`colorUnitat`, `tintaPer`) | à lire au moment de s'en servir (Romain peut les changer) |
| Carnet (FSRS, synchronisé au compte) | `#lib/carnet/carnet.svelte.js` (`carnet`, `demarrerCarnet()`, `noterExercice(choses, sens, reussi)`), `#lib/carnet/regles.js` (`aRevoir`, `etatCarte`, `idCarte`, `SENS`) | les phrases jouées entrent au carnet ; la révision du jour lit le carnet |
| Son | `#lib/voix/lecteur.js` (`jouer`), `#lib/voix/voix-index.js` (`VOTZ`, vide aujourd'hui) | aucun enregistrement encore : voir §5 |
| Sons d'interface | `#lib/lesson/sounds.js` (`playTick`, `playChime`) | discrets, coupables |
| Langues | `tria()` de `#lib/stores/lang.svelte.js` (retombe sur oc puis fr) | libellés courts `{ oc, fr }` |
| Connexion | `#lib/authStore.js` | rien de neuf dans ce lot |
| Ancien lecteur de module (modèle de page plein écran) | `app/src/routes/aprene/modul/[modulId]/+page.svelte` | modèle pour la barre propre, le bouton son, Efièch, `flotants/pages.js` |
| Remarques des visiteurs | `#lib/lesson/Remarcas.svelte` (table `remarcas`) | « Signaler » de l'écran 6 (§3.6) |

## 2. Les adresses

| Adresse | Écran | Bandeau du site |
|---|---|---|
| `/aprene` | 2B « Lo camin » | oui (comme l'ancienne page : `AppHeader` + pied de page) |
| `/aprene/acuelh` | 1B l'accueil à cinq tuiles | oui |
| `/aprene/[unitat]/[leicon]` (ex. `/aprene/1/2`) | 3B la leçon | non : plein écran, barre propre (comme l'ancien lecteur) |
| `/aprene/[unitat]/bilanc` | 5B le bilan puis le défi | non |
| `/aprene/revision` | 4B le carnet du jour | non |
| `/aprene/frasa/[id]` | 6B « D'où ça vient ? » | oui |
| `/aprene/archius` | l'ancienne page « Lo parcors » (38 modules) | oui |

- Les segments fixes (`acuelh`, `archius`, `revision`, `frasa`, `modul`, `carnet`, `essai`) passent avant `[unitat]` ; valider `[unitat]` et `[leicon]` dans `+page.js` (404 si inconnus ; seule l'unité 1 a du contenu).
- **Première visite** : `/aprene` envoie vers `/aprene/acuelh` (`goto(…, { replaceState: true })`) si l'appareil n'a ni porte choisie ni leçon faite.

## 3. Les pages

Chaque page reprend la maquette B **aux trois tailles** : même composant, requêtes de conteneur sur la racine de la page (`container: ecran / inline-size`), seuils 600 et 840 px, comme `aplicacion.css` et les `@container` des maquettes. Tablette debout : la mise en page du téléphone, plus grande et centrée. Ordinateur : liste-détail (1B, 4B), panneau d'appui (2B), feuille latérale (cartes de 3B), notes en marge (6B).

### 3.1 `/aprene/acuelh` (1B)
- Le grand « Adieu ! », la question, les cinq tuiles (`PÒRTAS` de `donadas.js`, à déplacer dans `#lib/camin/`). La tuile touchée grandit et devient son accueil : ses paragraphes, puis « Commencer » (va à `/aprene/1/1`) et un lien discret « Voir le chemin » (va à `/aprene`). Ordinateur : la liste à gauche, l'accueil à droite.
- Toucher une tuile enregistre la porte sur l'appareil.
- Porte « Je parle déjà » : **retirer le second paragraphe** (le petit test de placement n'existe pas encore) ; garder `test: true` dans les données pour plus tard.

### 3.2 `/aprene` (2B)
- La grande carte « Tu en étais là », à la couleur de l'unité : unité, titre de la leçon à reprendre, avancement (ex. 2 leçons sur 4), bouton « Reprendre ». Au tout début : « Pour commencer », leçon 1.1, bouton « Commencer ». Unité finie : la carte mène au bilan.
- La grille des douze scènes (`escenas.js`, image de `Scena`). Seule l'unité 1 s'ouvre ; les autres gardent leur titre et disent « Bientôt » (pas de cadenas rouge, pas de compteur rouge). Une scène touchée montre son détail (panneau d'appui à 840 px et plus, comme la maquette).
- Un lien « Le carnet du jour » (vers `/aprene/revision`), avec le nombre de phrases à revoir en chiffre neutre s'il y en a, jamais en rouge.
- En bas, deux liens discrets : « Revoir l'accueil » (`/aprene/acuelh`) et « L'ancien parcours, aux archives » (`/aprene/archius`).

### 3.3 `/aprene/[unitat]/[leicon]` (3B)
- Plein écran : barre propre (fermer, qui ramène au chemin ; avancement en petits carrés ; bouton des sons d'interface, réglage gardé sur l'appareil) ; tête en aplat à la couleur de l'unité (le cadre `Ecran` des gabarits).
- Les étapes viennent des données (§4) ; chaque type d'étape s'appuie sur un gabarit :

| Type d'étape | Gabarit | Rôle |
|---|---|---|
| `escotar` | `EscotarRepetir` | écouter puis répéter à voix haute (une phrase) |
| `carta` | la carte de la maquette 3B | la carte monte du bas par-dessus la phrase, puis s'écarte ; à 840 px et plus, feuille latérale sous un voile ; Échap la referme et rend le focus |
| `causida` | `CausidaMultipla` | choisir la bonne phrase |
| `vertat` | `VertatFals` | vrai ou faux |
| `parelhs` | `Parelhs` | relier l'occitan et le français |
| `dialòg` | `DialogBulles` | la scène, réplique après réplique |
| `traucs` | `DialogTraucs` | la scène à compléter |

- Si la maquette 3B (05-12) et un gabarit (18-11) divergent, **la maquette 3B l'emporte** : c'est le choix le plus récent de Romain, validé aux trois tailles.
- « Passer » partout (le droit de laisser de côté) ; chaque erreur expliquée par son retour ; un seul bouton en aplat brique ; ni score, ni récompense, ni compteur rouge.
- Fin de leçon : un court état « Leçon finie » ; « Continuer » mène à la leçon suivante, ou au bilan après la dernière leçon de l'unité. La progression est enregistrée (§5).
- Chaque réponse à un jeu note au carnet les phrases en jeu : `noterExercice(['camin/<id>', …], 'reconnais', juste)`.
- Une carte ou une phrase peut porter un lien « D'où ça vient ? » vers `/aprene/frasa/<id>`.

### 3.4 `/aprene/[unitat]/bilanc` (5B)
- Écran entier à la couleur de l'unité ; d'abord « Tu sais dire maintenant » (les neuf phrases de l'unité : bouton son, occitan, français ; deux colonnes sur ordinateur), puis le défi en grand, avec les deux marches à choisir soi-même (§4.5), « Je le tente » et « Pas cette fois » à égalité ; état « Défi passé » ; retour au chemin. Le choix est gardé sur l'appareil, sans récompense.

### 3.5 `/aprene/revision` (4B)
- « Le carnet du jour » : la liste des phrases du nouveau parcours à revoir (`aRevoir`, seulement les identifiants `camin/…`), dans l'ordre qu'on veut ; chacune dit quand elle reviendra. Une phrase ouverte : l'occitan en grand, le bouton son, « Je l'avais » et « À revoir » (`noterExercice([id], 'reconnais', …)`), puis la date de retour. Ordinateur : liste à gauche, phrase ouverte à droite.
- Sous la liste, « Elles reviendront » : les phrases déjà vues qui ne sont pas à revoir aujourd'hui, avec leur date de retour, en lecture seule (sinon la page serait vide le premier jour).
- Rien à revoir : « Rien à revoir aujourd'hui », et le retour au chemin.

### 3.6 `/aprene/frasa/[id]` (6B)
- Titre : la phrase en occitan ; dessous, ses lignes d'explication (§4.4). Un appel de note (un chiffre) **seulement après une affirmation qui n'est pas du vocabulaire de base** (choix de Romain du 05-12) ; le chiffre fait monter la source du bas (téléphone, tablette) ou la met dans la marge (840 px et plus).
- « Signaler une erreur » vise la phrase, ou la note ouverte : même enregistrement que `Remarcas.svelte` (table `remarcas`, mêmes colonnes, adresse de la page et identifiant de la phrase dans le texte). Si l'envoi exige d'être connecté, garder le comportement existant. **Aucun changement de base.**

### 3.7 Les archives
- `git mv` de `app/src/routes/aprene/+page.svelte` et `+page.server.js` vers `app/src/routes/aprene/archius/`. En tête, un court bandeau : « L'ancien parcours, gardé tel quel. » et un lien « Le nouveau parcours » vers `/aprene` ; page `noindex`.
- L'ancien lecteur `app/src/routes/aprene/modul/[modulId]/` **garde son adresse** (liens et marque-pages continuent de marcher) ; son lien « Somari » mène à `/aprene/archius` ; page `noindex`.
- **Ne bougent pas** : `#lib/lesson/` (blocs et 38 modules), `#lib/parcors/` (sauf lecture de `colors.js`), `#lib/carnet/choses.js`, Bastir, le studio de voix, `/aprene/carnet`, `/aprene/essai`, `/ensag/parcors`.
- Les liens du site vers `/aprene` (menu, tuile de `/apren`, plan du site, accueil, `/compte`) mènent désormais au nouveau parcours : c'est voulu. Vérifier `flotants/pages.js` (les nouvelles pages plein écran sans décor flottant, comme `/aprene/modul`), `efiech/emplacaments.js`, les listes `ARMONIZADAS` (`app.html` et `stores/ambianca.svelte.js`) et `labo/registre*.js` (cite des lignes de fichiers : mettre à jour, ne jamais supprimer un test).

## 4. Le contenu de l'unité 1 (seulement des formes vérifiées)

Source : `ordre-A1-proposition.md` (base privée, §5 « Unité 1 »). Exclues de ce lot, faute de page vue : *Cossí vas ?* et *Va plan.* Aucun personnage nommé (pas de Yasmine, rien de `gabarits/exemples.js`). Textes en français, tutoiement, phrases simples, pas de tiret long. L'occitan est en `lang="oc"`, sans coupure (`white-space: nowrap` sur les morceaux occitans).

### 4.1 Les douze scènes
Reprendre `UNITATS` de `donadas.js` tel quel (scènes 6 et 12 sans titre occitan). Unité 1 : « Saluer », *Adieu !* ; sa scène : « Dans la rue ou au marché, tu croises quelqu'un que tu connais, puis une voisine âgée que tu vouvoies. »

### 4.2 Les neuf phrases (identifiant au carnet : `camin/<id>`)

| id | Occitan | Français |
|---|---|---|
| `adieu` | Adieu ! | Salut ! (bonjour et au revoir, à qui tu tutoies) |
| `adieu-siatz` | Adieu-siatz ! | Bonjour ! Au revoir ! (en vouvoyant, ou à plusieurs) |
| `cossi-anatz` | Cossí anatz ? | Comment allez-vous ? |
| `aquo-va-plan` | Aquò va plan ! | Ça va bien ! |
| `merce` | Mercé | Merci |
| `amb-plaser` | Amb plaser | Avec plaisir (la réponse à merci) |
| `a-leu` | A lèu ! | À bientôt ! |
| `a-deman` | A deman ! | À demain ! |
| `al-cop-que-ven` | Al còp que ven ! | À la prochaine ! |

### 4.3 Les quatre leçons

**Leçon 1.1 · *Adieu !* · Saluer**
1. `escotar` *Adieu !*
2. `carta` « Ton accent est bienvenu » : « Tu as peut-être peur de mal prononcer, ou l'impression que cette langue n'est pas à toi. Ton accent est bienvenu. Tu as le droit de chercher tes mots, et de mélanger avec le français. La honte, en occitan, se dit *vergonha* ; beaucoup l'ont ressentie avant toi. »
3. `escotar` *Adieu-siatz !*
4. `carta` « *Adieu* ne veut pas dire adieu » : « En français, *adieu* se dit quand on ne se reverra plus. En occitan, *Adieu !* est le salut de tous les jours : pour dire bonjour comme au revoir. » Lien « D'où ça vient ? » vers `/aprene/frasa/adieu`.
5. `causida` « Tu croises un ami. Tu lui dis : » ; *Adieu !* (juste : « Oui : entre amis, on se tutoie. ») ; *Adieu-siatz !* (« *Adieu-siatz !* sert à vouvoyer, ou à saluer plusieurs personnes. Pour un ami : *Adieu !* »)
6. `vertat` « *Adieu !* se dit seulement quand on ne se reverra plus. » Faux : « En occitan, *Adieu !* sert tous les jours, pour dire bonjour comme au revoir. »
7. `causida` « Tu entres dans une salle où il y a plusieurs personnes. Tu dis : » ; *Adieu-siatz !* (juste : « Oui : *Adieu-siatz !* salue aussi un groupe. ») ; *Adieu !* (« *Adieu !* s'adresse à une seule personne, que tu tutoies. »)

**Leçon 1.2 · *Cossí anatz ?* · Demander des nouvelles**
1. `escotar` *Cossí anatz ?*
2. `escotar` *Aquò va plan !*
3. `parelhs` : *Adieu !* et « Salut ! » ; *Adieu-siatz !* et « Bonjour (en vouvoyant) » ; *Cossí anatz ?* et « Comment allez-vous ? » ; *Aquò va plan !* et « Ça va bien ! »
4. `causida` « On te demande *Cossí anatz ?* Tu réponds : » ; *Aquò va plan !* (juste : « Oui : ça va bien. ») ; *Adieu-siatz !* (« C'est un salut. On te demande comment tu vas : *Aquò va plan !* »)
5. `vertat` « *Plan* veut dire « bien ». » Vrai : « Oui : *Aquò va plan !*, ça va bien. »

**Leçon 1.3 · *Mercé* · Remercier**
1. `escotar` *Mercé*
2. `escotar` *Amb plaser*
3. `carta` « Où appuyer la voix » : « Un mot qui finit par une consonne appuie sur sa dernière syllabe : *plaser*, *anatz*. Un mot qui finit par une voyelle appuie d'habitude sur l'avant-dernière ; quand il appuie sur la dernière, un accent le montre : *mercé*, *cossí*, *aquò*. »
4. `causida` « Quelqu'un te dit *Mercé*. Tu réponds : » ; *Amb plaser* (juste : « Oui : avec plaisir. ») ; *Mercé* (« Tu lui renvoies son merci ! La réponse : *Amb plaser*. ») ; *Aquò va plan !* (« Ça veut dire « ça va bien ». La réponse au merci : *Amb plaser*. »)
5. `vertat` « Dans *mercé*, on appuie la voix sur *mer*. » Faux : « L'accent sur le *é* montre qu'on appuie à la fin : mer-CÉ. »

**Leçon 1.4 · *A lèu !* · Dire au revoir**
1. `escotar` *A lèu !*
2. `escotar` *A deman !*
3. `escotar` *Al còp que ven !*
4. `parelhs` : *A lèu !* et « À bientôt ! » ; *A deman !* et « À demain ! » ; *Al còp que ven !* et « À la prochaine ! » ; *Mercé* et « Merci »
5. `dialòg` (la scène ; rôles « La voisine » et « Toi », sans prénom) : La voisine : *Adieu !* · Toi : *Adieu-siatz ! Cossí anatz ?* · La voisine : *Aquò va plan !* · Toi : *A deman !* · La voisine : *A deman !* ; une ligne sous la scène : « Elle te tutoie, tu la vouvoies : *Adieu !* d'un côté, *Adieu-siatz !* de l'autre. »
6. `traucs` : la même scène, à trous sur *Adieu-siatz !* et *A deman !*, réponses à choisir parmi les phrases de l'unité.

### 4.4 « D'où ça vient ? » (lignes de chaque phrase)
- `adieu` : « *Adieu* sert à dire bonjour et au revoir, à quelqu'un que tu tutoies. » · « À quelqu'un que tu vouvoies, ou à un groupe : *Adieu-siatz*. » · « C'est le mot occitan « par excellence ». » **note 1** : *Petit dictionnaire insolite de l'occitan et des Occitans*, page 22 · « Attention au faux ami : en français standard, *adieu* se dit quand on ne se reverra plus. En occitan, c'est le salut de tous les jours. »
- `adieu-siatz` : « À quelqu'un que tu vouvoies, ou à un groupe. Comme *Adieu !*, il sert à dire bonjour et au revoir. »
- `cossi-anatz` : « Pour demander comment ça va, en vouvoyant, ou à plusieurs personnes. »
- `aquo-va-plan` : « Pour dire que ça va bien. *Plan* veut dire « bien ». »
- `merce` : « Pour remercier. L'accent sur le *é* montre où appuyer la voix : à la fin. »
- `amb-plaser` : « La réponse à *Mercé* : « avec plaisir ». »
- `a-leu` : « Au revoir, à quelqu'un qu'on reverra bientôt. *Lèu* veut dire « bientôt ». »
- `a-deman` : « À demain. *Deman* veut dire « demain ». »
- `al-cop-que-ven` : « À la prochaine. Mot à mot : « à la fois qui vient ». »

### 4.5 Le défi de l'unité 1 (deux marches, celles de la maquette 5B)
- « Un petit mot » : « Dis *Mercé* à quelqu'un aujourd'hui, en payant ou quand on te rend service. »
- « Une expression » : « Quand on te dit merci, réponds *Amb plaser*. »
- Marche proposée par défaut : « Un petit mot ».

## 5. Données, état et son

- Dossier neuf `app/src/lib/camin/` : `escenas.js`, `unitat-1.js` (format libre, lisible, commenté), `textes.js` (libellés `{ oc, fr }` pour `tria`), `progression.js` (fonctions pures, testées) et `progression.svelte.js` (état `$state` gardé sur l'appareil, clé `lo-ligam-camin`, champ `version: 1`, lu seulement dans le navigateur, robuste à un JSON abîmé), les composants des six écrans.
- **Progression sur l'appareil seulement** (décision du 24-10 : sans compte, tout reste dans le navigateur) ; elle rejoindra le compte au lot 2 : garder un format simple à fusionner (porte, leçons finies avec leur date, défis).
- **Son** : aucun enregistrement n'existe. Une fonction `sonFrasa(id)` cherche `VOTZ['camin/<id>']` et renvoie `null` ; le bouton son affiche alors un état calme « Son à venir » (désactivé, annoncé aux lecteurs d'écran), et l'étape « écouter » invite à dire la phrase à voix haute. Quand les voix arriveront (lot 3), il suffira de remplir `VOTZ`.
- Libellés d'interface : `{ oc, fr }`, l'occitan **vérifié** (§6) ; un libellé dont l'occitan n'est pas confirmé reste en français seul. Les textes longs (accueils, cartes, retours, explications, défis) restent en français, avec l'occitan des phrases.

## 6. Règles

- **Occitan** : tout mot occitan que tu écris (libellés compris) passe par lo Congrès avant d'entrer dans le code : `Set-Location "C:\Users\perie\Depots\Lo_Ligam\app"; & "$env:LOCALAPPDATA\Programs\nodejs\node.exe" scripts\verificar-oc.mjs mot1 mot2 …` (et `--fr mot` pour partir du français). Un mot non confirmé est retiré ou remplacé. Ne jamais lire ni afficher `app/.env`.
- **DA** (`C:\Users\perie\Documents\6_Projectes\_Carta\DA.md` si besoin) : fond blanc ou plâtre, papier découpé (`#lib/styles/papier.css`), Limelight pour les gros titres et chiffres, filets fins, calme ; mode sombre brun (variables `--t-*` du thème) ; aucune couleur écrite en dur ni recopiée dans une constante de module ; une couleur d'interface neuve passe par une variable et `app/src/lib/colors/registre.js`.
- **Accessibilité** (RGAA) : focus visible et rendu à la fermeture des feuilles, Échap, `aria-live` pour les retours, `lang="oc"`, contrastes (`tintaPer`), `prefers-reduced-motion`, cibles de 44 px.
- **Sobriété** : pas de dépendance nouvelle, pas d'image lourde.
- **Svelte 5 / SvelteKit 3** : imports `#lib/…` avec extension, `$app/state`, runes. Piège connu : un sélecteur de classe posée en JS doit être écrit `:global(...)` ; un commentaire CSS avec apostrophe dans une règle fait disparaître la déclaration (mettre le commentaire hors de la règle).
- **Git** : petits commits locaux, messages en français, fichiers ajoutés **par leur nom** (pas de `git add -A`, `.`, `-u`, ni `commit -a`, ni `--no-verify`), chaque message finit par `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. **Ne pas pousser.** Rien de plus de 1 Mo. Jamais `git clean`.
- **Interdits** : aucune écriture en base, aucun SQL ; ne rien supprimer (archives par `git mv`) ; ne pas toucher aux maquettes `/ensag/aplicacion`, à `#lib/lesson/moduls/`, à la logique de `#lib/carnet/regles.js`, à Bastir ni au studio ; ne pas lancer de serveur de développement (L'amic regarde les pages lui-même) ; ne pas toucher aux autres copies de travail.

## 7. Preuves attendues et rapport

- `npm test` vert (1283 tests avant ce lot, plus les tiens) : au moins un fichier `app/src/lib/camin/camin.test.js` (données : identifiants uniques, chaque phrase citée existe, chaque type d'étape est connu, douze scènes ; progression : première visite, leçon finie, leçon à reprendre, unité finie, défi, stockage abîmé).
- `npm run build` réussi (environ 3 minutes).
- Rapport en français, **60 lignes au plus** : commits (empreinte et titre), adresses créées, fichiers clés, mots occitans vérifiés avec leur résultat, écarts au cahier des charges et pourquoi, ce qui reste ou ce qui t'a bloqué. Pas de question à Romain : ce qui manque remonte à L'amic dans le rapport.
