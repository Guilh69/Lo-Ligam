<script>
	// « Lo Mot » : le mot du jour, façon Wordle, pour l'occitan (maquette « Réviser
	// et jouer », 2026-12-05). Six essais, un mot de cinq cases. Les digraphes
	// (lh, nh, ch, tz) tiennent dans une seule case, les accents se saisissent ou
	// non (la case révélée montre la bonne lettre accentuée).
	//
	// Le son accompagne la révélation, case par case ; chaque état a aussi une
	// marque visible autre que la couleur, et une phrase lue par les lecteurs
	// d'écran. Au clavier de l'appareil comme au clavier de l'écran.
	import { onMount } from 'svelte';
	import Cadre from './Cadre.svelte';
	import { estGagne, etatsDuClavier, evaluer, motDuJour, sansAccent, tuiles } from './mot-du-jour.js';
	import { MOTS_DU_JOUR } from './donnees.js';
	import { jouer, vibrer } from './sons.svelte.js';

	const ESSAIS = 6;
	const RANGEES = ['azertyuiop', 'qsdfghjklm', 'wxcvbn'];
	const ACCENTS = ['ç', 'à', 'è', 'é', 'í', 'ò', 'ó', 'ú', 'ï'];
	const PHRASES = { juste: 'bonne case', present: 'dans le mot, ailleurs', absent: 'pas dans le mot' };

	const depart = Math.max(0, MOTS_DU_JOUR.indexOf(motDuJour(MOTS_DU_JOUR)));
	let decalage = $state(0);
	let saisie = $state('');
	let resultats = $state.raw([]);
	let message = $state('');
	let occupe = $state(false);
	let revele = $state(-1);
	let zone = $state();
	const minuteurs = [];

	const mot = $derived(MOTS_DU_JOUR[(depart + decalage) % MOTS_DU_JOUR.length]);
	const n = $derived(tuiles(mot.oc).length);
	const cases = $derived(tuiles(saisie));
	const fini = $derived(resultats.length >= ESSAIS || (resultats.length > 0 && estGagne(resultats[resultats.length - 1])));
	const gagne = $derived(resultats.length > 0 && estGagne(resultats[resultats.length - 1]));
	const clavier = $derived(etatsDuClavier(resultats));

	onMount(() => () => minuteurs.forEach(clearTimeout));

	function recommencer(suivant = false) {
		minuteurs.forEach(clearTimeout);
		minuteurs.length = 0;
		if (suivant) decalage += 1;
		saisie = '';
		resultats = [];
		message = '';
		occupe = false;
		revele = -1;
		zone?.focus({ preventScroll: true });
	}

	function taper(lettre) {
		if (occupe || fini) return;
		const suite = saisie + lettre.toLowerCase();
		if (tuiles(suite).length > n) {
			message = `Le mot a ${n} cases.`;
			jouer('faute');
			return;
		}
		message = '';
		saisie = suite;
		jouer('toucher');
	}
	function effacer() {
		if (occupe || fini || !saisie) return;
		const c = tuiles(saisie);
		c.pop();
		saisie = c.join('');
		message = '';
		jouer('glisser');
	}
	function valider() {
		if (occupe || fini) return;
		if (cases.length < n) {
			message = `Il manque ${n - cases.length} case${n - cases.length > 1 ? 's' : ''}.`;
			jouer('faute');
			vibrer(30);
			return;
		}
		const r = evaluer(mot.oc, saisie);
		resultats = [...resultats, r];
		saisie = '';
		message = '';
		occupe = true;
		revele = -1;
		// la révélation, case par case, avec son son
		r.forEach((c, i) => {
			minuteurs.push(
				setTimeout(() => {
					revele = i;
					if (c.etat === 'juste') jouer('juste', i);
					else if (c.etat === 'present') jouer('poser');
					else jouer('toucher');
				}, i * 230)
			);
		});
		minuteurs.push(
			setTimeout(() => {
				occupe = false;
				revele = n;
				if (estGagne(r)) jouer('fin');
				else if (resultats.length >= ESSAIS) jouer('faute');
			}, n * 230 + 120)
		);
	}

	function toucheClavier(e) {
		if (e.ctrlKey || e.metaKey || e.altKey) return;
		const cible = e.target;
		const surBouton = cible instanceof HTMLElement && cible.tagName === 'BUTTON';
		if (e.key === 'Enter' && !surBouton) {
			e.preventDefault();
			valider();
		} else if (e.key === 'Backspace') {
			e.preventDefault();
			effacer();
		} else if (e.key.length === 1 && /^[a-zçàèéíòóúïü]$/i.test(e.key)) {
			e.preventDefault();
			taper(e.key);
		}
	}
	function toucheEcran(lettre) {
		taper(lettre);
		zone?.focus({ preventScroll: true });
	}

	// la case à afficher : ce qui est révélé, ce qui se tape, du vide
	function celluleDe(rang, i) {
		if (rang < resultats.length) {
			const r = resultats[rang][i];
			const encore = rang === resultats.length - 1 && i > revele && revele < n;
			return { lettre: r.lettre, etat: encore ? 'cache' : r.etat, retourne: rang === resultats.length - 1 && !encore };
		}
		if (rang === resultats.length) return { lettre: cases[i] ?? '', etat: 'saisie', retourne: false };
		return { lettre: '', etat: 'vide', retourne: false };
	}
	const annonce = $derived.by(() => {
		if (!resultats.length || occupe) return '';
		const d = resultats[resultats.length - 1];
		const fin = !fini ? '' : gagne ? ` Bravo, en ${resultats.length} essai${resultats.length > 1 ? 's' : ''}.` : ` Ce n'était pas celui-là : le mot était ${mot.oc}, ${mot.fr}.`;
		return `Essai ${resultats.length} : ` + d.map((c, i) => `case ${i + 1}, ${c.lettre}, ${PHRASES[c.etat]}`).join(' ; ') + '.' + fin;
	});
	// la touche d'une lettre accentuée prend l'état de sa lettre sans accent
	const etatTouche = (t) => clavier[sansAccent(t)] ?? '';
