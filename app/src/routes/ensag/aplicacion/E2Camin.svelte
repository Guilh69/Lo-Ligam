<script>
	// Écran 2, le chemin et la reprise : les douze scènes de l'A1, chacune
	// annoncée par son dessin ; faites, en cours, à ouvrir ; « Tu en étais là ».
	// A : un chemin qu'on fait défiler, la reprise en tête.
	// B : la reprise en grand, les douze scènes en grille ; on touche une case pour la lire.
	import Icona from '#lib/components/Icona.svelte';
	import { colorUnitat, tintaPer } from '#lib/parcors/colors.js';
	import Scena from './Scena.svelte';
	import { UNITATS, EN_CORS, estat } from './donadas.js';

	let { version = 'A' } = $props();

	const ara = UNITATS[EN_CORS - 1];
	const color = $derived(colorUnitat(EN_CORS));
	const tinta = $derived(tintaPer(color));
	const LIBELLES = { fach: 'faite', ara: 'en cours', clavat: 'à ouvrir' };

	// A : le chemin en zigzag doux, un pas de 8 rem par unité
	const XS = [50, 72, 50, 28];
	const x = (i) => XS[i % XS.length];
	const PAS = 8;
	const ponchs = (de, a) =>
		UNITATS.slice(de, a)
			.map((_, k) => `${x(de + k)},${(de + k) * PAS + 2.6}`)
			.join(' ');

	// B : la case touchée
	let causida = $state(null);
	const unitatCausida = $derived(causida ? UNITATS[causida - 1] : null);
</script>

