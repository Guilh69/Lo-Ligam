# Audit complet de Lo Ligam — 2026-11-28 (Mistral, pour Claude et Romain)

Commande de Romain (2026-11-28, 15:05) : « audit approfondi comme le ferait un professionnel très rigoureux, rendu à Claude et à moi », périmètre choisi : **les deux** (sécurité du code + état du projet).
Travail fait dans la copie `C:\Users\perie\Depots\Lo_Ligam_audit`, branche `mistral/audit-complet` (base `origin/master` = `bb959635`). Lecture seule : aucun fichier du site modifié. Annonce faite dans `COORDINATION.md` (dépôt coordination, commit `389e057`).

Méthode : inventaire des points d'entrée, lecture en entier des fichiers centraux (config, hooks, serveur, SQL admin, formulaires, API), revue par 4 relecteurs en parallèle (routes serveur / SQL-RLS / client / scripts-serveur), puis **vérification ligne par ligne de chaque finding par moi-même** (les lignes citées ont été rouvertes). Les outils Sunfire Review n'étaient pas montés dans cette session ; la méthode suivie est la même (source-to-sink, CWE, sévérité, preuve par le code).

## Fait

- Audit sécurité complet du dépôt (2 902 fichiers suivis, 2 096 dans `app/`) : 7 routes API, 2 actions de formulaire, ~45 `+page.server.js`/`+page.js`, 41 fichiers SQL, hooks, CSP, Dockerfile, service worker, serveur de compression, scripts Node, 69 usages de `{@html}` remontés à leur source.
- Revue des changements depuis le dernier audit sécurité (`a30c8079`, 25-11) : 293 fichiers, mais sur les fichiers sensibles le diff se résume à des changements d'imports SvelteKit 3 (`$app/env`, `#lib/…`, `Response.json`) — **aucune régression de logique de sécurité**.
- Audit d'état du projet : `PILOTATGE.md`, cahier, journal commun (jusqu'au 2026-11-28 14:59), état Git.
- 12 findings vérifiés (1 high, 4 medium, 7 low) + 8 questions ouvertes, détaillés ci-dessous.

## Fichiers touchés

- `revisions/passation/2026-11-28-audit-complet-loligam.md` (ce rapport) — seule écriture, dans ma copie.
- `C:\Users\perie\Depots\coordination Claude Mistral\COORDINATION.md` — ligne de journal (commit `389e057` + suivants).
- Journal commun `_Carta/jornal.md` — une ligne via `noter.py`.

## Essais

