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

	let { version = 'A', etat = $bindable(0) } = $props();

	const frasa = VISTAS[4];
	let jutjat = $state(null);
	let dobèrta = $state(null);
	let jutjats = $state({});
</script>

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
	<div class="ap-ecran">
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
						{#if dobèrta === v.id}
							<div class="obrit">
								<p class="ap-glosa">({v.fr})</p>
								<div class="dos">
									<button type="button" class="pc pc-2 pc-chip" onclick={() => ((jutjats[v.id] = 'tornar'), (dobèrta = null))}>À revoir bientôt</button>
									<button type="button" class="pc pc-2 pc-chip" onclick={() => ((jutjats[v.id] = 'bon'), (dobèrta = null))}>Je l’avais</button>
								</div>
							</div>
						{/if}
					</li>
				{/each}
			</ol>
		</div>
		<div class="ap-pe">
			<button type="button" class="pc">Les revoir dans l’ordre</button>
		</div>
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
</style>
