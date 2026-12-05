# Parcours : ouvrir toutes les unités écrites
Pourquoi : les unités 2 à 12, livrées en parallèle sous forme de fichiers `app/src/lib/camin/unitat-N.js` (même format que `unitat-1.js`, avec en plus `personatges` dans l'objet `UNITAT_N`), s'ouvrent toutes seules dans le parcours, sans retoucher le code.

À faire :
1. `app/src/lib/camin/escenas.js` : `CONTENUS` se construit à partir de `import.meta.glob('./unitat-*.js', { eager: true })` (l'export `UNITAT_<n>` de chaque fichier), par une fonction pure exportée, `indexerUnitats(modules)`, testable avec de faux modules. `contenuDe` et `scenaDe` gardent leur forme.
2. `Leicon.svelte` : les personnages viennent de l'unité ouverte (`contengut.personatges`), l'unité 1 gardant ses `PERSONATGES` comme repli.
3. Chercher tout ce qui suppose l'unité 1 (`unitat-1`, `UNITAT_1`, `FRASES`, `BILAN`, `EXPLICACIONS`, `DEFI`, `LIBRES` dans `app/src/lib/camin` et `app/src/routes/aprene`) et le rendre valable pour toute unité : bilan et défi de l'unité ouverte ; « D’où ça vient ? » et le carnet du jour trouvent une phrase `camin/<id>` dans n'importe quelle unité (fonction `frasaDe(id)` dans `escenas.js` : la phrase, son explication et ses livres, pris dans la première unité qui la déclare) ; le son (`son.js`) de même.
4. Le chemin : une unité qui a du contenu s'ouvre (plus « Bientôt ») ; la suite va du bilan de l'unité N à la leçon 1 de l'unité N+1 quand elle existe (`progression.js`, `adresseSuivante`) ; les `+page.js` des routes acceptent toute unité qui a du contenu (404 sinon) et le nombre de leçons propre à chaque unité.
5. Essais : adapter `camin.test.js` sans retirer d'essai ; ajouter des essais avec une fausse unité 2 passée à `indexerUnitats` (ouverture au chemin, personnages, `frasaDe`, suite du bilan 1 vers la leçon 2/1). Aucun faux fichier `unitat-*.js` dans le dossier (le site le prendrait).
6. Enregistre (commit) par petits lots qui passent les essais.

Fichiers permis : `app/src/lib/camin/**` sauf `unitat-*.js` ; `app/src/routes/aprene/**`.
Interdit : les fichiers d'unité, `#lib/gabarits`, `#lib/carnet`, la base, `package.json` ; changer l'allure des pages.
Vérifié par : dans `app/` : `npm test` (vitest, tout vert) et `npm run build` ; `node scripts/verificar-unitat.mjs` toujours ✓. Claude relance tout et regarde les pages à l'écran avec de vraies unités.
À lire avant : `revisions/2026-12-05-parcours-lot1.md` (§3, §4, §6) ; tout `app/src/lib/camin/` ; `CLAUDE.md` (SvelteKit 3 : imports `#lib/…` avec extension, `$app/state`).