- Lecture seule partout ; aucune commande qui écrit hors ma copie et le canal.
- `npm test` / `npm run build` **non relancés ici** (la copie n'a pas de `node_modules`) : non vérifié dans cet audit. Dernier état connu : 1 188 tests verts + build passés le 14-11 (PILOTATGE, chantier 64) ; « plus aucune alerte npm » au passage SvelteKit 3 (commit `c1ddbd42`, 25-11).
- `npm run verificar:rls` **non relancé** (il faut `app/.env` et la base en ligne) ; le script a été lu en entier : c'est un test d'intrusion complet en anonyme (lecture/écriture/upload, avec relecture des données après chaque tentative d'écriture).

## Pas fait

- Aucun correctif appliqué (audit = lecture seule ; tout changement SQL ou de code est un chantier à part, avec accord de Romain).
- Le finding high (auto-vérification de profil) n'a pas été testé en conditions réelles (pas d'accès direct à la base depuis cette séance) : il est prouvé par le code, pas par un exploit.
- Les 8 questions ouvertes ci-dessous n'ont pas de réponse prouvable depuis le dépôt.

## Questions pour Claude

1. Le finding high (GUC `loligam.verificacion`) : confirmes-tu l'exploitabilité via le pooler direct avec la clé anon ? Correctif proposé : le trigger n'autorise le changement de `verificacion` que si `public.is_admin()` (la fonction `decidir_perfil` est appelée par l'admin, donc `auth.uid()` = admin) — à valider avec Rodrigo avant tout changement SQL.
2. `purgar_ideas()` et `purgar_grops()` : retirer le `grant execute … to authenticated` (les triggers internes n'en ont pas besoin, la fonction étant security definer) ?
3. Faut-il nettoyer l'adresse personnelle en clair dans le commentaire de `supabase-admin-schema.sql:383` (remplacer par un placeholder) ?
4. Le commit `ba36838e` (CLAUDE.md allégé) est toujours non poussé sur `master` de `Depots\Lo_Ligam` — décision de Romain en attente depuis le 2026-11-28 00:50 (journal).
5. `design-stock/Inspiration/Ambiance/` est non suivi dans `Depots\Lo_Ligam` : à ranger selon la règle des 1 Mo ou à suivre ?

---

# A. Audit sécurité — findings vérifiés

Sévérités sur l'échelle Sunfire (critical/high/medium/low). Chaque finding a été revérifié par moi à la ligne citée.

## HIGH

### A1. Auto-vérification de profil via une variable de session falsifiable — CWE-863
- `supabase/supabase-perfils.sql:69` (trigger `profiles_verificacion_garda`) + policy `supabase/supabase-schema.sql:57-61` (« Users can update their own profile », `using (auth.uid() = user_id)`, aucune restriction de colonnes).
- Le trigger laisse passer la modification de `verificacion` si `current_setting('loligam.verificacion') = 'on'`. Ce GUC personnalisé est posable par **n'importe quelle session** (`SET loligam.verificacion = 'on'`), y compris en connexion directe au pooler avec la clé anon publique (présente dans le JS du site). Un compte authentifié peut donc faire `update profiles set verificacion='verificat'` sur sa propre ligne et débloquer l'écriture dans les groupes, les contacts et Parlar amassa.
- Exploitabilité réelle non testée (pas d'accès base ici), mais le code la prouve : le GUC n'a aucune authentification.
- **Correctif recommandé** : dans le trigger, n'autoriser le changement de `verificacion` que si `public.is_admin()` ; `decidir_perfil` étant appelée par l'admin, `auth.uid()` vaut l'admin. Changement SQL sensible : branche dédiée + fiche + `npm run verificar:rls` + accord de Romain + relecture Rodrigo.

## MEDIUM

### A2. Purge de masse appelable par tout compte connecté — CWE-862
- `supabase/supabase-ideas.sql:68-78` : `purgar_ideas()` (security definer, `delete … where created_at < now() - interval '2 years'`) avec `grant execute … to authenticated`, sans `is_admin()`.
- `supabase/supabase-grops.sql:328-336` : idem pour `purgar_grops()` (messages > 1 an, suspensions expirées).
- Impact borné (vieilles données) mais `delete` massif sans contrôle. **Correctif** : révoquer le grant à `authenticated` (les triggers internes appellent la fonction avec les droits du propriétaire) ou ajouter une vérification `is_admin()`.

### A3. Injection HTML via les toponymes OSM, non échappés — CWE-79
- `app/src/lib/components/CartaOccitania.svelte:1776` : `L.divIcon({ … html: feature.properties.name_oc … })` (Leaflet écrit la chaîne en `innerHTML`). Source : `app/static/data/toponims-oc.geojson`, construit à partir des tags `name:oc` d'OpenStreetMap (éditables par tout contributeur). Tous les autres rendus du même fichier passent par `escapeHtml` (lignes 432, 445, 619, 690…), celui-ci non.
- La CSP (`script-src 'self'`, `app/vite.config.js`) bloque l'exécution de script, les handlers inline et `javascript:` : l'impact est borné à de l'injection HTML/DOM dans un label de carte (faux libellé, lien de phishing posé sur la carte).
- **Correctif** : `html: escapeHtml(feature.properties.name_oc)` + assainissement dans le pipeline qui régénère le geojson.

### A4. Empreinte sha256 non salée de la clé secrète d'édition, présente dans le dépôt — CWE-916
- `supabase/supabase-acces-claude.sql:25-27` (ligne insérée) et `:55` (comparaison) ; même motif `supabase/supabase-remarcas.sql:105`. Les fonctions `claude_*`/`ia_*` sont accordées à `anon, authenticated` et protégées uniquement par ce hash (valeur non recopiée ici).
- Si la clé est une aléatoire de 32 octets, le dictionnaire est infaisable ; si elle est faible, le dépôt lisible expose le hash. **Vérifier que `CLAUDE_EDICION_CLAU` est bien une clé longue aléatoire** (dans `app/.env`, jamais affichée), et la tourner en cas de doute.

### A5. `suprimir_mon_compte()` écrit directement dans `auth.users` — CWE-862
- `supabase/supabase-compte.sql:17` : `delete from auth.users where id = auth.uid()`.
- Choix assumé pour le droit à l'effacement (RGPD art. 17), avec `search_path = ''`, exclusion des admins, cascade prévue sur toutes les tables. À documenter comme décision ; à revisar si Supabase propose un jour une API officielle d'auto-suppression.

## LOW

- **A6. Clé API lo Congrès en query string** — CWE-598 — `app/src/lib/server/congres.js` (`demandar`, `conjugat`) et `app/scripts/verificar-oc.mjs`, `intrus-verificar.mjs` : `url.searchParams.set('key', …)`. C'est le protocole de l'API de lo Congrès ; la clé transite dans les logs de leur serveur. Acceptable, à noter.
- **A7. Tampon mémoire sans plafond quand `content-length` est absent** — CWE-400 — `app/src/serveur/compression.js:137-168` : `TAILLE_MAX` (8 Mo) ne s'applique que si l'en-tête est posé ; une réponse streamée est entièrement bufférisée. Pages < 1 Mo en pratique. Correctif simple : plafond dur sur l'accumulation.
- **A8. Tokens de session en localStorage** — CWE-922 — `app/src/lib/supabaseClient.js:21-27` (`persistSession: browser`). Défaut de supabase-js ; la CSP réduit le risque d'exfiltration par script injecté.
- **A9. Adresse personnelle de Romain en clair dans un commentaire** — CWE-532 — `supabase/supabase-admin-schema.sql:383` (bloc de déclaration admin, désactivé). Remplacer par un placeholder.
- **A10. Policies `using (true)` en lecture publique** — CWE-284 — `public.grops` (`supabase-grops.sql:193`), `carta_colas`/`carta_dialectes` (`supabase-carta-schema.sql:108,132`), `carta_departaments` (`:44`), `site_textes` (`supabase-textes-schema.sql:36`). Contenu public par design ; documenté.
- **A11. Lectures de `auth.users` depuis des fonctions du schéma `public`** — CWE-862 — `supabase-perfils.sql:138,306,376`, `supabase-grops.sql:113,351`, `supabase-ligams.sql:330`, `supabase-contactes.sql:328`. `search_path = ''` partout, fonctions gardées par `is_admin()` ou usage interne (triggers).
- **A12. Grant sur la séquence `remarcas_id_seq` à `anon`** — `supabase/supabase-remarcas.sql:44` : énumération d'ID possible, impact non prouvé.

## Questions ouvertes (non prouvées depuis le dépôt)

1. `lib/data/fichasFont.js:27-35` ne filtre pas `publicat` côté code : la fuite des brouillons repose entièrement sur la policy RLS (prouvée dans le SQL, non testable ici). Défense en profondeur : ajouter `.eq('publicat', true)`.
2. `grops/[id]/+page.server.js:9-19` renvoie aussi les groupes `prepausat`/`tampat` (liste publique par design, validée par `verificacion-grops.sql`).
3. `lib/edicion/edicion.svelte.js:58-60` : `href={l.href}` sans validation de schéma ; la source `pagina_elements.ligam` n'est écrivable que par l'admin (RLS vérifiée dans `app/scripts/elements-sql.mjs`). Défense en profondeur : n'accepter que `^https?://` ou `^/`.
4. `app/scripts/elements-sql.mjs:39` et `grops-sql.mjs` : interpolation de `ordre` sans quotes dans le SQL généré (script local, source = dépôt ; injection si une valeur textuelle y atterrissait).
5. `verificar-oc.mjs` utilise `fetch` avec redirection `follow` par défaut (la clé en query suivrait une redirection) ; `intrus-verificar.mjs` met `redirect: 'error'`.
6. Bucket privé `voix-brut` : policy de lecture sur un UUID en dur (placeholder) — à confirmer qu'il n'est pas remplacé par un vrai UID sans relecture.
7. `renderPlantilha` (`CartaOccitania.svelte:443-448`) et `ensenhament.js:157` : templates/attributions insérés sans `escapeHtml`, sources statiques du dépôt ou admin-only en base.
8. `Afica.svelte:46` (`{@html dessenh}`) : composant non instancié aujourd'hui ; à réévaluer s'il est réutilisé avec un id externe.

## Conformes notables (vérifié)

- CSP stricte (`script-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`, domaines externes listés un par un) ; en-têtes de sécurité complets sur les pages (`hooks.server.js`) **et** sur les statiques (`src/serveur/compression.js`, relecture Rodrigo du 25-11).
- Dockerfile en deux étapes, utilisateur non-root, `npm test && npm run build` avant déploiement, `.env` exclu du contexte.
- Table `admins` sans aucune policy + `is_admin()` security definer avec `search_path = ''` + bloc garde-fou transactionnel dans le schéma.
- RLS sur les 36 fichiers SQL, `security definer` avec `search_path = ''` partout, storage : bucket whitelist de MIME (SVG exclu), 2 Mo, écriture admin seule.
- Formulaires de contact/questionnaire : jeton HMAC signé (timing-safe), honeypot, plafonds par IP et global, validation e-mail, limite de liens, rien conservé côté site.
- Routes admin (`/api/congres/*`) protégées par `esAdmin` (hors dev) ; clés API jamais côté client, jamais dans Git, `.env.example` propre, `env.js` déclare les variables.
- `rich()` / `marcar()` échappent `& < > "` avant leurs balises ; liens restreints à `https://` ou interne.
- Proxy photo Wikimedia : allowlist de deux domaines, HTTPS forcé, `content-type` image vérifié.
- Service worker : GET same-origin uniquement, chemins `_app/immutable`/`data`/`fonts`/`icones`/`sons`, aucune donnée personnelle en cache.
- `adaptador.js` retire les `esbos-*.html`/`maqueta-*.html` du build client.
- Routes serveur : aucun load n'écrit en base ni ne renvoie de secret ; paramètres d'URL toujours en lookup whitelistée ou `.eq()` paramétré ; aucune redirect ouverte.
- Diff depuis `a30c8079` : pas de régression de sécurité (imports SvelteKit 3 uniquement sur les fichiers sensibles).

---

# B. Audit d'état du projet (2026-11-28)

- **Git** : `Depots\Lo_Ligam` sur `master`, en avance de 1 commit sur `origin/master` : `ba36838e` (CLAUDE.md allégé 15 000 → 11 500 caractères), **non envoyé**, décision de Romain en attente (journal 2026-11-28 00:50). Non suivi : `design-stock/Inspiration/Ambiance/`.
- **En ligne** (master poussé) : SvelteKit 3.2.0 / adapter-node 6.0.2 / svelte 5.57.3 (`c1ddbd42`), sécurité des briques épinglées (`a30c8079`), nosniff + DENY sur les statiques (`f17c179f`), formulaire `/istoria` fonctionnel (`bb959635`). Site toujours fermé aux moteurs (`X-Robots-Tag: noindex` + `robots.txt`), prévu au lancement de février 2027.
- **Chantiers ouverts** (PILOTATGE.md) : 4 (audio unité 1 : 1/17 enregistrements), 7 (transposition Racine²), 13 (carte : test iPhone, enquête OPLO), 16 (parcours et scènes, en attente des visuels Canva), 19 (visio : SQL et réglages de Romain), 20 (progression FSRS, unités A1-13…), 22 (Parlar amassa : essai avec le compte de Romain), 30 (diffusion : invitations, dépôt privé), 31 (illustrations et cagnotte), 33 (API lo Congrès, séance 2), 41 (S'imagina), 63 (livre Pastre), 65 (Efièch : premier dessin à publier), 66 (une action par écran, page par page), 67 (Bastir et gabarits d'exercice).
- **Bloquants avant le lancement** (PILOTATGE.md §1) : dépôt GitHub rendu privé, lever le `noindex`, retirer les pages `/ensag/`, accord écrit du LISN pour les voix, mentions légales (adresse et téléphone), clé Scaleway à renouveler avant le 2027-08-08.
- **Points de vigilance** : la règle « une copie par chantier » est respectée côté Lo cap (copies `Lo_cap_navigation`, `Lo_cap_cartes`, `Lo_cap_courses_outil` en cours chez Claude — ne pas toucher) ; cette copie `Lo_Ligam_audit` est la mienne pour cet audit.

---

# C. Verdict de Claude (2026-11-28), constat par constat

Chaque ligne citée a été rouverte dans le code de `origin/master` (`bb959635`).

| Constat | Verdict | Suite |
|---|---|---|
| A1 GUC `loligam.verificacion` | **Non exploitable, rétrogradé.** La clé anon est un jeton pour l'API, pas un mot de passe de base : elle n'ouvre aucune connexion au pooler (rôles `anon` et `authenticated` sans droit de connexion). Par l'API (PostgREST), un client ne peut poser aucune variable de session libre, et aucune fonction exposée ne fait de SQL dynamique ni de `set_config` réglé par l'appelant. Qui pose ce GUC a déjà le mot de passe de la base. | Rien. Le correctif proposé (`is_admin()` dans le déclencheur) casserait la section 5 de `supabase-perfils.sql` et les essais `verificacion-*.sql`, lancés depuis l'éditeur SQL où `auth.uid()` est vide. |
| A2 `purgar_ideas` / `purgar_grops` | **Pas une faille.** Elles n'effacent que ce que la page Confidentialité promet d'effacer, et chaque message ou idée les déclenche déjà. Le correctif proposé casserait l'envoi d'une idée (`ideas_abans_mandar` n'est pas `security definer`, il lui faut le droit) et le bouton de `/admin/ideas`. | Rien. |
| A3 toponymes OSM sans échappement | **Juste**, impact faible (la CSP bloque les scripts). Le fichier n'a aujourd'hui aucun `<`, `>` ni `&` : rien ne change à l'écran. | **Corrigé** : `escapeHtml()` comme les autres rendus du fichier. |
| A4 empreinte de la clé d'édition dans le dépôt | Sans risque si la clé est longue et aléatoire. Longueur non vérifiée ici (lecture de `app/.env` refusée, à raison). | Ouvert : vérifier la longueur sans l'afficher ; le dépôt passe en privé avant le lancement. |
| A5 `suprimir_mon_compte` | Décision assumée (droit à l'effacement), déjà commentée dans le SQL. | Rien. |
| A6 clé lo Congrès dans l'adresse | Protocole imposé par lo Congrès. | Rien. |
| A7 tampon de compression sans plafond | Les réponses viennent du site lui-même, moins d'un Mo ; un visiteur ne peut pas les grossir. | Rien pour l'instant. |
| A8 session dans localStorage | Défaut de supabase-js, CSP stricte. | Rien. |
| A9 adresse de Romain dans un commentaire | **Juste** : le dépôt est encore public. Elle reste dans l'historique jusqu'au passage en privé. | **Corrigé** : `ton-adresse@exemple.fr`. |
| A10 à A12 | Choix voulus (contenu public, fonctions gardées, la séquence sert aux remarques anonymes). | Rien. |
| Questions 1 à 8 | Défense en profondeur sur des sources sûres (fichiers du dépôt, tables réservées à l'admin) ; la CSP bloque déjà `javascript:`. Q5 (`redirect: 'error'` dans `verificar-oc.mjs`) écarté : une redirection de lo Congrès casserait la vérification de l'occitan dans tous les projets. | Rien. |
