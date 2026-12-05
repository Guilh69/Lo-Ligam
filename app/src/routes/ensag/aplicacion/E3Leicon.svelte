<script>
	// Écran 3, une leçon : pour chaque phrase, écouter (sans texte), répéter à
	// voix haute, la voir écrite, puis un jeu ; une seule action par écran, une
	// barre fine en haut. Entre deux phrases, une carte courte (la mécanique de
	// blas. : une explication courte, un exercice à la fois).
	// A : écran plein sur le fond du site ; la carte prend tout l'écran.
	// B : tête en aplat de la couleur de l'unité (la tête « Teula » des gabarits) ;
	//     la carte monte du bas, par-dessus l'exercice, et s'écarte.
	import Icona from '#lib/components/Icona.svelte';
	import { colorUnitat, tintaPer } from '#lib/parcors/colors.js';
	import SonFals from './SonFals.svelte';
	import { LIBRES } from './donadas.js';

	let { version = 'A', etat = $bindable(0) } = $props();
	let racina = $state(null);

	const UNITAT = 2;
	const color = $derived(colorUnitat(UNITAT));
	const tinta = $derived(tintaPer(color));

	const TEMPS = ['écouter', 'répéter', 'lire', 'jouer'];
	const CAUSIDAS = [
		{ fr: 'Qui es-tu ?', bon: true, explic: 'Òsca ! C’est bien le sens de', oc: 'Qui siès ?' },
		{ fr: 'D’où es-tu ?', bon: false, explic: 'Pas tout à fait : « D’où es-tu ? » se dit', oc: 'D’ont siès ?' },
		{ fr: 'Que fais-tu ?', bon: false, explic: 'Pas tout à fait : « Que fais-tu ? » se dit', oc: 'Qué fas ?' }
	];
	let respondut = $state(null);

	const CARTAS = [
		{
			tipe: 'Un dicton',
			oc: 'Tot camin mena a la vila.',
			fr: ['Mot à mot : tout chemin mène à la ville. En français, on dit : tous les chemins mènent à Rome.'],
			font: `${LIBRES.insolit}, page 91`
		},
		{
			tipe: 'Une règle de lecture',
			oc: 'La familha',
			fr: ['Les lettres lh se disent comme « ill » dans « famille ». Écoute, puis lis : ', 'la familha', '.'],
			font: null
		},
		{
			tipe: 'Ailleurs, on dit',
			oc: 'Qui siás ?',
			fr: ['', 'Qui siès ?', ' est la forme de Montpellier. Dans d’autres coins du Languedoc, tu entendras ', 'Qui siás ?', ' Les deux sont justes.'],
			font: `${LIBRES.insolit}, page 55`
		}
	];
	// fr : morceaux alternés, français puis occitan (rendu avec lang="oc")
	// les étapes : 0 à 3 les quatre temps de la phrase, 4 à 6 les trois sortes de carte
	const carta = $derived(etat >= 4 ? CARTAS[etat - 4] : null);
	/** B : à l'ouverture de la carte, le focus y entre (sans faire défiler la page). */
	function focalizar(el) {
		el.focus({ preventScroll: true });
	}
	const temps = $derived(Math.min(etat, 3));
	// la phrase 2 sur 6 de la leçon : quatre temps par phrase
	const avança = $derived((4 + temps + 1 + (carta ? 0.5 : 0)) / 24);
</script>

