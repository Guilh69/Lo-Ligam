<script>
	// Écran 4, la révision du jour : les phrases déjà vues reviennent, espacées.
	// Pas de compétition : ni score, ni série, ni classement ; on dit seulement
	// quand la phrase reviendra.
	// A : une phrase à la fois, sur une pile de fiches ; on écoute, on retourne.
	// B : la page du carnet du jour ; on prend les phrases dans l'ordre qu'on veut.
	import Icona from '#lib/components/Icona.svelte';
	import { colorUnitat } from '#lib/parcors/colors.js';
	import SonFals from './SonFals.svelte';
	import { VISTAS } from './donadas.js';
	import { mesurar } from './mesura.js';

	let { version = 'A', etat = $bindable(0) } = $props();
	// largeur de l ecran : a 840 et plus, la phrase ouverte s affiche a droite
	let larg = $state(0);
	const etendut = $derived(larg >= 840);

	const frasa = VISTAS[4];
	let jutjat = $state(null);
	let dobèrta = $state(null);
	let jutjats = $state({});
	const vistaOberta = $derived(VISTAS.find((v) => v.id === dobèrta));
</script>

{#snippet detalh(v, gran)}
	{#if gran}
		<p class="ap-oc d-oc" lang="oc">{v.oc}</p>
	{/if}
	<p class="ap-glosa">{v.fr}</p>
	{#if gran}
		<div class="d-escota"><SonFals gran label="Écouter {v.oc}" /></div>
		<p class="ap-petit">Vue {v.vista}, unité {v.u}.</p>
	{/if}
	<div class="dos">
		<button type="button" class="pc pc-2 pc-chip" onclick={() => ((jutjats[v.id] = 'tornar'), (dobèrta = null))}>À revoir bientôt</button>
		<button type="button" class="pc pc-2 pc-chip" onclick={() => ((jutjats[v.id] = 'bon'), (dobèrta = null))}>Je l’avais</button>
	</div>
{/snippet}

{#if version === 'A'}
	<div class="ap-ecran" style:--ap-color={colorUnitat(frasa.u)}>
		<div class="ap-naut">
			<button type="button" class="ap-nu" aria-label="Fermer la révision"><Icona nom="fermer" size="1.4rem" /></button>
			<div class="ap-barra" role="progressbar" aria-label="Révision du jour" aria-valuemin="1" aria-valuemax={VISTAS.length} aria-valuenow="5" style:--ap-avança={5 / VISTAS.length}>
				<span></span>
			</div>
		</div>
		<div class="ap-corps">
			<p class="ap-petit">Révision du jour · phrase 5 sur {VISTAS.length}</p>
			<div class="pila">
				<span class="dessota d2" aria-hidden="true"></span>
				<span class="dessota d1" aria-hidden="true"></span>
				<div class="fiche">
					<SonFals gros label="Écouter la phrase" />
					{#if etat === 0}
						<p class="ap-petit">Qu’est-ce que tu entends ? Dis-le à voix haute, puis retourne la fiche.</p>
					{:else}
						<p class="f-oc" lang="oc">{frasa.oc}</p>
						<p class="ap-glosa">({frasa.fr})</p>
						<p class="ap-petit">Vue {frasa.vista}, unité {frasa.u}</p>
					{/if}
				</div>
			</div>
			{#if etat === 1}
				<p class="retorn" role="status">
					{#if jutjat === 'bon'}Elle reviendra {frasa.torna}.{:else if jutjat === 'tornar'}Elle reviendra demain, sans reproche.{/if}
				</p>
			{/if}
		</div>
		<div class="ap-pe">
			{#if etat === 0}
				<button type="button" class="pc" onclick={() => (etat = 1)}>Retourner la fiche</button>
			{:else}
				<div class="dos">
					<button type="button" class="pc pc-2" aria-pressed={jutjat === 'tornar'} onclick={() => (jutjat = 'tornar')}>À revoir bientôt</button>
					<button type="button" class="pc pc-2" aria-pressed={jutjat === 'bon'} onclick={() => (jutjat = 'bon')}>Je l’avais</button>
				</div>
				<button type="button" class="pc" onclick={() => ((etat = 0), (jutjat = null))}>Phrase suivante</button>
			{/if}
		</div>
	</div>
{:else}
	<div class="ap-ecran b-racina" use:mesurar={(w) => (larg = w)}>
		<div class="ap-naut">
			<button type="button" class="ap-nu" aria-label="Fermer la révision"><Icona nom="fermer" size="1.4rem" /></button>
		</div>
		<div class="ap-corps">
			<h2 class="ap-gros b-titol">Aujourd’hui</h2>
			<p>Six phrases reviennent. Prends-les dans l’ordre que tu veux, ou laisse-les pour demain.</p>
			<ol class="carnet">
				{#each VISTAS as v (v.id)}
					<li class={{ dobèrta: dobèrta === v.id }} style:--ap-color={colorUnitat(v.u)}>
						<div class="linha">
							<span class="marca" aria-hidden="true"></span>
							<button type="button" class="l-text" aria-expanded={dobèrta === v.id} onclick={() => (dobèrta = dobèrta === v.id ? null : v.id)}>
								<span class="ap-oc" lang="oc">{v.oc}</span>
								<span class="ap-petit">
									{#if jutjats[v.id]}revient {jutjats[v.id] === 'bon' ? v.torna : 'demain'}{:else}vue {v.vista}{/if}
								</span>
							</button>
							<SonFals label="Écouter {v.oc}" />
						</div>
						{#if dobèrta === v.id && !etendut}
							<div class="obrit">{@render detalh(v, false)}</div>
						{/if}
					</li>
				{/each}
			</ol>
		</div>
		<div class="ap-pe">
			<button type="button" class="pc">Les revoir dans l’ordre</button>
		</div>
		{#if etendut}
			<div class="volet" aria-live="polite">
				{#if vistaOberta}
					<div class="d-contengut" style:--ap-color={colorUnitat(vistaOberta.u)}>{@render detalh(vistaOberta, true)}</div>
				{:else}
					<p class="vuege">Touche une phrase : elle s’ouvre ici.</p>
				{/if}
			</div>
		{/if}
	</div>
{/if}

<style>
	/* A : la pile de fiches de papier */
	.pila {
		position: relative;
		margin: 0.6rem 0.4rem 0;
	}
	.dessota {
		position: absolute;
		inset: 0;
		border-radius: 12px;
		background: var(--l-carta);
		box-shadow:
			inset 0 0 0 1px var(--t-linha),
			0 2px 3px var(--pc-ombre);
	}
	.d1 {
		transform: translateY(8px) scale(0.97);
		opacity: 0.8;
	}
	.d2 {
		transform: translateY(16px) scale(0.94);
		opacity: 0.55;
	}
	.fiche {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.8rem;
		min-height: 20rem;
		padding: 1.5rem 1.2rem;
		border-radius: 12px;
		background: var(--l-carta);
		box-shadow: 0 3px 4px var(--pc-ombre);
		text-align: center;
	}
	.f-oc {
		font-size: 2rem;
		font-weight: 700;
		line-height: 1.15;
	}
	.retorn {
		min-height: 1.5rem;
		margin-top: 0.6rem;
		text-align: center;
	}
	.dos {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.6rem;
	}
	.dos .pc {
		padding-inline: 0.6rem;
	}
	.dos .pc[aria-pressed='true'] {
		--pc-fons: var(--pc-or-fons);
		--pc-tinta: var(--pc-or-tinta);
	}

	/* B : le carnet du jour */
	.b-titol {
		font-size: 2.6rem;
	}
	.carnet {
		display: flex;
		flex-direction: column;
	}
	.carnet li {
		border-top: 1px solid var(--t-linha);
	}
	.carnet li:last-child {
		border-bottom: 1px solid var(--t-linha);
	}
	.linha {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		padding: 0.45rem 0;
	}
	/* le petit carre a la couleur de l unite de la phrase */
	.marca {
		flex: none;
		width: 0.6rem;
		height: 0.6rem;
		border-radius: 2px;
		background: var(--ap-color);
	}
	.l-text {
		display: flex;
		flex: 1;
		flex-direction: column;
		align-items: flex-start;
		min-height: 44px;
		padding: 0.2rem 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		font-size: 1.05rem;
		text-align: left;
		cursor: pointer;
	}
	.l-text:focus-visible {
		outline: 3px solid var(--t-aur);
		outline-offset: 2px;
	}
	.obrit {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		padding: 0 0 0.8rem 1.3rem;
	}

	/* tablette debout : la liste dans la colonne centrale, titre plus grand */
	@container ecran (min-width: 600px) {
		.b-titol {
			font-size: 3.2rem;
		}
		.linha {
			padding: 0.7rem 0;
		}
		.l-text {
			font-size: 1.25rem;
		}
		.l-text .ap-petit {
			font-size: 1rem;
		}
	}
	/* ordinateur : liste-detail. A gauche le carnet du jour, a droite la phrase
	   ouverte en grand, avec l ecoute et les deux reponses */
	@container ecran (min-width: 840px) {
		.b-racina {
			display: grid;
			grid-template-columns: minmax(24rem, 30rem) minmax(0, 1fr);
			grid-template-rows: auto minmax(0, 1fr) auto;
		}
		.b-racina > .ap-naut,
		.b-racina > .ap-corps,
		.b-racina > .ap-pe {
			grid-column: 1;
		}
		.volet {
			display: flex;
			flex-direction: column;
			justify-content: center;
			grid-column: 2;
			grid-row: 1 / -1;
			padding: 2rem max(2rem, calc((100% - 28rem) / 2));
			border-left: 1px solid var(--t-linha);
		}
		.d-contengut {
			display: flex;
			flex-direction: column;
			gap: 1.1rem;
		}
		.d-oc {
			font-size: 3.2rem;
			line-height: 1.1;
		}
		.d-contengut .ap-glosa {
			font-size: 1.25rem;
		}
		.vuege {
			align-self: center;
			max-width: 20rem;
			color: var(--t-tinta-2);
			text-align: center;
		}
		.dobèrta .marca {
			height: 1.4rem;
		}
		.dobèrta .ap-oc {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.2em;
		}
	}
</style>
