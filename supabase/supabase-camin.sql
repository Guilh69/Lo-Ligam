-- Progression du nouveau parcours (chantier 68, étape 4, lot 2, 2026-12-05).
-- Sans compte, la progression reste dans le navigateur (clé « lo-ligam-camin »,
-- app/src/lib/camin/progression.js) ; avec un compte, elle est aussi gardée
-- ici, pour la retrouver sur tous ses appareils. Une ligne par élément, comme
-- le carnet de révision (supabase-carnet.sql) : deux appareils qui notent
-- chacun une leçon ne s'écrasent pas ; clé par clé, la plus récente gagne.
--   clau  : « porte », « sons », « lecon:1.2 » (leçon finie), « defi:1 » (le
--           défi d'une unité) ; rien d'autre n'est accepté
--   valor : la porte choisie ("parli"…), les sons (true ou false), la date de
--           la leçon finie, ou le défi ({"niveau", "etat", "date"}) ; relu
--           avec soin par le site, qui ignore ce qui n'a pas la bonne forme
--   maj   : quand l'élément a changé (date donnée par l'appareil, comme dans
--           le carnet)
-- Le site n'y met rien de plus que ce que la page « Confidentialité » annonce
-- déjà (« ta progression et ton carnet sont aussi enregistrés dans ton
-- compte »). Effacée avec le compte (on delete cascade, supabase-compte.sql).
-- Appliquée avec l'accord de Romain, relue par Rodrigo.

create table if not exists public.camin_progression (
	user_id uuid not null references auth.users (id) on delete cascade,
	clau text not null check (clau ~ '^(porte|sons|lecon:[1-9][0-9]?\.[1-9][0-9]?|defi:[1-9][0-9]?)$'),
	valor jsonb not null check (pg_column_size(valor) <= 200),
	maj timestamptz not null default now(),
	primary key (user_id, clau)
);

-- Chacun ne voit et ne modifie que sa propre progression ; un visiteur sans
-- compte n'y a aucun accès (ni droits, ni politique).
alter table public.camin_progression enable row level security;

revoke all on table public.camin_progression from public, anon, authenticated;
grant select, insert, update, delete on table public.camin_progression to authenticated;

drop policy if exists "Parcours : lire sa progression" on public.camin_progression;
create policy "Parcours : lire sa progression" on public.camin_progression for select to authenticated
	using ((select auth.uid ()) = user_id);

drop policy if exists "Parcours : ajouter sa progression" on public.camin_progression;
create policy "Parcours : ajouter sa progression" on public.camin_progression for insert to authenticated
	with check ((select auth.uid ()) = user_id);

drop policy if exists "Parcours : modifier sa progression" on public.camin_progression;
create policy "Parcours : modifier sa progression" on public.camin_progression for update to authenticated
	using ((select auth.uid ()) = user_id)
	with check ((select auth.uid ()) = user_id);

drop policy if exists "Parcours : effacer sa progression" on public.camin_progression;
create policy "Parcours : effacer sa progression" on public.camin_progression for delete to authenticated
	using ((select auth.uid ()) = user_id);