{#snippet accion()}
	{#if temps === 0}
		<div class="centre">
			<SonFals gros label="Écouter la phrase" />
			<p class="ap-petit indic">Pas de texte pour l’instant : écoute d’abord, autant de fois que tu veux.</p>
		</div>
	{:else if temps === 1}
		<div class="centre">
			<SonFals gros nom="micro" label="Répéter à voix haute" />
			<p class="ap-petit indic">Dis la phrase comme tu l’as entendue. Personne d’autre ne l’entend.</p>
			<SonFals gran label="Réécouter" />
		</div>
	{:else if temps === 2}
		<div class="centre">
			<p class="frasa" lang="oc">Qui siès ?</p>
			<p class="ap-glosa">(Qui es-tu ?)</p>
			<SonFals label="Réécouter" />
		</div>
	{:else}
		<div class="jòc">
			<p class="ap-titol">Que veut dire <span lang="oc">Qui siès ?</span></p>
			<ul class="causidas">
				{#each CAUSIDAS as c, i (c.fr)}
					<li>
						<button
							type="button"
							class={['pc', 'pc-rep', respondut === i && (c.bon ? 'est-bon' : 'est-faux')]}
							aria-pressed={respondut === i}
							onclick={() => (respondut = i)}>{c.fr}</button
						>
					</li>
				{/each}
			</ul>
			<p class="retorn" role="status">{#if respondut !== null}{CAUSIDAS[respondut].explic} <b lang="oc">{CAUSIDAS[respondut].oc}</b>{/if}</p>
		</div>
	{/if}
{/snippet}

<!-- Échap ne ferme que la carte de cet écran (la page le montre trois fois) -->
<svelte:window onkeydown={(e) => version === 'B' && carta && e.key === 'Escape' && racina?.contains(document.activeElement) && (etat = 0)} />

{#snippet bocins(t)}{#each t as b, i (i)}{#if i % 2}<span lang="oc">{b}</span>{:else}{b}{/if}{/each}{/snippet}

{#snippet contengut(c)}
	<p class="c-tipe">{c.tipe}</p>
	<p class="c-oc" lang="oc">{c.oc}</p>
	<p class="c-fr">{@render bocins(c.fr)}</p>
	<SonFals gran label="Écouter" />
	{#if c.font}<p class="ap-petit c-font">Source : {c.font}</p>{/if}
{/snippet}

{#if version === 'A'}
	<div class="ap-ecran" style:--ap-color={color}>
		<div class="ap-naut">
			<button type="button" class="ap-nu" aria-label="Quitter la leçon"><Icona nom="fermer" size="1.4rem" /></button>
			<div class="ap-barra" role="progressbar" aria-label="Avancement de la leçon" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(avança * 100)} style:--ap-avança={avança}>
				<span></span>
			</div>
		</div>
		{#if carta}
			<div class="ap-corps a-carta">
				<p class="ap-petit">Entre deux phrases</p>
				{@render contengut(carta)}
			</div>
			<div class="ap-pe"><button type="button" class="pc" onclick={() => (etat = 0)}>Phrase suivante</button></div>
		{:else}
			<p class="a-temps ap-petit">Phrase 2 · {TEMPS[temps]}</p>
			<div class="ap-corps">{@render accion()}</div>
			<div class="ap-pe">
				<button type="button" class="pc" onclick={() => (etat = etat + 1)}>Continuer</button>
				<button type="button" class="ap-lien">Laisser de côté</button>
			</div>
		{/if}
	</div>
{:else}
	<div class="ap-ecran" bind:this={racina}>
		<div class="ap-aplat b-cap" style:--ap-color={color} style:--ap-tinta={tinta}>
			<div class="ap-naut">
				<button type="button" class="ap-nu" aria-label="Quitter la leçon"><Icona nom="fermer" size="1.4rem" /></button>
				<div class="ap-barra" role="progressbar" aria-label="Avancement de la leçon" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(avança * 100)} style:--ap-avança={avança}>
					<span></span>
				</div>
			</div>
			<p class="b-consigna">
				<span class="ap-gros b-num">2.1</span>
				<span>Phrase 2 sur 6<br /><span class="b-temps">{TEMPS[temps]}</span></span>
			</p>
		</div>
		<div class="ap-corps" inert={!!carta}>{@render accion()}</div>
		<div class="ap-pe" inert={!!carta}>
			<button type="button" class="pc" onclick={() => (etat = etat + 1)}>Continuer</button>
			<button type="button" class="ap-lien">Laisser de côté</button>
		</div>
		{#if carta}
			<div class="vel" aria-hidden="true"></div>
			{#key etat}
				<div class="fuelha" role="dialog" aria-modal="true" aria-label={carta.tipe} tabindex="-1" use:focalizar>
					<span class="poncha" aria-hidden="true"></span>
					{@render contengut(carta)}
					<button type="button" class="pc f-boton" onclick={() => (etat = 0)}>Phrase suivante</button>
				</div>
			{/key}
		{/if}
	</div>
{/if}

<style>
	.centre {
		display: flex;
		flex: 1;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 1rem;
		text-align: center;
	}
	.centre > :global(.pc) {
		align-self: center;
	}
	.indic {
		max-width: 22ch;
	}
	.frasa {
		font-size: 2.3rem;
		font-weight: 700;
		line-height: 1.1;
	}
	.jòc {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.causidas {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
	}
	.causidas .pc {
		width: 100%;
	}
	.retorn {
		min-height: 3rem;
		line-height: 1.45;
	}

	/* A */
	.a-temps {
		padding: 0.5rem 1.25rem 0;
	}
	.a-carta {
		justify-content: center;
		gap: 1.1rem;
	}
	.c-tipe {
		font-family: var(--font-heading);
		font-size: 2.2rem;
		line-height: 1.05;
		color: var(--t-aur-gros);
	}
	.c-oc {
		font-size: 1.6rem;
		font-weight: 700;
		line-height: 1.25;
	}
	.c-fr {
		font-size: 1.05rem;
		line-height: 1.55;
	}
	.c-font {
		padding-top: 0.6rem;
		border-top: 1px solid var(--t-linha);
	}

	/* B : la tete Teula */
	.b-cap {
		padding-bottom: 1.1rem;
	}
	.b-consigna {
		display: flex;
		align-items: center;
		gap: 0.8rem;
		padding: 0.9rem 1.25rem 0;
		line-height: 1.3;
	}
	.b-num {
		font-size: 2.3rem;
	}
	.b-temps {
		font-weight: 700;
		font-size: 1.1rem;
	}
	.vel {
		position: absolute;
		inset: 0;
		background: var(--t-vel);
		animation: apareis 0.3s ease both;
	}
	/* la feuille qui monte du bas : position et opacite seulement */
	.fuelha {
		position: absolute;
		right: 0;
		bottom: 0;
		left: 0;
		display: flex;
		flex-direction: column;
		gap: 0.8rem;
		max-height: 80%;
		padding: 0.8rem 1.25rem 1.25rem;
		overflow-y: auto;
		border-radius: 14px 14px 0 0;
		background: var(--t-fons);
		box-shadow: 0 -3px 6px var(--pc-ombre);
		animation: monta 0.45s cubic-bezier(0.2, 0.8, 0.2, 1) both;
	}
	.poncha {
		align-self: center;
		width: 2.5rem;
		height: 3px;
		border-radius: 2px;
		background: var(--t-linha);
	}
	.fuelha .c-tipe {
		font-size: 1.8rem;
	}
	.f-boton {
		width: 100%;
		min-height: 3.25rem;
		margin-top: 0.3rem;
	}
	@keyframes monta {
		from {
			transform: translateY(100%);
		}
	}
	@keyframes apareis {
		from {
			opacity: 0;
		}
	}
	@keyframes glissa {
		from {
			transform: translateX(100%);
		}
	}

	/* tablette debout : la tete en couleur reste bord a bord, l exercice et la
	   carte tiennent dans la colonne de 36 rem */
	@container ecran (min-width: 600px) {
		.b-cap {
			padding-bottom: 1.6rem;
		}
		.b-consigna {
			padding: 1.2rem max(1.5rem, calc((100% - 36rem) / 2)) 0;
		}
		.b-num {
			font-size: 3rem;
		}
		.b-temps {
			font-size: 1.25rem;
		}
		.frasa {
			font-size: 3rem;
		}
		.fuelha {
			right: max(0px, calc((100% - 36rem) / 2));
			left: max(0px, calc((100% - 36rem) / 2));
			padding: 1rem 2rem 2rem;
		}
	}
	/* ordinateur : la carte devient une feuille laterale de 24 rem, qui glisse
	   depuis la droite, avec le meme voile, le meme focus, la meme touche Echap */
	@container ecran (min-width: 840px) {
		.fuelha {
			top: 0;
			right: 0;
			bottom: 0;
			left: auto;
			width: 24rem;
			max-height: none;
			padding: 2.5rem 1.75rem 2rem;
			border-radius: 0;
			box-shadow: -3px 0 6px var(--pc-ombre);
			animation-name: glissa;
		}
		.poncha {
			display: none;
		}
		.fuelha .c-tipe {
			font-size: 2.2rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.fuelha,
		.vel {
			animation: none;
		}
	}
</style>
