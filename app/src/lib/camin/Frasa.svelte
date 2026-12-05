<script>
	// Écran 6, « D'où ça vient ? » (maquette 6B retenue par Romain le 2026-12-05) :
	// la page d'une phrase du parcours. Un appel de note (un chiffre) seulement
	// après ce qui n'est pas du vocabulaire de base (Romain, 2026-12-05), et la
	// note donne le livre et la page. Moins de 840 px : la note monte du bas dans
	// une feuille ; à 840 px et plus : elle est dans la marge, comme dans un livre.
	// « Signaler une erreur » écrit dans la table des remarques du site (la même
	// que l'outil de relecture, lib/lesson/Remarcas.svelte), sans compte requis ;
	// Romain les relit. Le signalement vise la phrase (ou une note de la phrase).
	import { tick } from 'svelte';
	import Icona from '#lib/components/Icona.svelte';
	import Marques from '#lib/gabarits/Marques.svelte';
	import { supabase } from '#lib/supabaseClient.js';
	import SonFrasa from './SonFrasa.svelte';
	import { explicationDe, phraseDe, scenaDe } from './escenas.js';
	import { mesurar } from './mesura.js';

	/** id : l'identifiant de la phrase (déjà validé par la page) */
	let { id } = $props();

	const phrase = $derived(phraseDe(id));
	const expl = $derived(explicationDe(id));
	const scena = $derived(scenaDe(phrase.unitat));
	const lignes = $derived(expl?.lignes ?? []);
	const notes = $derived(expl?.notas ?? {});
	const avecNotes = $derived(lignes.some((l) => l.nota));

	let racina = $state(null);
	let larg = $state(0);
	const etendut = $derived(larg >= 840);

	// 0 : rien d'ouvert ; 1 : la source (feuille, moins de 840 px) ; 2 : le signalement
	let etat = $state(0);
	let nota = $state(0); // la note visée (0 : toute la phrase)
	let dorbidor = null;

	// le signalement
	let tèxte = $state('');
	let mandant = $state(false);
	let mandat = $state(false);
	let error = $state('');

	const sources = (n) => (notes[n] ?? []).map((s) => ({ livre: expl.libres[s.livre], page: s.page }));

	/** À l'ouverture de la feuille, le focus y entre (sans faire défiler la page). */
	function focalizar(el) {
		el.focus({ preventScroll: true });
	}
	function entrar(el, ok) {
		if (ok) el.focus({ preventScroll: true });
	}
	async function tampar() {
		etat = 0;
		await tick();
		dorbidor?.focus({ preventScroll: true });
	}
	function obrir(e, e2, n) {
		dorbidor = e.currentTarget;
		nota = n;
		etat = e2;
		mandat = false;
		error = '';
	}

	async function mandar(e) {
		e.preventDefault();
		if (tèxte.trim().length < 2 || mandant) return;
		mandant = true;
		error = '';
		const cibla = nota ? `phrase ${id}, note ${nota}` : `phrase ${id}`;
		// une seule ligne pour la cible (la base refuse les retours à la ligne, supabase-notas.sql)
		const { error: err } = await supabase.from('remarcas').insert({
			pagina: location.pathname,
			modul: 'camin',
			etapa: null,
			bloc: null,
			cibla: cibla.slice(0, 300),
			extrait: `${phrase.oc} (${phrase.fr})`.replace(/\s+/g, ' ').slice(0, 500),
			tèxte: `${cibla} : ${tèxte.trim()}`.slice(0, 2000)
		});
		mandant = false;
		if (err) {
			error = 'L’envoi n’a pas marché. Réessaie dans un moment.';
			return;
		}
		mandat = true;
		tèxte = '';
	}
</script>

<!-- Échap ferme la feuille de cet écran -->
<svelte:window onkeydown={(e) => etat > 0 && !etendut && e.key === 'Escape' && racina?.contains(document.activeElement) && tampar()} />

