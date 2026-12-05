<script>
	// Ce que dit lo Congrès d'un mot, dans la fiche (phase 1, 2026-12-05).
	//
	// Romain, 05-12 : « dans le respect du Congrès », « ils seront sources et
	// remerciés », un courriel à lo Congrès avant l'ouverture au public. En
	// attendant leur accord écrit, une seule façon de faire (`MODE_CONGRES`,
	// './congres-fiche.js') : à la demande, au clic, par le serveur du site, et
	// rien n'est gardé. La réponse vit dans cet écran ; changer de mot l'efface.
	// Réservé pour l'instant à l'administrateur (le serveur le refuse aux autres,
	// `/api/congres/cercar`) ; les visiteurs ont le lien vers dicodòc, qu'ils
	// consultent eux-mêmes.
	import { dev } from '$app/env';
	import { esAdmin } from '#lib/adminStore.js';
	import { supabase } from '#lib/supabaseClient.js';
	import { creditCongres, etatBasic, lireCongres } from './congres-fiche.js';

	/** terme : le mot occitan de la fiche */
	let { terme } = $props();

	/** @type {{ terme: string, etat: 'attente' | 'ok' | 'vide' | 'indispo' | 'reserve', lignes: any[] }} */
	let reponse = $state({ terme: '', etat: 'attente', lignes: [] });
	let enCours = $state(false);
	/** @type {AbortController | null} */
	let controle = null;

	// la réponse d'un autre mot ne reste pas affichée
	const visible = $derived(reponse.terme === terme ? reponse : null);
	// en développement, le serveur accepte tout le monde (comme `/api/congres/cercar`)
	const permis = $derived($esAdmin || dev);
	// le serveur ne cherche rien en dessous de deux lettres (« e », « a », « o »)
	const tropCourt = $derived(terme.length < 2);

	// changer de mot coupe l'appel en vol et efface la lecture : elle ne survit pas à sa fiche
	$effect(() => {
		void terme;
		return () => {
			controle?.abort();
			enCours = false;
			reponse = { terme: '', etat: 'attente', lignes: [] };
		};
	});

	async function demander() {
		if (enCours || tropCourt) return;
		const demande = terme;
		const moi = (controle = new AbortController());
		enCours = true;
		let r = { terme: demande, etat: 'indispo', lignes: [] };
		try {
			const { data } = await supabase.auth.getSession();
			if (moi.signal.aborted) return;
			const jeton = data?.session?.access_token;
			const res = await fetch(`/api/congres/cercar?q=${encodeURIComponent(demande)}`, {
				cache: 'no-store',
				signal: moi.signal,
				headers: jeton ? { Authorization: `Bearer ${jeton}` } : {}
			});
			if (res.status === 403) r = { terme: demande, etat: 'reserve', lignes: [] };
			else if (res.ok) {
				const d = await res.json();
				const lignes = lireCongres(d);
				r = { terme: demande, etat: lignes.length ? 'ok' : etatBasic(d) === 'ok' ? 'vide' : 'indispo', lignes };
			}
		} catch (e) {
			if (e?.name === 'AbortError') return;
		}
		if (moi.signal.aborted) return; // le mot a changé pendant l'attente : cette réponse n'est plus la bonne
		reponse = r;
		enCours = false;
	}
</script>

<section class="congres" aria-labelledby="congres-titre">
	<h4 id="congres-titre" class="etiquette">Chez lo Congrès</h4>

	{#if permis && !tropCourt}
		<!-- aria-disabled plutôt que disabled : le focus clavier ne tombe pas sur la page pendant l'appel -->
		<button type="button" class="pc pc-2" onclick={demander} aria-disabled={enCours}>
			{enCours ? 'Consultation…' : 'Voir ce que dit lo Congrès'}
		</button>
	{:else if permis}
		<p class="note">Un mot d'une lettre ne se cherche pas chez lo Congrès : ouvre dicodòc.</p>
	{/if}

	<div class="reponse" role="status" aria-live="polite">
		{#if visible?.etat === 'ok'}
			<ul class="lignes">
				{#each visible.lignes as l, i (i)}
					<li>
						<span class="oc" lang="oc">{l.oc}</span>
						{#if l.fr}<span class="fr"> · {l.fr}</span>{/if}
						{#if l.variete}<span class="variete"> ({l.variete})</span>{/if}
					</li>
				{/each}
			</ul>
			<p class="source">{creditCongres()}. Lu à l'instant, rien n'est gardé.</p>
		{:else if visible?.etat === 'vide'}
			<p class="note">Lo Basic ne connaît pas « {visible.terme} » seul : le mot s'emploie peut-être dans une expression, ou sous une autre forme.</p>
		{:else if visible?.etat === 'reserve'}
			<p class="note">Cette consultation est réservée à l'administrateur pour l'instant.</p>
		{:else if visible?.etat === 'indispo'}
			<p class="note">Lo Congrès ne répond pas pour l'instant. Réessaie dans un moment, ou ouvre dicodòc.</p>
		{/if}
	</div>

	<p class="note">
		Pour vérifier une forme, <a href="https://dicodoc.eu/" target="_blank" rel="noopener noreferrer">dicodòc<span class="sr"> (nouvel onglet)</span></a>, le dictionnaire de lo Congrès, fait foi.
	</p>
</section>

<style>
	.congres {
		margin-top: 1rem;
		padding-top: 0.7rem;
		border-top: 1px solid var(--t-linha);
	}
	.etiquette {
		margin: 0 0 0.4rem;
		font: inherit;
		font-size: 0.85rem;
		font-weight: 400;
		color: var(--t-tinta-2);
	}
	.reponse {
		margin-top: 0.5rem;
	}
	.lignes {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.lignes li {
		padding: 0.15rem 0;
	}
	.oc {
		font-weight: 700;
	}
	.fr,
	.variete {
		color: var(--t-tinta-2);
	}
	.source,
	.note {
		margin: 0.4rem 0 0;
		font-size: 0.85rem;
		color: var(--t-tinta-2);
	}
	a {
		color: inherit;
		text-underline-offset: 0.2em;
	}
	a:focus-visible {
		outline: 3px solid var(--t-aur-clar, #ffd98a);
		outline-offset: 2px;
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
</style>
