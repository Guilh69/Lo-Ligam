<script>
	// Écran 5, le bilan et le défi de fin d'unité (maquette 5B retenue par Romain
	// le 2026-12-05) : l'écran entier à la couleur de l'unité ; le bilan d'abord
	// (« Tu sais dire maintenant », les phrases de l'unité avec leur son), puis le
	// défi en grand et l'échelle d'audace à régler soi-même. Le défi est
	// facultatif : « Je le tente » et « Pas cette fois » sont deux boutons égaux,
	// et les deux sont notés sur l'appareil (tenté, passé). Pas de récompense,
	// pas de score. À 840 px et plus : le bilan sur deux colonnes.
	import { onMount } from 'svelte';
	import { colorUnitat, tintaPer } from '#lib/parcors/colors.js';
	import Marques from '#lib/gabarits/Marques.svelte';
	import Scena from './Scena.svelte';
	import SonFrasa from './SonFrasa.svelte';
	import { contenuDe, scenaDe } from './escenas.js';
	import { progression, demarrerProgression, noterDefi } from './progression.svelte.js';
	import { defiDe } from './progression.js';
	import { tria } from '#lib/stores/lang.svelte.js';
	import { T } from './textes.js';

	/** unitat : le numéro de l'unité (déjà validé par la page) */
	let { unitat } = $props();

	// un nom de groupe par instance
	const uid = $props.id();
	const u = $derived(contenuDe(unitat));
	const scena = $derived(scenaDe(unitat));
	const color = $derived(colorUnitat(unitat));
	const tinta = $derived(tintaPer(color));
	const marches = $derived(u.defi.marches);

	// 0 : le bilan ; 1 : le défi ; 2 : défi tenté ; 3 : défi laissé de côté
	let etat = $state(0);
	// la marche choisie : celle de la dernière fois, ou celle que propose l'unité
	let niveau = $state(0);
	const marche = $derived(marches[niveau]);

	onMount(() => {
		demarrerProgression();
		const avant = defiDe(progression, unitat);
		const rang = marches.findIndex((m) => m.id === (avant?.niveau ?? u.defi.parDefaut));
		niveau = rang >= 0 ? rang : 0;
	});

	function tenter() {
		noterDefi(unitat, marche.id, 'tente');
		etat = 2;
	}
	function passer() {
		noterDefi(unitat, marche.id, 'passe');
		etat = 3;
	}
</script>