</script>

<Cadre numero="03" titre="Lo Mot" sous="Un mot de {n} cases par jour, {ESSAIS} essais" unitat={5}>
	<!-- svelte-ignore a11y_no_noninteractive_element_interactions, a11y_no_noninteractive_tabindex -->
	<section class="jeu" bind:this={zone} tabindex="0" aria-label="Jeu Lo Mot. Tape les lettres au clavier ou sur l'écran, Entrée pour valider." onkeydown={toucheClavier}>
		<div class="grille" role="group" aria-label="Grille des essais">
			{#each Array(ESSAIS) as _, rang (rang)}
				<div class="rang" role="group" aria-label="Essai {rang + 1}">
					{#each Array(n) as __, i (i)}
						{@const c = celluleDe(rang, i)}
						<span class="case {c.etat}" class:retourne={c.retourne} style:--d="{i * 0.23}s" lang="oc">
							<span class="lettre">{c.lettre}</span>
							{#if c.etat === 'juste'}<span class="marque" aria-hidden="true">●</span>{:else if c.etat === 'present'}<span class="marque" aria-hidden="true">◐</span>{/if}
						</span>
					{/each}
				</div>
			{/each}
		</div>

		<p class="sr" role="status" aria-live="polite">{annonce}</p>
		<p class="message" role="status" aria-live="polite">{message}</p>

		{#if fini}
			<div class="fin">
				{#if gagne}
					<p class="grand">Bravo, en {resultats.length} essai{resultats.length > 1 ? 's' : ''}.</p>
				{:else}
					<p class="grand">Ce n'était pas celui-là.</p>
				{/if}
				<p><b lang="oc">{mot.oc}</b> : {mot.fr}. Dans le vrai site, ce mot entre dans le carnet et revient à la révision.</p>
				<div class="rang-actions">
					<button type="button" class="pc" onclick={() => recommencer(true)}>Un autre mot</button>
				</div>
			</div>
		{:else}
			<div class="clavier" role="group" aria-label="Clavier">
				{#each RANGEES as rangee, r (r)}
					<div class="rangee">
						{#each rangee as t (t)}
							<button type="button" class="touche {etatTouche(t)}" onclick={() => toucheEcran(t)} aria-label="{t}{etatTouche(t) ? ', ' + PHRASES[etatTouche(t)] : ''}">{t}</button>
						{/each}
					</div>
				{/each}
				<div class="rangee">
					{#each ACCENTS as t (t)}
						<button type="button" class="touche accent {etatTouche(t)}" onclick={() => toucheEcran(t)} aria-label="{t} accentuée">{t}</button>
					{/each}
				</div>
				<div class="rangee actions">
					<button type="button" class="pc pc-2" onclick={effacer} disabled={!saisie || occupe}>Effacer</button>
					<button type="button" class="pc" onclick={valider} disabled={occupe}>Valider</button>
				</div>
			</div>
			<p class="aide">Les accents ne sont pas obligatoires : la case juste montre la bonne lettre. « lh », « nh », « ch » et « tz » comptent pour une seule case.</p>
		{/if}
	</section>

	{#snippet pied()}
		<p>Marques : <b>●</b> bonne case · <b>◐</b> dans le mot, ailleurs · case en pointillés : pas dans le mot. Le mot du jour est le même pour tout le monde, sans serveur ; ici, « Un autre mot » en donne un nouveau.</p>
	{/snippet}
	<button type="button" class="lien" onclick={() => recommencer(true)}>Changer de mot (maquette)</button>
</Cadre>

<style>
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	.jeu {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.7rem;
		outline: none;
	}
	.jeu:focus-visible {
		outline: 3px solid var(--t-aur-clar, #ffd98a);
		outline-offset: 4px;
		border-radius: 8px;
	}
	.grille {
		display: grid;
		gap: 0.35rem;
	}
	.rang {
		display: flex;
		gap: 0.35rem;
	}
	.case {
		position: relative;
		display: grid;
		place-items: center;
		width: clamp(2.4rem, 13vw, 3.1rem);
		aspect-ratio: 1;
		border: 1.5px solid var(--t-linha);
		border-radius: 8px;
		font: 700 1.5rem var(--font-body);
		text-transform: uppercase;
		color: var(--t-tinta);
		background: var(--t-fons);
	}
	.case.saisie {
		border-color: var(--t-tinta-2);
	}
	.case.juste {
		border-color: var(--t-tinta);
		color: var(--t-fons);
		background: var(--t-tinta);
	}
	.case.present {
		border: 3px double var(--t-tinta);
		background: color-mix(in srgb, var(--t-aur, #9c5611) 30%, transparent);
	}
	.case.absent {
		border: 1.5px dashed var(--t-tinta-2);
		color: var(--t-tinta-2);
	}
	.case.retourne {
		animation: retourne 0.45s ease-out both;
		animation-delay: var(--d);
	}
	@keyframes retourne {
		0% {
			transform: rotateX(90deg);
		}
		100% {
			transform: rotateX(0);
		}
	}
	.marque {
		position: absolute;
		right: 0.2rem;
		bottom: 0;
		font-size: 0.55rem;
		line-height: 1;
	}
	.message {
		min-height: 1.4rem;
		margin: 0;
		font-size: 0.92rem;
		color: var(--t-tinta-2);
	}
	.clavier {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
		width: 100%;
	}
	.rangee {
		display: flex;
		justify-content: center;
		gap: 0.25rem;
	}
	.touche {
		flex: 1 1 0;
		max-width: 2.3rem;
		min-width: 0;
		min-height: 44px;
		padding: 0;
		border: 1px solid var(--t-linha);
		border-radius: 7px;
		font: 700 0.95rem var(--font-body);
		text-transform: uppercase;
		color: inherit;
		background: transparent;
		cursor: pointer;
	}
	.touche.accent {
		max-width: 2.6rem;
		text-transform: none;
	}
	.touche.juste {
		color: var(--t-fons);
		background: var(--t-tinta);
	}
	.touche.present {
		border: 3px double var(--t-tinta);
	}
	.touche.absent {
		border-style: dashed;
		color: var(--t-tinta-2);
		text-decoration: line-through;
	}
	.touche:focus-visible {
		outline: 3px solid var(--t-aur-clar, #ffd98a);
		outline-offset: 1px;
	}
	.actions {
		margin-top: 0.3rem;
	}
	.aide {
		margin: 0;
		font-size: 0.85rem;
		text-align: center;
		color: var(--t-tinta-2);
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
		font-size: 1.5rem;
	}
	.rang-actions {
		display: flex;
		justify-content: center;
		margin-top: 0.7rem;
	}
	.lien {
		margin-top: 0.9rem;
		min-height: 24px;
		padding: 0.15rem 0;
		border: 0;
		background: none;
		font: 0.85rem var(--font-body);
		color: var(--t-tinta-2);
		text-decoration: underline;
		text-underline-offset: 0.2em;
		cursor: pointer;
	}
	@media (prefers-reduced-motion: reduce) {
		.case.retourne {
			animation: none;
		}
	}
</style>