{#snippet reprisa(gran)}
	<div class={['reprisa', gran && 'gran', gran && 'ap-aplat']} style:--ap-color={color} style:--ap-tinta={tinta}>
		{#if gran}<Scena n={ara.n} size="5.5rem" label="Dessin de la scène : {ara.fr}" />{/if}
		<p class="ap-petit r-petit">Tu en étais là</p>
		<p class="r-titol"><span class="ap-gros r-num">{ara.n}</span> {ara.fr} <span class="ap-glosa" lang="oc">{ara.oc}</span></p>
		<div class="r-barra">
			<div class="ap-barra" style:--ap-avança={3 / 8}><span></span></div>
			<span class="ap-petit">phrase 3 sur 8</span>
		</div>
		<button type="button" class={['pc r-bouton', gran && 'pc-2']}>Reprendre</button>
	</div>
{/snippet}

{#if version === 'A'}
	<div class="ap-ecran">
		<div class="ap-corps">
			{@render reprisa(false)}
			<h2 class="ap-petit titol-camin">Le chemin de l’A1, douze scènes</h2>
			<div class="camin" style:height="{UNITATS.length * PAS}rem">
				<svg class="linha" viewBox="0 0 100 {UNITATS.length * PAS}" preserveAspectRatio="none" aria-hidden="true">
					<polyline class="fach" points={ponchs(0, EN_CORS)} />
					<polyline class="seguida" points={ponchs(EN_CORS - 1, UNITATS.length)} />
				</svg>
				<ol>
					{#each UNITATS as u, i (u.n)}
						{@const e = estat(u.n)}
						{@const c = colorUnitat(u.n)}
						<li class={['etapa', e]} style:left="{x(i)}%" style:top="{i * PAS}rem" style:--ap-color={c} style:--ap-tinta={tintaPer(c)}>
							<span class="caisson">
								<Scena n={u.n} size="2.6rem" />
								{#if e === 'clavat'}<span class="cadenat"><Icona nom="cadenat" size="0.95rem" /></span>{/if}
							</span>
							<span class="e-nom">{u.n}. {u.fr}<span class="ap-sr"> ({LIBELLES[e]})</span></span>
						</li>
					{/each}
				</ol>
			</div>
		</div>
	</div>
{:else}
	<div class="ap-ecran">
		<div class="ap-corps b-corps">
			{@render reprisa(true)}
			<h2 class="ap-petit">Les douze scènes de l’A1</h2>
			<ol class="graela">
				{#each UNITATS as u (u.n)}
					{@const e = estat(u.n)}
					{@const c = colorUnitat(u.n)}
					<li>
						<button
							type="button"
							class={['casa', e]}
							style:--ap-color={c}
							style:--ap-tinta={tintaPer(c)}
							aria-pressed={causida === u.n}
							onclick={() => (causida = causida === u.n ? null : u.n)}
						>
							<span class="ap-gros c-num">{u.n}</span>
							<Scena n={u.n} size="1.9rem" />
							<span class="ap-sr">{u.fr}, {LIBELLES[e]}</span>
						</button>
					</li>
				{/each}
			</ol>
			<p class="detalh" aria-live="polite">
				{#if unitatCausida}
					<b>{unitatCausida.n}. {unitatCausida.fr}</b>
					{#if unitatCausida.oc}<span class="ap-glosa" lang="oc"> {unitatCausida.oc}</span>{/if}
					<br /><span class="ap-petit">
						{estat(unitatCausida.n) === 'fach'
							? 'Faite. Tu peux la refaire quand tu veux.'
							: estat(unitatCausida.n) === 'ara'
								? 'En cours : phrase 3 sur 8.'
								: `S’ouvre une fois l’unité ${unitatCausida.n - 1} finie.`}
					</span>
				{:else}
					<span class="ap-petit">Touche une case pour lire sa scène. Pleines : faites. Cerclée : en cours. Vides : à ouvrir.</span>
				{/if}
			</p>
		</div>
	</div>
{/if}

<style>
	.reprisa {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
		padding-bottom: 1rem;
		border-bottom: 1px solid var(--t-linha);
	}
	.reprisa .pc {
		margin-top: 0.4rem;
	}
	.r-titol {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 0.5rem;
		font-size: 1.2rem;
		font-weight: 700;
	}
	.r-num {
		font-size: 2rem;
	}
	.r-titol .ap-glosa {
		flex-basis: 100%;
		font-size: 1rem;
	}
	.r-barra {
		display: flex;
		align-items: center;
		gap: 0.7rem;
	}
	.r-barra .ap-petit {
		flex: none;
	}
	/* B : la reprise en aplat, sur toute la largeur */
	.gran {
		margin: -1.25rem -1.25rem 0;
		padding: 1.25rem;
		border-bottom: 0;
	}
	.gran .pc {
		width: 100%;
	}

	/* A : le chemin */
	.titol-camin {
		margin-top: 0.5rem;
	}
	.camin {
		position: relative;
		flex: none;
	}
	.linha {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.linha polyline {
		fill: none;
		stroke-width: 1.5;
		vector-effect: non-scaling-stroke;
	}
	.linha .fach {
		stroke: var(--t-tinta-2);
	}
	.linha .seguida {
		stroke: var(--t-linha);
		stroke-dasharray: 3 5;
	}
	.etapa {
		position: absolute;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.35rem;
		width: 8.5rem;
		transform: translateX(-50%);
		text-align: center;
	}
	.caisson {
		position: relative;
		display: grid;
		place-items: center;
		width: 4.2rem;
		height: 4.2rem;
		margin-top: 0.5rem;
		border-radius: 6px;
		background: var(--t-fons);
		box-shadow: inset 0 0 0 1px var(--t-linha);
		color: var(--t-tinta-2);
	}
	.fach .caisson,
	.ara .caisson {
		background: var(--ap-color);
		box-shadow: none;
		color: var(--ap-tinta);
	}
	.ara .caisson {
		outline: 2px solid var(--ap-color);
		outline-offset: 4px;
	}
	.cadenat {
		position: absolute;
		right: -0.4rem;
		bottom: -0.4rem;
		display: grid;
		place-items: center;
		width: 1.6rem;
		height: 1.6rem;
		border-radius: 4px;
		background: var(--t-fons);
		box-shadow: inset 0 0 0 1px var(--t-linha);
	}
	.e-nom {
		padding: 0.1rem 0.35rem;
		background: var(--t-fons);
		font-size: 0.88rem;
		line-height: 1.25;
	}
	.ara .e-nom {
		font-weight: 700;
	}
	.clavat .e-nom {
		color: var(--t-tinta-2);
	}

	/* B : la grille */
	.b-corps {
		gap: 0.9rem;
	}
	.graela {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0.5rem;
	}
	.casa {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.2rem;
		width: 100%;
		aspect-ratio: 1;
		padding: 0.3rem;
		border: 0;
		border-radius: 6px;
		background: transparent;
		box-shadow: inset 0 0 0 1px var(--t-linha);
		color: var(--t-tinta-2);
		font: inherit;
		cursor: pointer;
	}
	.casa.fach,
	.casa.ara {
		background: var(--ap-color);
		box-shadow: none;
		color: var(--ap-tinta);
	}
	.casa.ara {
		outline: 2px solid var(--ap-color);
		outline-offset: 3px;
	}
	.casa[aria-pressed='true'] {
		transform: translateY(-2px);
		box-shadow: 0 3px 4px var(--pc-ombre);
	}
	.casa.clavat[aria-pressed='true'] {
		box-shadow:
			inset 0 0 0 1.5px var(--t-tinta),
			0 3px 4px var(--pc-ombre);
	}
	.casa:focus-visible {
		outline: 3px solid var(--t-aur);
		outline-offset: 2px;
	}
	.c-num {
		font-size: 1.05rem;
	}
	.detalh {
		min-height: 3.2rem;
		line-height: 1.4;
	}

	/* tablette debout : la reprise reste en grand, en tete (le choix 2B), et les
	   douze cases gardent leur grille de quatre, en plus grand */
	@container ecran (min-width: 600px) {
		.b-corps {
			--pad: 2.5rem;
			gap: 1.4rem;
			padding: 2rem var(--pad);
		}
		.gran {
			gap: 0.6rem;
			margin: -2rem calc(-1 * var(--pad)) 0;
			padding: 2.25rem var(--pad) 2rem;
		}
		.gran > :global(svg) {
			width: 7rem;
			height: 7rem;
		}
		.gran .r-titol {
			font-size: 1.6rem;
		}
		.gran .r-num {
			font-size: 2.6rem;
		}
		.gran .r-bouton {
			align-self: flex-start;
			width: auto;
			min-width: 16rem;
		}
		.graela {
			gap: 0.9rem;
		}
		.casa {
			aspect-ratio: 4 / 3;
		}
		.casa :global(svg) {
			width: 2.8rem;
			height: 2.8rem;
		}
		.c-num {
			font-size: 1.6rem;
		}
		.detalh {
			font-size: 1.1rem;
		}
	}
	/* ordinateur : panneau d appui. La reprise tient la colonne de gauche sur
	   toute la hauteur ; a droite, la grande grille 4 x 3 et sa legende */
	@container ecran (min-width: 840px) {
		.b-corps {
			--pad: 3rem;
			display: grid;
			grid-template-columns: minmax(18rem, 22rem) minmax(0, 1fr);
			grid-template-rows: auto auto 1fr;
			gap: 0;
			padding: 0;
		}
		.gran {
			display: flex;
			flex-direction: column;
			align-items: flex-start;
			grid-column: 1;
			grid-row: 1 / span 3;
			gap: 0.8rem;
			margin: 0;
			padding: 2.5rem 2rem;
		}
		.gran > :global(svg) {
			width: 7rem;
			height: 7rem;
			margin-bottom: 1rem;
		}
		.gran .r-titol {
			font-size: 1.6rem;
		}
		.gran .r-barra {
			align-self: stretch;
		}
		.gran .r-bouton {
			width: 100%;
			margin-top: auto;
		}
		.b-corps > h2,
		.graela,
		.detalh {
			grid-column: 2;
			margin-inline: var(--pad);
		}
		.b-corps > h2 {
			margin-top: 2.5rem;
			margin-bottom: 1rem;
		}
		.graela {
			grid-template-columns: repeat(4, 1fr);
			gap: 1rem;
		}
		.casa {
			aspect-ratio: 4 / 3;
		}
		.casa :global(svg) {
			width: 3.2rem;
			height: 3.2rem;
		}
		.c-num {
			font-size: 1.9rem;
		}
		.detalh {
			align-self: start;
			margin-top: 1.5rem;
			margin-bottom: 2rem;
		}
	}
</style>
