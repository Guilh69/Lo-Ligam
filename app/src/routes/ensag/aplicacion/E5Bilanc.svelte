<script>
	// Écran 5, le bilan et le défi de fin d'unité. Le défi est optionnel et
	// adaptatif : placer dans la vie un mot ou une expression de l'unité. On peut
	// le passer sans rien perdre ; pas de récompense, pas de score.
	// A : le bilan d'abord (ce que tu sais dire), le défi proposé en dessous.
	// B : l'écran entier à la couleur de l'unité ; le bilan d'abord (Romain, 05-12),
	//     puis le défi en grand et l'échelle d'audace à régler soi-même.
	import { colorUnitat, tintaPer } from '#lib/parcors/colors.js';
	import Scena from './Scena.svelte';
	import SonFals from './SonFals.svelte';
	import { UNITATS } from './donadas.js';

	let { version = 'A', etat = $bindable(0) } = $props();
	// un nom de groupe par instance : la page montre plusieurs fois cet ecran
	const uid = $props.id();

	// la fin de l'unité 1 (le premier lot), avec ses phrases vérifiées
	const u = UNITATS[0];
	const color = $derived(colorUnitat(u.n));
	const tinta = $derived(tintaPer(color));

	const SABUT = [
		{ oc: 'Adieu !', fr: 'Salut' },
		{ oc: 'Adieu-siatz', fr: 'Bonjour, au revoir, en vouvoyant' },
		{ oc: 'Mercé', fr: 'Merci' },
		{ oc: 'Amb plaser', fr: 'Avec plaisir' }
	];
	// deux marches seulement (Romain, 04-12) : placer un petit mot ou une expression
	const DEFIS = [
		{ nivèl: 'Un petit mot', oc: 'Mercé', texte: ['Dis ', 'Mercé', ' à quelqu’un aujourd’hui, en payant ou quand on te rend service.'] },
		{ nivèl: 'Une expression', oc: 'Amb plaser', texte: ['Quand on te dit merci, réponds ', 'Amb plaser', '.'] }
	];
	// proposé d'après la façon dont l'unité s'est passée (simulé ici)
	const PROPAUSAT = 1;
	let nivèl = $state(PROPAUSAT);
	const defi = $derived(DEFIS[nivèl]);
</script>

{#snippet textDefi(bocins)}{#each bocins as b, i (i)}{#if i % 2}<b lang="oc">{b}</b>{:else}{b}{/if}{/each}{/snippet}

{#if version === 'A'}
	<div class="ap-ecran" style:--ap-color={color}>
		<div class="ap-corps">
			<div class="a-cap">
				<span class="a-scena"><Scena n={u.n} size="4.5rem" label="Dessin de la scène : {u.fr}" /></span>
				<p><span class="ap-gros a-num">{u.n}</span></p>
				<p class="ap-titol">{u.fr} <span class="ap-glosa" lang="oc">{u.oc}</span></p>
			</div>
			<h2 class="ap-petit">Tu sais dire maintenant</h2>
			<ul class="sabut">
				{#each SABUT as s (s.oc)}
					<li><SonFals label="Écouter {s.oc}" /><span><span class="ap-oc" lang="oc">{s.oc}</span> <span class="ap-glosa">({s.fr})</span></span></li>
				{/each}
			</ul>
			<hr class="ap-filet" />
			{#if etat === 0}
				<h2 class="ap-titol">Un défi, si tu veux</h2>
				<p class="defi">{@render textDefi(DEFIS[PROPAUSAT].texte)}</p>
				<p class="ap-petit">Proposé d’après ta façon de faire l’unité. Rien ne compte : c’est pour toi.</p>
				<div class="dos">
					<button type="button" class="pc pc-2">Je le tente</button>
					<button type="button" class="pc pc-2" onclick={() => (etat = 1)}>Pas cette fois</button>
				</div>
			{:else}
				<p class="passat" role="status">Défi laissé de côté. Rien n’est perdu : l’unité 2 est ouverte, et ce défi restera là si l’envie vient.</p>
			{/if}
		</div>
		<div class="ap-pe"><button type="button" class="pc">Unité suivante</button></div>
	</div>
{:else}
	<div class="ap-ecran ap-aplat" style:--ap-color={color} style:--ap-tinta={tinta}>
		<div class="ap-corps b-corps">
			<div class="b-cap">
				<Scena n={u.n} size="3.4rem" label="Dessin de la scène : {u.fr}" />
				<p><span class="ap-gros b-num">{u.n}</span> <b>{u.fr}</b>, unité finie<br /><span class="ap-glosa" lang="oc">{u.oc}</span></p>
			</div>
			<!-- retenu par Romain (05-12) : l'ambiance de B, mais le bilan d'abord, puis le défi -->
			{#if etat === 0}
				<h2 class="b-titol">Tu sais dire maintenant</h2>
				<ul class="sabut">
					{#each SABUT as s (s.oc)}
						<li><SonFals label="Écouter {s.oc}" /><span><span class="ap-oc" lang="oc">{s.oc}</span> <span class="ap-glosa">({s.fr})</span></span></li>
					{/each}
				</ul>
			{:else if etat === 1}
				<div class="carta">
					<p class="ap-petit c-tipe">Ton défi dans la vie, si tu veux</p>
					{#key nivèl}<p class="c-defi">{@render textDefi(defi.texte)}</p>{/key}
					<SonFals gran label="Écouter {defi.oc}" />
				</div>
				<fieldset class="escala">
					<legend>Choisis ton audace</legend>
					<div class="graons">
						{#each DEFIS as d, i (d.nivèl)}
							<label class={{ causit: nivèl === i }}>
								<input type="radio" name="audacia-{uid}" value={i} bind:group={nivèl} />
								<span class="g-barra" style:--h="{(i + 1) * 0.5}rem" aria-hidden="true"></span>
								<span>{d.nivèl}</span>
							</label>
						{/each}
					</div>
					<p class="ap-petit">Choisie d’après l’unité : {DEFIS[PROPAUSAT].nivèl.toLowerCase()}. Tu peux changer.</p>
				</fieldset>
			{:else}
				<div class="carta">
					<p class="c-defi" role="status">Défi laissé de côté.</p>
					<p>Rien n’est perdu : l’unité 2 est ouverte, et ce défi restera là si l’envie vient.</p>
				</div>
			{/if}
		</div>
		<div class="ap-pe">
			{#if etat === 0}
				<button type="button" class="pc pc-2" onclick={() => (etat = 1)}>Continuer</button>
			{:else}
				<button type="button" class="pc pc-2">Unité suivante</button>
				{#if etat === 1}<button type="button" class="ap-lien" onclick={() => (etat = 2)}>Passer le défi</button>{/if}
			{/if}
		</div>
	</div>
{/if}

<style>
	/* A */
	.a-cap {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
	}
	.a-scena {
		color: var(--ap-color);
	}
	.a-num {
		font-size: 3rem;
		color: var(--t-aur-gros);
	}
	.ap-titol .ap-glosa {
		display: block;
		font-size: 1rem;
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
	.defi {
		font-size: 1.15rem;
		line-height: 1.5;
	}
	.dos {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.6rem;
	}
	.dos .pc {
		padding-inline: 0.5rem;
	}
	.passat {
		line-height: 1.5;
	}

	/* B */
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
		grid-template-columns: repeat(3, 1fr);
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
