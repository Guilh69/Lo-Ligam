<script>
	// « Quatre per quatre » : seize mots, quatre familles (maquette « Réviser et
	// jouer », 2026-12-05), dans l'esprit de Connections. Pas de vies : on peut se
	// tromper autant qu'on veut ; trois mots sur quatre d'une même famille, et on
	// le dit : c'est l'indice qui fait chercher.
	import { onMount } from 'svelte';
	import Cadre from './Cadre.svelte';
	import { grille, verifierSelection } from './quatre.js';
	import { QUATRE } from './donnees.js';
	import { colorUnitat, tintaPer } from '#lib/parcors/colors.js';
	import { jouer } from './sons.svelte.js';

	const COULEURS = [2, 4, 6, 8].map((u) => ({ fons: colorUnitat(u), tinta: tintaPer(colorUnitat(u)) }));

	let restants = $state.raw(grille(QUATRE));
	let selection = $state.raw([]);
	let trouvees = $state.raw([]);
	let essais = $state(0);
	let message = $state('');
	let secoue = $state(false);
	/** @type {ReturnType<typeof setTimeout>[]} */
	const minuteurs = [];
	onMount(() => () => minuteurs.forEach(clearTimeout));

	const complet = $derived(selection.length === 4);
	const fini = $derived(trouvees.length === QUATRE.length);
	// la zone vocale existe dès le départ ; elle ne dit que ce qui change (pas le compte des mots choisis)
	const annonce = $derived(fini ? 'Les quatre familles sont trouvées.' : message);

	function basculer(mot) {
		if (selection.includes(mot)) {
			selection = selection.filter((m) => m !== mot);
			jouer('poser');
		} else if (selection.length < 4) {
			selection = [...selection, mot];
			jouer('toucher');
		} else {
			jouer('faute');
		}
		message = '';
	}
	function valider() {
		if (!complet) return;
		essais += 1;
		const r = verifierSelection(QUATRE, selection);
		if (r.etat === 'juste') {
			trouvees = [...trouvees, r.groupe];
			restants = restants.filter((m) => !selection.includes(m));
			selection = [];
			message = `Oui : ${r.groupe.nom}.`;
			jouer('juste', trouvees.length * 2);
			if (trouvees.length === QUATRE.length) {
				minuteurs.push(setTimeout(() => jouer('fin'), 250));
			}
		} else {
			message = r.etat === 'presque' ? 'Presque : trois de ces mots vont ensemble.' : 'Ces quatre mots ne vont pas ensemble.';
			secoue = true;
			minuteurs.push(setTimeout(() => (secoue = false), 420));
			jouer('faute');
		}
	}
	function melanger() {
		restants = [...restants].reverse();
		jouer('glisser');
	}
	function recommencer() {
		restants = grille(QUATRE);
		selection = [];
		trouvees = [];
		essais = 0;
		message = '';
	}
	const indexDe = (groupe) => QUATRE.indexOf(groupe);
</script>

<Cadre numero="05" titre="Quatre per quatre" sous="Seize mots, quatre familles" unitat={4}>
	<p class="sr" role="status" aria-live="polite">{annonce}</p>
	{#each trouvees as g (g.nom)}
		<div class="famille" style:--fons={COULEURS[indexDe(g)].fons} style:--tinta={COULEURS[indexDe(g)].tinta}>
			<b>{g.nom}</b>
			<span lang="oc">{g.mots.join(' · ')}</span>
		</div>
	{/each}

	{#if !fini}
		<div class="grille" class:secoue role="group" aria-label="Les mots restants. Choisis-en quatre.">
			{#each restants as mot (mot)}
				<button type="button" class="pc pc-rep tuile" class:est-choisi={selection.includes(mot)} aria-pressed={selection.includes(mot)} lang="oc" onclick={() => basculer(mot)}>{mot}</button>
			{/each}
		</div>
		<p class="message">{message || `${selection.length} mot${selection.length > 1 ? 's' : ''} choisi${selection.length > 1 ? 's' : ''} sur 4`}</p>
		<div class="actions">
			<button type="button" class="pc pc-2" onclick={melanger}>Mélanger</button>
			<button type="button" class="pc pc-2" onclick={() => ((selection = []), (message = ''))} disabled={!selection.length}>Tout désélectionner</button>
			<button type="button" class="pc" onclick={valider} disabled={!complet}>Valider</button>
		</div>
	{:else}
		<div class="fin">
			<p class="grand">Les quatre familles sont trouvées.</p>
			<p>En {essais} essai{essais > 1 ? 's' : ''}, sans aucune pénalité. Dans le vrai site, chaque famille renvoie vers les mots du carnet.</p>
			<button type="button" class="pc" onclick={recommencer}>Rejouer</button>
		</div>
	{/if}
</Cadre>

<style>
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	.famille {
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
		margin-bottom: 0.5rem;
		padding: 0.6rem 0.9rem;
		border-radius: 12px;
		color: var(--tinta);
		background: var(--fons);
		animation: arrive 0.35s ease-out;
	}
	@keyframes arrive {
		from {
			opacity: 0;
			transform: translateY(-6px);
		}
	}
	.grille {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 0.5rem;
		padding: 0.2rem 0.2rem 0.5rem;
	}
	.grille.secoue {
		animation: secoue 0.4s ease-out;
	}
	@keyframes secoue {
		20% {
			transform: translateX(-4px);
		}
		45% {
			transform: translateX(4px);
		}
		70% {
			transform: translateX(-2px);
		}
	}
	.tuile {
		justify-content: center;
		min-height: 56px;
		padding: 0.4rem 0.2rem;
		font-size: 0.95rem;
		text-align: center;
		overflow-wrap: anywhere;
	}
	.message {
		min-height: 1.4rem;
		margin: 0.3rem 0;
		font-size: 0.92rem;
		text-align: center;
		color: var(--t-tinta-2);
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem;
	}
	.fin {
		text-align: center;
	}
	.fin p {
		margin: 0.3rem 0;
	}
	.grand {
		font-family: var(--font-body);
		font-weight: 700;
		font-size: 1.4rem;
	}
	@media (prefers-reduced-motion: reduce) {
		.famille,
		.grille.secoue {
			animation: none;
		}
	}
</style>
