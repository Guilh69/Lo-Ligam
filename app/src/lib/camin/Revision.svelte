<script>
	// Écran 4, la révision du jour (maquette 4B retenue par Romain le 2026-12-05) :
	// « Le carnet du jour ». Les phrases du parcours déjà vues, qui reviennent
	// espacées (le carnet de révision du site, FSRS). Pas de compétition ; on dit
	// quand la phrase reviendra. Depuis la décision D5 du même jour (option B),
	// on compte sans culpabiliser : un cumul qui ne baisse jamais (jours d'étude,
	// phrases au carnet), une série douce montrée seulement quand elle monte
	// (deux repos offerts par semaine, rien n'est dit quand elle s'arrête), des
	// phrases revues comptées sans compter les erreurs (serie.js). On prend les
	// phrases dans l'ordre qu'on veut. Deux réponses seulement : « À revoir
	// bientôt » et « Je l'avais », notées au carnet (noterExercice). À 840 px et
	// plus : liste à gauche, la phrase ouverte en grand à droite.
	// Les phrases du jour sont figées à l'ouverture de la page : une phrase jugée
	// ne disparaît pas de la liste sous le doigt, elle dit quand elle reviendra.
	import { onMount } from 'svelte';
	import Icona from '#lib/components/Icona.svelte';
	import { colorUnitat } from '#lib/parcors/colors.js';
	import { carnet, demarrerCarnet, noterExercice } from '#lib/carnet/carnet.svelte.js';
	import SonFrasa from './SonFrasa.svelte';
	import { phraseDe } from './escenas.js';
	import { mesurar } from './mesura.js';
	import { demarrerProgression, progression, fixerJours } from './progression.svelte.js';
	import { phrasesDuCarnet, libelleRetour, libelleVue, PREFIXE_CARNET } from './progression.js';
	import { bilanDouceur } from './serie.js';

	let larg = $state(0);
	const etendut = $derived(larg >= 840);

	let maintenant = $state(new Date());
	// les identifiants des phrases du jour, figés une fois le carnet lu
	let liste = $state(null);
	let dobèrta = $state(null);
	let jutjats = $state({}); // id → 'bon' | 'tornar'
	// de retour après une absence : vu à l'ouverture, avant que la journée ne compte
	let retour = $state(false);

	onMount(() => {
		demarrerProgression();
		demarrerCarnet();
		maintenant = new Date();
		liste = phrasesDuCarnet(carnet, maintenant).aRevoir.map((x) => x.id);
		retour = bilanDouceur($state.snapshot(progression), $state.snapshot(carnet), maintenant).absence >= 3;
		fixerJours(carnet);
	});

	// le cumul et la série : que des gains, rien ne s'affiche à zéro
	const bilan = $derived(bilanDouceur(progression, carnet, maintenant));
	const revues = $derived(Object.keys(jutjats).length);

	// l'état de chaque phrase du carnet (échéance, dernière vue), tenu à jour
	const toutes = $derived.by(() => {
		const { aRevoir, reviendront } = phrasesDuCarnet(carnet, maintenant);
		return new Map([...aRevoir, ...reviendront].map((x) => [x.id, x]));
	});
	const phrases = $derived((liste ?? []).map((id) => ({ ...phraseDe(id), carnet: toutes.get(id) })).filter((p) => p.oc));
	// elles reviendront : déjà vues, pas à revoir aujourd'hui, et pas dans la liste du jour
	const reviendront = $derived(
		[...toutes.values()]
			.filter((x) => !(liste ?? []).includes(x.id))
			.map((x) => ({ ...phraseDe(x.id), carnet: x }))
			.filter((p) => p.oc)
	);
	const reste = $derived(phrases.filter((p) => !jutjats[p.id]));
	const vue = $derived(phrases.find((p) => p.id === dobèrta));
	// y a-t-il déjà quelque chose dans le carnet ? (sinon : première fois)
	const aucune = $derived(liste !== null && phrases.length === 0);

	function juger(p, bon) {
		// noterExercice note aussi le jour d'étude (progression.svelte.js, `surNotation`)
		noterExercice([`${PREFIXE_CARNET}${p.id}`], 'reconnais', bon);
		jutjats[p.id] = bon ? 'bon' : 'tornar';
		dobèrta = null;
	}
	function dansLOrdre() {
		dobèrta = reste[0]?.id ?? null;
	}
	/** « revient demain », « revient dans 9 jours » ; une phrase déjà due revient « bientôt ». */
	function revient(p) {
		if (!p.carnet) return '';
		const r = libelleRetour(p.carnet.due, maintenant);
		return r === 'à revoir aujourd’hui' ? 'revient bientôt' : `revient ${r}`;
	}
	const pluriel = (n) => (n > 1 ? `${n} phrases reviennent` : `${n} phrase revient`);
	const mots = (n, un, plusieurs) => (n > 1 ? plusieurs : un);
</script>

