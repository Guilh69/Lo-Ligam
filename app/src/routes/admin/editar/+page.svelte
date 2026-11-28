<script>
	// « Editar » en liste (2026-11-29, choix A de Romain) : tous les textes d'une
	// page, un champ par texte, l'aperçu du rendu sous chaque champ, et un seul
	// bouton « Publicar » en haut. Le moteur est celui de l'édition sur place
	// (brouillons dans pagina_elements, estat = 'brolhon', puis RPC
	// publicar_pagina) : rien n'est écrit ici en double. L'ajout, la suppression
	// et l'ordre des éléments restent dans l'édition sur place (les clés sont
	// attendues telles quelles par le code des pages).
	import { onMount, onDestroy } from 'svelte';
	import { supabase } from '#lib/supabaseClient.js';
	import {
		edicion,
		element,
		txt,
		cambiar,
		publicar,
		anullar,
		nombreCambiaments,
		brolhonsInvalids,
		ligamValid,
		MARCATS,
		quitar
	} from '#lib/edicion/edicion.svelte.js';
	import { etiqueta, SOLA_LENGA } from '#lib/edicion/etiquetas.js';
	import { segments } from '#lib/edicion/marcat.js';

	const COLOMNAS = 'clau,estat,pagina,tipe,lista,ordre,oc,fr,es,en,ca,ligam,imatge,visible,suprimit';

	// pagina -> chemin public, pour « Dobrir la pagina »
	const CAMINS = {
		acuelh: '/',
		parcors: '/aprene',
		visio: '/apren/visio',
		gramatica: '/apren/gramatica',
		jocs: '/apren/jocs',
		remira: '/apren/remira'
	};
	const ROUTES = new Set([
		'accessibilitat', 'amassa', 'anem', 'apren', 'carta', 'confidencialitat', 'cultura',
		'grops', 'ideas', 'illustracions', 'imagina', 'istoria', 'medias', 'mots', 'obras', 'parla'
	]);
	const camin = (p) => CAMINS[p] ?? (ROUTES.has(p) ? `/${p}` : null);

	let pilas = $state([]);
	let pagina = $state(null);
	let cargant = $state(true);
	let msg = $state(null);

	onMount(async () => {
		edicion.admin = true; // le gabarit admin a déjà contrôlé is_admin
		const { data, error } = await supabase.from('pagina_elements').select('pagina').eq('estat', 'publicat');
		cargant = false;
		if (error) return (msg = { tipe: 'error', text: error.message });
		pilas = [...new Set((data ?? []).map((r) => r.pagina))].sort();
	});

	onDestroy(() => quitar());

	async function causirPagina(p) {
		if (!p) return;
		pagina = p;
		edicion.pagina = p;
		edicion.publicats = {};
		edicion.brolhons = {};
		edicion.messatge = null;
		msg = null;
		cargant = true;
		const { data, error } = await supabase.from('pagina_elements').select(COLOMNAS).eq('pagina', p);
		cargant = false;
		if (error) return (msg = { tipe: 'error', text: error.message });
		const pub = [];
		const bro = {};
		for (const e of data ?? []) (e.estat === 'brolhon' ? (bro[e.clau] = e) : pub.push(e));
		edicion.publicats = Object.fromEntries(pub.map((e) => [e.clau, { ...e, estat: 'publicat' }]));
		edicion.brolhons = bro;
	}

	// les éléments de la page : d'abord ceux qui ne sont dans aucune liste,
	// puis chaque liste avec ses éléments dans l'ordre
	let grops = $derived.by(() => {
		if (!pagina) return [];
		const tots = Object.values({ ...edicion.publicats, ...edicion.brolhons }).filter(
			(e) => e.pagina === pagina && !e.suprimit
		);
		const tri = (a, b) => (a.ordre ?? 0) - (b.ordre ?? 0) || a.clau.localeCompare(b.clau);
		const sol = tots.filter((e) => !e.lista).sort(tri);
		const ambEnfants = new Set(tots.map((e) => e.lista).filter(Boolean));
		const res = [];
		for (const e of sol) {
			if (ambEnfants.has(e.clau)) res.push({ tipe: 'titol', clau: e.clau });
			else res.push({ tipe: 'linha', e });
		}
		for (const lc of [...ambEnfants].sort()) {
			res.push({ tipe: 'titol', clau: lc });
			for (const e of tots.filter((x) => x.lista === lc).sort(tri)) res.push({ tipe: 'linha', e });
		}
		return res;
	});

	let n = $derived(pagina ? nombreCambiaments() : 0);
	let invalids = $derived(brolhonsInvalids());

	const LENGAS = [
		['oc', 'Occitan'],
		['fr', 'Francés'],
		['es', 'Español'],
		['en', 'English'],
		['ca', 'Català']
	];
	// oc toujours ; fr sauf élément occitan seul ; es/en/ca seulement s'ils ont un texte
	const lengasDe = (c) => {
		if (SOLA_LENGA(c)) return [LENGAS[0]];
		const e = element(c);
		return LENGAS.filter(([l]) => l === 'oc' || l === 'fr' || (e?.[l] ?? '') !== '');
	};
