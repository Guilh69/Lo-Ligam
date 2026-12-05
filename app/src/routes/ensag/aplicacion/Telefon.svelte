<script>
	// Une version d'écran : son code (1A, 1B…), les étapes qu'on peut montrer
	// (réglette neutre, hors de l'écran à juger), le téléphone, et la ligne qui
	// dit ce qui distingue cette version.
	// format : 'telefon' (375 px, par défaut), 'tauleta' (820 × 1180, debout) ou
	// 'ordenador' (1440 × 900). Tablette et ordinateur gardent leur vraie taille en
	// pixels, puis le cadre entier est réduit pour tenir dans la page : c est la
	// largeur du cadre, jamais celle de la fenêtre, qui fait choisir la mise en page.
	import { ajustar } from './mesura.js';
	let { code, titol, linha, etats = [], etat = $bindable(0), retenu = false, format = 'telefon', children } = $props();
	// un identifiant par instance : la page montre trois fois le même écran
	const uid = $props.id();
	const TAILLES = { tauleta: [820, 1180], ordenador: [1440, 900] };
	const ETIQUETAS = { tauleta: 'Sur tablette', ordenador: 'Sur ordinateur' };
	const taille = $derived(TAILLES[format]);
	// espaces insécables du français : « ; : ? ! » ne partent pas seuls à la ligne
	const fines = (s) => s.replace(/ ([;:?!»])/g, ' $1').replace(/« /g, '« ');
</script>

<figure class={['version', format !== 'telefon' && format]} aria-labelledby="v-{uid}">
	<p class="code" id="v-{uid}"><b>{code}</b> {titol}{#if retenu} <span class="retenu">Retenue</span>{/if}{#if taille} <span class="format">{ETIQUETAS[format]}</span>{/if}</p>
	{#if etats.length > 1}
		<div class="etats" role="group" aria-label="Étapes de la version {code}{taille ? ' ' + ETIQUETAS[format].toLowerCase() : ''}">
			{#each etats as e, i (e)}
				<button type="button" aria-pressed={etat === i} onclick={() => (etat = i)}>{e}</button>
			{/each}
		</div>
	{/if}
	{#if taille}
		<div class="envol" style:aspect-ratio="{taille[0]} / {taille[1]}" use:ajustar={taille[0]}>
			<div class="cadre" style:width="{taille[0]}px" style:height="{taille[1]}px">{@render children()}</div>
		</div>
	{:else}
		<div class="telefon">{@render children()}</div>
	{/if}
	<figcaption>{fines(linha)}</figcaption>
</figure>

<style>
	.version {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		width: min(100%, 375px);
		margin: 0;
	}
	.code {
		margin: 0;
		font-size: 1.1rem;
		font-weight: 700;
	}
	.code b {
		margin-right: 0.35rem;
		font-family: var(--font-heading);
		font-weight: 400;
		font-size: 2rem;
		color: var(--t-aur-gros);
	}
	/* la version choisie par Romain (05-12) */
	.retenu {
		display: inline-block;
		margin-left: 0.4rem;
		padding: 0.15rem 0.5rem;
		border-radius: 4px;
		background: var(--t-tinta);
		color: var(--t-fons);
		font: 700 0.75rem/1.3 var(--font-body);
		vertical-align: 0.2em;
	}
	/* la reglette des etapes : outil d essai, neutre, en noir sur blanc du theme */
	.etats {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem;
	}
	.etats button {
		min-height: 32px;
		padding: 0.3rem 0.65rem;
		border: 1px solid var(--t-linha);
		border-radius: 4px;
		background: transparent;
		color: var(--t-tinta);
		font: 0.8rem/1.2 system-ui, sans-serif;
		cursor: pointer;
	}
	.etats button[aria-pressed='true'] {
		border-color: var(--t-tinta);
		background: var(--t-tinta);
		color: var(--t-fons);
	}
	.etats button:focus-visible {
		outline: 2px solid var(--t-tinta);
		outline-offset: 2px;
	}
	.telefon {
		container: ecran / inline-size;
		height: min(46rem, calc(100svh - 7.5rem));
		min-height: 34rem;
		overflow: hidden;
		border: 1px solid var(--t-linha);
		border-radius: 22px;
	}

	/* tablette et ordinateur : l enveloppe garde la proportion et la largeur
	   disponible ; le cadre a sa vraie taille, reduit par --k (action ajustar) */
	.format {
		margin-left: 0.4rem;
		font: 0.9rem/1.3 var(--font-body);
		color: var(--t-tinta-2);
	}
	.envol {
		position: relative;
		width: 100%;
		overflow: hidden;
		border-radius: 18px;
	}
	.envol::after {
		content: '';
		position: absolute;
		inset: 0;
		border: 1px solid var(--t-linha);
		border-radius: inherit;
		pointer-events: none;
	}
	.cadre {
		container: ecran / inline-size;
		overflow: hidden;
		transform: scale(var(--k, 0.4));
		transform-origin: 0 0;
	}
	/* tablette : a cote de sa legende quand la place le permet, sinon dessous */
	.tauleta {
		flex-direction: row;
		flex-wrap: wrap;
		align-items: flex-start;
		column-gap: 2rem;
		width: 100%;
	}
	.tauleta > .code,
	.tauleta > .etats {
		flex-basis: 100%;
	}
	.tauleta > .envol {
		flex: 0 1 36rem;
		width: auto;
	}
	.tauleta > figcaption {
		flex: 1 1 13rem;
		max-width: 22rem;
	}
	/* ordinateur : plus large que la colonne de la page, jusqu a 75 rem */
	.ordenador {
		--l: min(75rem, calc(100vw - 2 * var(--marge) - 1rem));
		position: relative;
		left: calc((100% - var(--l)) / 2);
		width: var(--l);
	}
	.ordenador > .envol {
		border-radius: 10px;
	}
	figcaption {
		color: var(--t-tinta-2);
		font-size: 0.95rem;
		line-height: 1.45;
	}
</style>
