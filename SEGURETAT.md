# Registre de sécurité

Une ligne par alerte : date, gravité, alerte, état. Tenu par Rodrigo (l'agent d'audit) ; L'amic l'écrit quand l'audit n'a pas pu le faire. Le détail de chaque audit reste dans son rapport ; les décisions vont au cahier des charges, §11.

| Date | Gravité | Alerte | État |
|---|---|---|---|
| 2026-12-05 | Important | Appareil partagé et hors ligne : la progression (carnet de révision, nouveau parcours) d'une personne pouvait passer dans le compte de la personne suivante (le compte n'était rattaché qu'après un envoi réussi) | Corrigé : rattachement dès la connexion, l'appareil se vide à la déconnexion ; en ligne le 05-12 |
| 2026-12-05 | Important | Contrôle des verrous (`verificar-rls.mjs`) : une table absente passait pour verrouillée | Corrigé : « droit refusé » (42501) exigé pour `camin_progression`, table absente signalée |
| 2026-12-05 | Mineur | Une ligne refusée par la base bloquait tout l'envoi de la progression (date non ISO, niveau de défi trop long) | Corrigé : dates ISO entre 2020 et 2100, niveau `^[a-z-]{1,20}$` |
| 2026-12-05 | Mineur | Dates données par l'appareil : une horloge réglée dans le futur gardait la main | Atténué : la date lue dans le compte est ramenée à maintenant ; un geste récent passe devant |
| 2026-12-05 | Mineur | Volume par compte de `camin_progression` (près de 10 000 lignes possibles) | Corrigé : unités 1 à 49, leçons 1 à 20, forme de la valeur vérifiée selon la clé |
| 2026-12-05 | Mineur | Page Confidentialité : la porte choisie et les défis n'étaient pas cités | Corrigé en oc, fr, es, en, ca ; l'arabe reste à reprendre avec Aran |
| 2026-12-05 | Mineur | `carnet_cartes` et `lesson_progress` ouvertes à `anon` par les droits par défaut (0 ligne : la RLS seule filtre) | Ouvert : retirer les droits d'`anon`, à proposer à Romain (feu vert pour la base) |