</script>

<svelte:head>
	<title>Editar — Espaci d'administracion</title>
</svelte:head>

{#snippet apercebut(text, marcat)}
	<p class="aperc" aria-hidden="true">
		{#if marcat}{#each segments(text) as s, i (i)}{#if s.aur}<span class="aur">{s.t}</span>{:else if s.ital}<i>{s.t}</i>{:else}{s.t}{/if}{/each}{:else}{text}{/if}
	</p>
{/snippet}

<section class="card">
	<h1>Editar una pagina <em>(Modifier une page)</em></h1>
	<p class="subtitle">
		Totes los tèxtes de la pagina causida, un camp per tèxte, l'apercebut jos cada camp.
		Un sol boton « Publicar », en naut : res es en linha avant.
		<em>(Tous les textes de la page choisie, un champ par texte, l'aperçu sous chaque champ. Un seul bouton « Publier » en haut : rien n'est en ligne avant.)</em>
	</p>

	<div class="barra">
		<label class="causida">
			Pagina
			<select value={pagina ?? ''} onchange={(e) => causirPagina(e.currentTarget.value)} disabled={cargant}>
				<option value="" disabled>{cargant ? 'Cargament…' : 'Causís una pagina'}</option>
				{#each pilas as p (p)}
					<option value={p}>{camin(p) ?? p} · {p}</option>
				{/each}
			</select>
		</label>
		{#if pagina}
			<span class="compte">{n === 0 ? 'Cap de cambiament' : n === 1 ? '1 cambiament' : `${n} cambiaments`}</span>
			<button type="button" class="btn-primary" onclick={() => publicar()} disabled={n === 0 || invalids > 0 || edicion.ocupat}>
				{edicion.ocupat ? 'Enregistrament…' : 'Publicar'}
			</button>
			<button type="button" class="btn-segond" onclick={() => anullar()} disabled={n === 0 || edicion.ocupat}>Anullar</button>
			{#if camin(pagina)}
				<a class="btn-segond" href={camin(pagina)} target="_blank" rel="noopener">Dobrir la pagina</a>
			{/if}
		{/if}
	</div>

	{#if msg}<p class="msg {msg.tipe}" role="status">{msg.text}</p>{/if}
	{#if edicion.messatge}<p class="msg {edicion.messatge.tipe}" role="status">{edicion.messatge.text}</p>{/if}
	{#if pagina && invalids > 0}
		<p class="msg error" role="status">Un ligam es mal format : corrige-lo abans de publicar. <em>(Un lien est mal formé : corrige-le avant de publier.)</em></p>
	{/if}

	{#if cargant && pagina}
		<p class="subtitle">Cargament…</p>
	{:else if pagina}
		<p class="ajuda">*mot* = en aur · _mot_ = en italica <em>(dans les tèxtes que la pagina marca)</em></p>
		{#each grops as g, i (i)}
			{#if g.tipe === 'titol'}
				<h2>{etiqueta(g.clau)}</h2>
			{:else}
				{@const c = g.e.clau}
				{@const e = element(c)}
				{@const t = txt(c)}
				<fieldset class="linha" class:canviat={!!edicion.brolhons[c]} class:amagat={e?.visible === false}>
					<legend>
						{etiqueta(c)}
						{#if e?.visible === false}<span class="bada">amagat</span>{/if}
						{#if edicion.brolhons[c]}<span class="bada canviat">cambiat</span>{/if}
						<span class="clau">{c}</span>
					</legend>
					{#if g.e.tipe === 'imatge' && e?.imatge?.url}
						<img class="aperc-imatge" src={e.imatge.url} alt="" loading="lazy" />
					{/if}
					{#if g.e.tipe === 'ligam'}
						<label>Adreça del ligam <em>(/pagina, #ancra o https://…)</em>
							<input
								type="text"
								value={e?.ligam ?? ''}
								class:invalid={!(e?.ligam ?? '') || !ligamValid(e?.ligam)}
								oninput={(ev) => cambiar(c, { ligam: ev.currentTarget.value })}
							/>
						</label>
					{/if}
					{#each lengasDe(c) as [l, nom] (l)}
						<label>{nom}
							<textarea rows="2" value={t[l] ?? ''} oninput={(ev) => cambiar(c, { [l]: ev.currentTarget.value })}></textarea>
						</label>
						{@render apercebut(t[l] ?? '', MARCATS.has(c))}
					{/each}
				</fieldset>
			{/if}
		{/each}
	{/if}
</section>

<style>
	.subtitle em {
		display: block;
		margin-top: 0.2rem;
	}

	.barra {
		position: sticky;
		top: 0.5rem;
		z-index: 2;
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: 0.6rem;
		background: var(--l-sol);
		border: 1px solid var(--t-linha);
		border-radius: 14px;
		padding: 0.6rem 0.7rem;
	}

	.causida {
		flex: 1 1 14rem;
	}

	.compte {
		font-size: 0.85rem;
		font-weight: 600;
		color: var(--t-aur);
		white-space: nowrap;
		padding-bottom: 0.55rem;
	}

	.ajuda {
		margin: 0;
		font-size: 0.78rem;
		color: var(--t-tinta-2);
	}

	.linha {
		border: 1px solid var(--t-linha);
		border-radius: 14px;
		padding: 0.8rem 0.9rem 0.9rem;
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
	}

	.linha.canviat {
		border-color: var(--t-aur);
		background: rgba(238, 175, 52, 0.08);
	}

	.linha.amagat {
		opacity: 0.65;
	}

	.linha legend {
		font-weight: 700;
		font-size: 0.92rem;
		padding: 0 0.4rem;
		display: flex;
		align-items: baseline;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.bada {
		font-size: 0.7rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--t-tinta-2);
	}

	.bada.canviat {
		color: var(--t-aur);
	}

	.clau {
		font-weight: 400;
		font-size: 0.72rem;
		color: var(--t-tinta-2);
		overflow-wrap: anywhere;
	}

	textarea {
		font-family: var(--font-body);
		font-size: 1rem;
		padding: 0.6rem 0.75rem;
		border-radius: 12px;
		border: 1.5px solid rgba(58, 42, 32, 0.15);
		background: white;
		color: var(--color-text);
		resize: vertical;
	}

	input.invalid {
		border-color: var(--l-marca);
	}

	.aperc {
		margin: -0.25rem 0 0;
		padding: 0.45rem 0.7rem;
		font-size: 0.92rem;
		line-height: 1.5;
		background: var(--l-sol);
		border-radius: 10px;
		color: var(--t-tinta);
		overflow-wrap: anywhere;
	}

	.aperc .aur {
		color: var(--t-aur);
		font-weight: 700;
	}

	.aperc-imatge {
		max-height: 9rem;
		max-width: 100%;
		border-radius: 10px;
		align-self: flex-start;
	}

	h2 {
		margin-top: 1.2rem;
		padding-bottom: 0.3rem;
		border-bottom: 1px solid var(--t-linha);
	}
</style>