{#snippet detalh(p, gran)}
	{#if gran}
		<p class="ap-oc d-oc" lang="oc">{p.oc}</p>
	{/if}
	<p class="ap-glosa">{p.fr}</p>
	{#if gran}
		<div class="d-escota"><SonFrasa id={p.id} gran label="Écouter {p.oc}" /></div>
		<p class="ap-petit">{libelleVue(p.carnet?.derniere, maintenant)}.</p>
	{/if}
	<a class="ap-lien d-lien" href="/aprene/frasa/{p.id}">D’où ça vient ?</a>
	<div class="dos">
		<button type="button" class="pc pc-2 pc-chip" onclick={() => juger(p, false)}>À revoir bientôt</button>
		<button type="button" class="pc pc-2 pc-chip" onclick={() => juger(p, true)}>Je l’avais</button>
	</div>
{/snippet}

<div class="ap-ecran b-racina" use:mesurar={(w) => (larg = w)}>
	<div class="ap-naut">
		<a class="ap-nu" href="/aprene" aria-label="Fermer la révision"><Icona nom="fermer" size="1.4rem" /></a>
	</div>
	<div class="ap-corps">
		<h1 class="ap-gros b-titol">Aujourd’hui</h1>
		{#if liste !== null && (bilan.jours > 0 || bilan.phrases > 0)}
			<ul class="ap-petit bilan" aria-label="Ton cumul">
				{#if bilan.jours > 0}<li><b>{bilan.jours}</b> {mots(bilan.jours, 'jour', 'jours')} d’étude</li>{/if}
				{#if bilan.phrases > 0}<li><b>{bilan.phrases}</b> {mots(bilan.phrases, 'phrase', 'phrases')} au carnet</li>{/if}
				{#if bilan.serie > 0}<li><b>{bilan.serie}</b> jours de suite</li>{/if}
			</ul>
		{/if}
		{#if liste === null}
			<p class="ap-petit">Je regarde ton carnet.</p>
		{:else if aucune}
			<!-- « pour l'instant » : des phrases peuvent revenir plus tard dans la journée (liste ci-dessous) -->
			<p class="vide">
				Rien à revoir pour l’instant. {reviendront.length ? 'Les phrases ci-dessous' : 'Les phrases que tu apprendras'} reviendront ici, espacées, au moment où il faut.
			</p>
		{:else if reste.length}
			<p>
				{retour ? 'Content de te revoir. ' : ''}{pluriel(reste.length)}. {reste.length > 1 ? 'Prends-les dans l’ordre que tu veux, ou laisse-les pour demain.' : 'Revois-la maintenant, ou laisse-la pour demain.'}
			</p>
		{:else}
			<p role="status">
				Tout est vu pour aujourd’hui{revues > 0 ? `, ${revues} ${mots(revues, 'phrase revue', 'phrases revues')}` : ''}. Chaque phrase dit quand elle reviendra.
			</p>
		{/if}

		{#if phrases.length}
			<ol class="carnet">
				{#each phrases as p (p.id)}
					<li class={{ dobèrta: dobèrta === p.id }} style:--ap-color={colorUnitat(p.unitat)}>
						<div class="linha">
							<span class="marca" aria-hidden="true"></span>
							<button type="button" class="l-text" aria-expanded={dobèrta === p.id} onclick={() => (dobèrta = dobèrta === p.id ? null : p.id)}>
								<span class="ap-oc" lang="oc">{p.oc}</span>
								<span class="ap-petit">
									{#if jutjats[p.id]}{revient(p)}{:else}{libelleVue(p.carnet?.derniere, maintenant)}{/if}
								</span>
							</button>
							<SonFrasa id={p.id} label="Écouter {p.oc}" />
						</div>
						{#if dobèrta === p.id && !etendut}
							<div class="obrit">{@render detalh(p, false)}</div>
						{/if}
					</li>
				{/each}
			</ol>
		{/if}

		{#if reviendront.length}
			<h2 class="ap-petit">Elles reviendront</h2>
			<ul class="carnet futur">
				{#each reviendront as p (p.id)}
					<li style:--ap-color={colorUnitat(p.unitat)}>
						<div class="linha">
							<span class="marca" aria-hidden="true"></span>
							<span class="l-text l-lu">
								<span class="ap-oc" lang="oc">{p.oc}</span>
								<span class="ap-petit">{revient(p)}</span>
							</span>
						</div>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
	<div class="ap-pe">
		{#if reste.length}
			<button type="button" class="pc" onclick={dansLOrdre}>Les revoir dans l’ordre</button>
		{:else if liste !== null}
			<a class="pc pc-2" href="/aprene">Voir le chemin</a>
		{/if}
	</div>
	{#if etendut}
		<div class="volet" aria-live="polite">
			{#if vue}
				<div class="d-contengut" style:--ap-color={colorUnitat(vue.unitat)}>{@render detalh(vue, true)}</div>
			{:else if reste.length}
				<p class="vuege">Touche une phrase : elle s’ouvre ici.</p>
			{/if}
		</div>
	{/if}
</div>

<style>
	.b-titol {
		font-size: 2.6rem;
	}
	.vide {
		line-height: 1.5;
	}
	/* le cumul : une ligne calme, les chiffres seuls en gras ; l'espace entre les trois remplace tout séparateur */
	.bilan {
		display: flex;
		flex-wrap: wrap;
		gap: 0.1rem 1.4rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.bilan b {
		font-weight: 700;
		font-variant-numeric: tabular-nums;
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
	}
	button.l-text {
		cursor: pointer;
	}
	.l-lu {
		justify-content: center;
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
	.d-lien {
		align-self: flex-start;
		padding-left: 0;
	}
	.dos {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.6rem;
	}
	.dos .pc {
		padding-inline: 0.6rem;
	}
	a.pc {
		text-align: center;
		text-decoration: none;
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
