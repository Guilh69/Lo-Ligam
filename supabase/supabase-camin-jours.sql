-- Les jours d'étude dans le compte (chantier 68, 2026-12-05).
-- Décision D5 de Romain (cumul qui ne baisse jamais) : après une déconnexion ou
-- sur un autre appareil, le cumul de jours d'étude du Carnet du jour doit revenir
-- avec le compte. Sans cela, il repartait de ce que disent les dates des leçons,
-- des défis et des cartes, et pouvait donc baisser.
--
-- Une ligne par MOIS dans la table camin_progression déjà en place :
--   clau  : « jours:2026-12 » (mois de 2020-01 à 2099-12 : au plus 960 lignes
--           de jours par compte, 12 par an)
--   valor : un nombre entier de 1 à 2147483647 (2^31 - 1) ; le bit du jour j
--           (de 0 à 30) dit « étudié le jour j + 1 » : le 5 décembre, c'est le
--           bit 4, soit 16 ; le 1er et le 5 : 17. Rien d'autre n'est accepté
--           (ni zéro, ni décimal, ni texte, ni nombre trop grand).
--   maj   : le dernier jour étudié du mois, à midi (le site la calcule ; elle ne
--           décide de rien, les jours se rejoignent par UNION et non par date)
-- Seuls les jours étudiés (une date par jour, sans heure ni contenu) sont
-- gardés : rien de plus que ce que la page « Confidentialité » annonce déjà
-- (« ta progression est aussi enregistrée dans ton compte »). Effacés avec le
-- compte (on delete cascade). Les politiques d'accès ne changent pas : chacun
-- ne voit et ne modifie que ses propres lignes.
--
-- Un seul ALTER TABLE : les deux règles sont remplacées d'un coup, la table
-- n'est jamais sans contrôle. Rejouable sans dégât. À appliquer avec l'accord
-- de Romain, AVANT de mettre en ligne le code qui envoie ces lignes ; contrôle :
-- verificacion-camin.sql (mêmes essais que le lot 2, plus ceux des jours).

alter table public.camin_progression
	drop constraint if exists camin_progression_clau_check,
	drop constraint if exists camin_progression_forme,
	add constraint camin_progression_clau_check check (
		clau ~ '^(porte|sons|lecon:([1-9]|[1-4][0-9])\.([1-9]|1[0-9]|20)|defi:([1-9]|[1-4][0-9])|jours:20[2-9][0-9]-(0[1-9]|1[0-2]))$'
	),
	add constraint camin_progression_forme check (
		case
			when clau = 'sons' then jsonb_typeof(valor) = 'boolean'
			when clau like 'defi:%' then jsonb_typeof(valor) = 'object'
			when clau like 'jours:%' then
				case
					when jsonb_typeof(valor) <> 'number' then false
					when (valor #>> '{}') !~ '^[1-9][0-9]{0,9}$' then false
					else (valor #>> '{}')::bigint <= 2147483647
				end
			else jsonb_typeof(valor) = 'string'
		end
	);
