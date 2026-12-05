-- Lo Ligam — vérification des règles d'accès de la progression du parcours
-- (lot 2, 2026-12-05 ; jours d'étude ajoutés le même jour, supabase-camin-jours.sql)
-- =============================================================================
-- Joue tour à tour un visiteur anonyme et deux membres (A et B), et tente tout
-- ce qui doit être refusé. Les comptes d'essai n'existent que le temps du
-- test : le bloc finit par une erreur volontaire qui ANNULE TOUT (rien n'est
-- écrit dans la base). Le résultat se lit dans le message d'erreur : chaque
-- ligne commence par « ok » ou « ECHEC ».
--
-- À lancer une fois supabase-camin.sql appliqué (SQL Editor → New query → Run).

do $tests$
declare
	r text[] := '{}';
	A uuid := '00000000-0000-4000-a000-0000000000c1';
	B uuid := '00000000-0000-4000-a000-0000000000c2';
	n int;
begin
	insert into auth.users (id, email, aud, role) values
		(A, 'essai-camin-a@loligam.test', 'authenticated', 'authenticated'),
		(B, 'essai-camin-b@loligam.test', 'authenticated', 'authenticated');

	-- 1. anonyme : ni lecture ni écriture
	begin set local role anon; perform count(*) from public.camin_progression; r := array_append(r, 'ECHEC anon lit'); exception when others then r := array_append(r, 'ok anon ne lit pas'); end;
	begin set local role anon; insert into public.camin_progression (user_id, clau, valor) values (A, 'porte', '"parli"'); r := array_append(r, 'ECHEC anon écrit'); exception when others then r := array_append(r, 'ok anon n''écrit pas'); end;
	reset role;

	-- 2. A note sa progression, comme le site (upsert)
	perform set_config('request.jwt.claims', json_build_object('sub', A, 'role', 'authenticated')::text, true);
	set local role authenticated;
	insert into public.camin_progression (user_id, clau, valor, maj) values
		(A, 'porte', '"parli"', '2026-12-05T08:00:00Z'),
		(A, 'sons', 'false', '2026-12-05T08:00:00Z'),
		(A, 'lecon:1.1', '"2026-12-05T08:00:00.000Z"', '2026-12-05T08:00:00Z'),
		(A, 'defi:1', '{"niveau":"mot","etat":"passe","date":"2026-12-05T08:00:00.000Z"}', '2026-12-05T08:00:00Z');
	r := array_append(r, 'ok A note porte, sons, leçon et défi');
	insert into public.camin_progression (user_id, clau, valor, maj) values (A, 'porte', '"pais"', '2026-12-06T08:00:00Z')
		on conflict (user_id, clau) do update set valor = excluded.valor, maj = excluded.maj;
	select count(*) into n from public.camin_progression where user_id = A and clau = 'porte' and valor = '"pais"';
	r := array_append(r, (case when n = 1 then 'ok A change sa porte (upsert)' else 'ECHEC upsert de A' end));
	begin insert into public.camin_progression (user_id, clau, valor) values (B, 'porte', '"parli"'); r := array_append(r, 'ECHEC A écrit au nom de B'); exception when others then r := array_append(r, 'ok A n''écrit pas au nom de B'); end;
	begin insert into public.camin_progression (user_id, clau, valor) values (A, 'pirate', '1'); r := array_append(r, 'ECHEC clé inconnue acceptée'); exception when others then r := array_append(r, 'ok clé inconnue refusée'); end;
	begin insert into public.camin_progression (user_id, clau, valor) values (A, 'lecon:0.1', '"x"'); r := array_append(r, 'ECHEC leçon 0.1 acceptée'); exception when others then r := array_append(r, 'ok leçon 0.1 refusée'); end;
	begin insert into public.camin_progression (user_id, clau, valor) values (A, 'lecon:1.1;drop', '"x"'); r := array_append(r, 'ECHEC clé allongée acceptée'); exception when others then r := array_append(r, 'ok clé allongée refusée'); end;
	begin insert into public.camin_progression (user_id, clau, valor) values (A, 'defi:2', jsonb_build_object('niveau', repeat('x', 400))); r := array_append(r, 'ECHEC valeur de 400 octets acceptée'); exception when others then r := array_append(r, 'ok valeur trop lourde refusée'); end;
	begin insert into public.camin_progression (user_id, clau, valor) values (A, 'lecon:50.1', '"x"'); r := array_append(r, 'ECHEC unité 50 acceptée'); exception when others then r := array_append(r, 'ok unité 50 refusée'); end;
	begin insert into public.camin_progression (user_id, clau, valor) values (A, 'lecon:1.21', '"x"'); r := array_append(r, 'ECHEC leçon 21 acceptée'); exception when others then r := array_append(r, 'ok leçon 21 refusée'); end;
	begin insert into public.camin_progression (user_id, clau, valor) values (A, 'lecon:1.3', '{"a":1}'); r := array_append(r, 'ECHEC leçon en objet acceptée'); exception when others then r := array_append(r, 'ok leçon en objet refusée'); end;
	begin insert into public.camin_progression (user_id, clau, valor) values (A, 'sons', '"oui"') on conflict (user_id, clau) do update set valor = excluded.valor; r := array_append(r, 'ECHEC sons en texte accepté'); exception when others then r := array_append(r, 'ok sons en texte refusé'); end;

	-- 2 bis. les jours d'étude : une ligne par mois, un nombre dont chaque bit est un jour
	insert into public.camin_progression (user_id, clau, valor, maj) values (A, 'jours:2026-12', '17', '2026-12-05T12:00:00Z');
	r := array_append(r, 'ok A note un mois de jours d''étude (1er et 5 décembre)');
	insert into public.camin_progression (user_id, clau, valor, maj) values (A, 'jours:2026-12', '49', '2026-12-06T12:00:00Z')
		on conflict (user_id, clau) do update set valor = excluded.valor, maj = excluded.maj;
	select count(*) into n from public.camin_progression where user_id = A and clau = 'jours:2026-12' and valor = '49';
	r := array_append(r, (case when n = 1 then 'ok A complète son mois (upsert)' else 'ECHEC upsert des jours de A' end));
	insert into public.camin_progression (user_id, clau, valor) values (A, 'jours:2026-11', '2147483647');
	r := array_append(r, 'ok les 31 jours d''un mois (2147483647) sont acceptés');
	begin insert into public.camin_progression (user_id, clau, valor) values (A, 'jours:2026-13', '5'); r := array_append(r, 'ECHEC mois 13 accepté'); exception when others then r := array_append(r, 'ok mois 13 refusé'); end;
	begin insert into public.camin_progression (user_id, clau, valor) values (A, 'jours:2026-00', '5'); r := array_append(r, 'ECHEC mois 00 accepté'); exception when others then r := array_append(r, 'ok mois 00 refusé'); end;
	begin insert into public.camin_progression (user_id, clau, valor) values (A, 'jours:1999-12', '5'); r := array_append(r, 'ECHEC année 1999 acceptée'); exception when others then r := array_append(r, 'ok année 1999 refusée'); end;
	begin insert into public.camin_progression (user_id, clau, valor) values (A, 'jours:2100-01', '5'); r := array_append(r, 'ECHEC année 2100 acceptée'); exception when others then r := array_append(r, 'ok année 2100 refusée'); end;
	begin insert into public.camin_progression (user_id, clau, valor) values (A, 'jours:2026-10;drop', '5'); r := array_append(r, 'ECHEC clé de jours allongée acceptée'); exception when others then r := array_append(r, 'ok clé de jours allongée refusée'); end;
	begin insert into public.camin_progression (user_id, clau, valor) values (A, 'jours:2026-10', '0'); r := array_append(r, 'ECHEC jours à zéro acceptés'); exception when others then r := array_append(r, 'ok jours à zéro refusés'); end;
	begin insert into public.camin_progression (user_id, clau, valor) values (A, 'jours:2026-10', '-5'); r := array_append(r, 'ECHEC jours négatifs acceptés'); exception when others then r := array_append(r, 'ok jours négatifs refusés'); end;
	begin insert into public.camin_progression (user_id, clau, valor) values (A, 'jours:2026-10', '1.5'); r := array_append(r, 'ECHEC jours décimaux acceptés'); exception when others then r := array_append(r, 'ok jours décimaux refusés'); end;
	begin insert into public.camin_progression (user_id, clau, valor) values (A, 'jours:2026-10', '2147483648'); r := array_append(r, 'ECHEC 2^31 accepté'); exception when others then r := array_append(r, 'ok 2^31 refusé (plus de 31 jours)'); end;
	begin insert into public.camin_progression (user_id, clau, valor) values (A, 'jours:2026-10', '99999999999999999999'); r := array_append(r, 'ECHEC nombre énorme accepté'); exception when others then r := array_append(r, 'ok nombre énorme refusé'); end;
	begin insert into public.camin_progression (user_id, clau, valor) values (A, 'jours:2026-10', '"17"'); r := array_append(r, 'ECHEC jours en texte acceptés'); exception when others then r := array_append(r, 'ok jours en texte refusés'); end;
	begin insert into public.camin_progression (user_id, clau, valor) values (A, 'jours:2026-10', '[17]'); r := array_append(r, 'ECHEC jours en liste acceptés'); exception when others then r := array_append(r, 'ok jours en liste refusés'); end;
	begin insert into public.camin_progression (user_id, clau, valor) values (A, 'jours:2026-10', 'true'); r := array_append(r, 'ECHEC jours en booléen acceptés'); exception when others then r := array_append(r, 'ok jours en booléen refusés'); end;
	begin insert into public.camin_progression (user_id, clau, valor) values (A, 'lecon:1.4', '17'); r := array_append(r, 'ECHEC leçon en nombre acceptée'); exception when others then r := array_append(r, 'ok leçon en nombre refusée'); end;
	reset role;

	-- 3. B ne voit ni ne touche rien de A
	perform set_config('request.jwt.claims', json_build_object('sub', B, 'role', 'authenticated')::text, true);
	set local role authenticated;
	select count(*) into n from public.camin_progression;
	r := array_append(r, (case when n = 0 then 'ok B ne voit pas la progression de A' else 'ECHEC B voit ' || n || ' ligne(s) de A' end));
	update public.camin_progression set valor = '"curios"' where user_id = A; get diagnostics n = row_count;
	r := array_append(r, (case when n = 0 then 'ok B ne modifie pas A' else 'ECHEC B modifie A' end));
	delete from public.camin_progression where user_id = A; get diagnostics n = row_count;
	r := array_append(r, (case when n = 0 then 'ok B n''efface pas A' else 'ECHEC B efface A' end));
	begin update public.camin_progression set user_id = B where user_id = A; get diagnostics n = row_count;
		r := array_append(r, (case when n = 0 then 'ok B ne s''approprie pas les lignes de A' else 'ECHEC B s''approprie A' end));
	exception when others then r := array_append(r, 'ok B ne s''approprie pas les lignes de A'); end;
	reset role;

	-- 4. A ne donne pas ses lignes à B
	perform set_config('request.jwt.claims', json_build_object('sub', A, 'role', 'authenticated')::text, true);
	set local role authenticated;
	begin update public.camin_progression set user_id = B where user_id = A; get diagnostics n = row_count;
		r := array_append(r, (case when n = 0 then 'ok A ne donne pas ses lignes' else 'ECHEC A donne ses lignes à B' end));
	exception when others then r := array_append(r, 'ok A ne donne pas ses lignes'); end;
	reset role;

	-- 5. le compte effacé emporte sa progression
	delete from auth.users where id = A;
	select count(*) into n from public.camin_progression where user_id = A;
	r := array_append(r, (case when n = 0 then 'ok compte effacé, progression effacée' else 'ECHEC ' || n || ' ligne(s) restent' end));

	raise exception E'Résultat (tout est annulé) :\n%', array_to_string(r, E'\n');
end
$tests$;