<div class="ap-ecran ap-aplat" style:--ap-color={color} style:--ap-tinta={tinta}>
	<div class="ap-corps b-corps">
		<div class="b-cap">
			<Scena n={unitat} size="3.4rem" label="Dessin de la scène : {scena.fr}" />
			<p>
				<span class="ap-gros b-num">{unitat}</span>
				<b>{scena.fr}</b>, unité finie<br />
				<span class="ap-glosa" lang="oc">{scena.oc}</span>
			</p>
		</div>
		{#if etat === 0}
			<h1 class="b-titol">Tu sais dire maintenant</h1>
			<ul class="sabut">
				{#each u.bilan as id (id)}
					{@const f = u.frases[id]}
					<li>
						<SonFrasa {id} label="Écouter {f.oc}" />
						<span>
							<span class="ap-oc" lang="oc">{f.oc}</span>
							<span class="ap-glosa">({f.fr})</span>
							{#if f.precision}<span class="prec">{f.precision}</span>{/if}
						</span>
					</li>
				{/each}
			</ul>
		{:else if etat === 1}
			<h1 class="ap-sr">Ton défi</h1>
			<div class="carta">
				<p class="ap-petit c-tipe">Ton défi dans la vie, si tu veux</p>
				{#key niveau}<p class="c-defi"><Marques texte={marche.texte} /></p>{/key}
				<SonFrasa id={marche.frasa} gran label="Écouter {marche.oc}" />
			</div>
			<fieldset class="escala">
				<legend>Choisis ton audace</legend>
				<div class="graons">
					{#each marches as m, i (m.id)}
						<label class={{ causit: niveau === i }}>
							<input type="radio" name="audacia-{uid}" value={i} bind:group={niveau} />
							<span class="g-barra" style:--h="{(i + 1) * 0.5}rem" aria-hidden="true"></span>
							<span>{m.nivel}</span>
						</label>
					{/each}
				</div>
				<p class="ap-petit">Proposé pour commencer : {marches.find((m) => m.id === u.defi.parDefaut).nivel.toLowerCase()}. Tu peux changer.</p>
			</fieldset>
			<p class="ap-petit">Rien ne compte : c’est pour toi.</p>
		{:else if etat === 2}
			<h1 class="ap-sr">Défi tenté</h1>
			<div class="carta">
				<p class="c-defi" role="status">C’est noté, à toi de jouer.</p>
				<p>Pas de score ni de récompense : si tu y arrives, tu le sauras. Tu peux revenir au chemin quand tu veux.</p>
			</div>
		{:else}
			<h1 class="ap-sr">Défi laissé de côté</h1>
			<div class="carta">
				<p class="c-defi" role="status">Défi laissé de côté.</p>
				<p>Rien n’est perdu : l’unité garde son défi, il restera là si l’envie vient.</p>
			</div>
		{/if}
	</div>
	<div class="ap-pe">
		{#if etat === 0}
			<button type="button" class="pc pc-2" onclick={() => (etat = 1)}>{tria(T.contunhar)}</button>
		{:else if etat === 1}
			<div class="dos">
				<button type="button" class="pc pc-2" onclick={tenter}>Je le tente</button>
				<button type="button" class="pc pc-2" onclick={passer}>Pas cette fois</button>
			</div>
		{:else}
			<a class="pc pc-2" href="/aprene">Voir le chemin</a>
		{/if}
	</div>
</div>

<style>
	.b-corps {
		gap: 1.1rem;
	}
	.b-cap {
		display: flex;
		align-items: center;
		gap: 0.9rem;
		line-height: 1.35;
	}
	.b-num {
		font-size: 2rem;
	}
	.b-titol {
		margin: 0.4rem 0 0;
		font-size: 1.2rem;
		color: inherit;
	}
	.sabut {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.sabut li {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	.prec {
		display: block;
		font-size: 0.9rem;
		opacity: 0.85;
	}
	.carta {
		display: flex;
		flex-direction: column;
		gap: 0.8rem;
		padding: 1.2rem;
		border-radius: 12px;
		background: var(--pc-carton);
		color: var(--pc-carton-tinta, var(--t-tinta));
		box-shadow: 0 3px 4px var(--pc-ombre);
	}
	.carta .ap-petit {
		color: inherit;
		opacity: 0.85;
	}
	.c-defi {
		font-size: 1.3rem;
		font-weight: 700;
		line-height: 1.35;
		animation: apareis 0.35s ease both;
	}
	.escala {
		margin: 0;
		padding: 0;
		border: 0;
	}
	.escala legend {
		margin-bottom: 0.5rem;
		padding: 0;
		font-weight: 700;
	}
	.graons {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		align-items: start;
		gap: 0.5rem;
		margin-bottom: 0.5rem;
	}
	.graons label {
		position: relative;
		display: grid;
		grid-template-rows: 1.6rem auto;
		gap: 0.35rem;
		min-height: 44px;
		font-size: 0.9rem;
		line-height: 1.2;
		cursor: pointer;
	}
	.graons input {
		position: absolute;
		opacity: 0;
		pointer-events: none;
	}
	.g-barra {
		display: block;
		align-self: end;
		height: var(--h);
		border-radius: 2px;
		box-shadow: inset 0 0 0 1.5px currentColor;
	}
	.causit .g-barra {
		background: currentColor;
	}
	.causit {
		font-weight: 700;
	}
	.graons label:has(input:focus-visible) {
		outline: 3px solid currentColor;
		outline-offset: 3px;
	}
	.dos {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.6rem;
	}
	.dos .pc {
		padding-inline: 0.5rem;
	}
	a.pc {
		text-align: center;
		text-decoration: none;
	}
	@keyframes apareis {
		from {
			opacity: 0;
		}
	}

	/* tablette debout : l aplat reste bord a bord, le texte dans une colonne de
	   32 rem, le titre plus grand */
	@container ecran (min-width: 600px) {
		.b-corps {
			justify-content: safe center;
			gap: 1.5rem;
			padding-inline: max(1.5rem, calc((100% - 32rem) / 2));
		}
		.b-cap {
			gap: 1.2rem;
		}
		.b-cap > :global(svg) {
			width: 4.6rem;
			height: 4.6rem;
		}
		.b-num {
			font-size: 3rem;
		}
		.b-titol {
			margin-top: 1rem;
			font-size: 2.2rem;
			line-height: 1.15;
		}
		.carta {
			padding: 1.6rem;
		}
		.c-defi {
			font-size: 1.6rem;
		}
		.graons label {
			font-size: 1rem;
		}
	}
	/* ordinateur : le bilan sur deux colonnes, la carte du defi plus grande ;
	   toujours le bilan d abord, puis le defi, jamais les deux ensemble */
	@container ecran (min-width: 840px) {
		.b-corps {
			padding-inline: max(2rem, calc((100% - 46rem) / 2));
		}
		.sabut {
			display: grid;
			grid-template-columns: 1fr 1fr;
			gap: 1rem 2.5rem;
		}
		.b-titol {
			font-size: 2.8rem;
		}
		.sabut li {
			font-size: 1.25rem;
		}
		.carta {
			gap: 1.1rem;
			padding: 2.2rem;
		}
		.c-defi {
			font-size: 2.1rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.c-defi {
			animation: none;
		}
	}
</style>