{#snippet signalar()}
	{#if mandat}
		<p class="merci" role="status">Merci, c’est transmis. Romain relit chaque signalement.</p>
	{:else}
		<form class="signal" onsubmit={mandar}>
			<label for="signal-{id}">Qu’est-ce qui ne va pas{nota ? ' dans cette phrase' : ''} ?</label>
			<textarea id="signal-{id}" rows="3" bind:value={tèxte} maxlength="1500" use:entrar={etendut && etat === 2}></textarea>
			<p class="ap-petit">Romain relit chaque signalement. Rien d’autre n’est envoyé que ton message.</p>
			{#if error}<p class="erreur" role="alert">{error}</p>{/if}
			<button type="submit" class="pc" disabled={mandant || tèxte.trim().length < 2}>Envoyer</button>
		</form>
	{/if}
{/snippet}

<div class="ap-ecran" bind:this={racina} use:mesurar={(w) => (larg = w)}>
	<div class="ap-corps b-corps" inert={etat > 0 && !etendut}>
		<p class="ap-petit">Unité {phrase.unitat} · {scena.fr}</p>
		<h1 class="ap-gros titol" lang="oc">{phrase.oc}</h1>
		<p class="ap-glosa">({phrase.fr})</p>
		<div class="escotar"><SonFrasa {id} gran label="Écouter {phrase.oc}" /></div>
		{#each lignes as l, i (i)}
			<div class="frase">
				<p class="texte">
					<Marques texte={l.texte} />
					{#if l.nota}<button type="button" class="apel" aria-label="D’où ça vient ? Note {l.nota}" onclick={(e) => obrir(e, 1, l.nota)}>{l.nota}</button>{/if}
				</p>
				{#if etendut && l.nota}
					<aside class="marge" aria-label="Note {l.nota}, d’où ça vient ?">
						<ul class="fonts">
							{#each sources(l.nota) as s (s.livre)}<li><span class="m-num">{l.nota}</span> <i>{s.livre}</i>, {s.page}</li>{/each}
						</ul>
						<button type="button" class="ap-lien m-lien" onclick={(e) => obrir(e, 2, l.nota)}>Signaler une erreur dans cette phrase</button>
					</aside>
				{/if}
			</div>
		{/each}
		{#if avecNotes}<p class="ap-petit">Touche le chiffre pour voir d’où ça vient.</p>{:else}<p class="ap-petit">Cette phrase est du vocabulaire de base : elle n’a pas de source à citer.</p>{/if}
		<button type="button" class="ap-lien signal-lien" onclick={(e) => obrir(e, 2, 0)}><Icona nom="senhal" size="1.1rem" /> Signaler une erreur</button>
		{#if etendut && etat === 2}{@render signalar()}{/if}
		<a class="ap-lien retour" href="/aprene">Revenir au chemin</a>
	</div>
	{#if etat > 0 && !etendut}
		<div class="vel" aria-hidden="true"></div>
		<div class="fuelha" role="dialog" aria-modal="true" aria-label={etat === 1 ? 'D’où ça vient ?' : 'Signaler une erreur'} tabindex="-1" use:focalizar>
			<span class="poncha" aria-hidden="true"></span>
			<div class="f-cap">
				<h2 class="d-titol">{#if etat === 1}D’où ça vient ? <span class="ap-petit">note {nota}</span>{:else}Signaler une erreur{/if}</h2>
				<button type="button" class="ap-nu" aria-label="Fermer" onclick={tampar}><Icona nom="fermer" size="1.3rem" /></button>
			</div>
			{#if etat === 1}
				<ul class="fonts">
					{#each sources(nota) as s (s.livre)}<li><i>{s.livre}</i>, {s.page}</li>{/each}
				</ul>
				<button type="button" class="pc pc-2" onclick={() => (etat = 2)}><Icona nom="senhal" size="1.1rem" /> Signaler une erreur dans cette phrase</button>
			{:else}
				{@render signalar()}
			{/if}
		</div>
	{/if}
</div>

<style>
	.titol {
		font-size: 2.8rem;
		color: var(--t-aur-gros);
		text-wrap: balance;
	}
	.escotar {
		margin: 0.2rem 0 0.4rem;
	}
	.texte {
		font-size: 1.08rem;
		line-height: 1.6;
	}
	.d-titol {
		margin: 0;
		font-size: 1.05rem;
		font-weight: 700;
	}
	.fonts {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		line-height: 1.45;
	}
	.signal-lien,
	.retour {
		align-self: flex-start;
		padding-left: 0;
	}
	.signal {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.signal label {
		font-weight: 700;
	}
	.signal textarea {
		width: 100%;
		padding: 0.6rem;
		border: 1px solid var(--t-tinta-2);
		border-radius: 8px;
		background: var(--t-fons);
		color: var(--t-tinta);
		font: inherit;
		resize: vertical;
	}
	.signal textarea:focus-visible {
		outline: 3px solid var(--t-aur);
		outline-offset: 1px;
	}
	.signal .pc {
		width: 100%;
	}
	.erreur {
		color: var(--t-brique, var(--t-tinta));
		font-weight: 700;
	}
	.merci {
		line-height: 1.5;
	}

	/* l appel de note, puis la feuille */
	.apel {
		position: relative;
		display: inline-grid;
		place-items: center;
		min-width: 1.7rem;
		height: 1.7rem;
		margin-left: 0.2rem;
		padding: 0 0.3rem;
		border: 1px solid var(--t-tinta-2);
		border-radius: 4px;
		background: transparent;
		color: var(--t-tinta);
		font: 700 0.8rem/1 var(--font-body);
		vertical-align: 0.15em;
		cursor: pointer;
	}
	/* zone de toucher de 44 px autour du petit chiffre */
	.apel::after {
		content: '';
		position: absolute;
		inset: -0.6rem;
	}
	.apel:focus-visible {
		outline: 3px solid var(--t-aur);
		outline-offset: 2px;
	}
	/* la page defile avec le site : le voile et la feuille tiennent a l ecran */
	.vel {
		position: fixed;
		z-index: 80;
		inset: 0;
		background: var(--t-vel);
	}
	.fuelha {
		position: fixed;
		z-index: 81;
		right: 0;
		bottom: 0;
		left: 0;
		display: flex;
		flex-direction: column;
		gap: 0.8rem;
		max-height: 85%;
		padding: 0.8rem 1.25rem 1.25rem;
		overflow-y: auto;
		border-radius: 14px 14px 0 0;
		background: var(--t-fons);
		box-shadow: 0 -3px 6px var(--pc-ombre);
		animation: monta 0.4s cubic-bezier(0.2, 0.8, 0.2, 1) both;
	}
	.fuelha:focus {
		outline: none;
	}
	.poncha {
		align-self: center;
		width: 2.5rem;
		height: 3px;
		border-radius: 2px;
		background: var(--t-linha);
	}
	.f-cap {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}
	.fuelha .pc-2 {
		width: 100%;
	}
	@keyframes monta {
		from {
			transform: translateY(100%);
		}
	}

	/* tablette debout : le texte en colonne centrale, la feuille a sa largeur */
	@container ecran (min-width: 600px) {
		.titol {
			font-size: 3.6rem;
		}
		.texte {
			font-size: 1.2rem;
		}
		.fuelha {
			right: max(0px, calc((100% - 36rem) / 2));
			left: max(0px, calc((100% - 36rem) / 2));
			padding: 1rem 2rem 2rem;
		}
	}
	/* ordinateur : notes en marge, comme dans un livre. Une colonne de texte de
	   34 rem et une marge de 16 rem ; la note reste a la hauteur de sa phrase,
	   sans feuille ; le formulaire de signalement s ouvre sous le texte */
	@container ecran (min-width: 840px) {
		.b-corps {
			padding-inline: max(1rem, calc((100% - 52rem) / 2));
		}
		.b-corps > * {
			max-width: 34rem;
		}
		.frase {
			position: relative;
		}
		.marge {
			position: absolute;
			top: 0.3rem;
			left: calc(100% + 1.5rem);
			width: 16rem;
			padding-top: 0.5rem;
			border-top: 1px solid var(--t-linha);
			color: var(--t-tinta-2);
			font-size: 0.85rem;
			line-height: 1.4;
		}
		.marge .fonts {
			gap: 0.3rem;
		}
		.m-num {
			display: inline-grid;
			place-items: center;
			min-width: 1.3rem;
			height: 1.3rem;
			margin-right: 0.2rem;
			border: 1px solid currentColor;
			border-radius: 4px;
			font-weight: 700;
			font-size: 0.75rem;
		}
		.m-lien {
			justify-content: flex-start;
			margin-top: 0.3rem;
			padding-left: 0;
			font-size: inherit;
			text-align: left;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.fuelha {
			animation: none;
		}
	}
</style>
