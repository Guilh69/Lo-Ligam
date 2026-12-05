<script>
	// « Las sèt letras » : la ruche (maquette « Réviser et jouer », 2026-12-05),
	// dans l'esprit du Spelling Bee et du Paraulògic. Sept lettres, une au centre :
	// on trouve les mots qui prennent le centre et rien que ces lettres.
	// Pas de classement entre joueurs ; un seul compteur, le sien.
	import { onMount } from 'svelte';
	import Cadre from './Cadre.svelte';
	import { creerRusc, estTuti, MESSAGES, points, sansAccent, total, verifier } from './rusc.js';
	import { RUSC } from './donnees.js';
	import { jouer } from './sons.svelte.js';
	import { barrejar } from '#lib/gabarits/barrejar.js';

	const rusc = creerRusc(RUSC);
	const R = 2.1; // rayon d'un hexagone, en rem
	const D = 3.95; // distance du centre aux voisins
	const LARGEUR = 11.2;
	const HAUTEUR = 11.6;

	let ordre = $state([...rusc.autour]);
	let graine = $state(3);
	let saisie = $state('');
	let message = $state('');
	let trouves = $state.raw([]);
	let montre = $state(false);
	/** @type {ReturnType<typeof setTimeout>[]} */
	const minuteurs = [];
	onMount(() => () => minuteurs.forEach(clearTimeout));

	const liste = $derived(trouves.map((t) => t.mot));
	const score = $derived(trouves.reduce((s, t) => s + points(rusc, t.mot), 0));
	const reste = $derived(rusc.mots.size - trouves.length);

	// place de chaque hexagone (haut gauche) : le centre, puis six voisins tous les 60 degrés
	const place = (k) => {
		if (k < 0) return { x: LARGEUR / 2 - R, y: HAUTEUR / 2 - 0.866 * R };
		const a = ((30 + k * 60) * Math.PI) / 180;
		return { x: LARGEUR / 2 + D * Math.cos(a) - R, y: HAUTEUR / 2 + D * Math.sin(a) - 0.866 * R };
	};

	function ajouter(lettre) {
		saisie += lettre;
		message = '';
		jouer('toucher');
	}
	function melanger() {
		graine += 1;
		ordre = barrejar(ordre, graine);
		jouer('glisser');
	}
	function effacer() {
		saisie = saisie.slice(0, -1);
		jouer('glisser');
	}
	function valider(e) {
		e?.preventDefault();
		const r = verifier(rusc, saisie, liste);
		if (!r.ok) {
			message = MESSAGES[/** @type {keyof typeof MESSAGES} */ (r.raison)];
			jouer('faute');
			return;
		}
		const tuti = estTuti(rusc, r.mot);
		trouves = [...trouves, { mot: r.mot, tuti }];
		message = tuti ? 'Les sept lettres, bravo !' : 'Trouvé.';
		saisie = '';
		jouer('juste', Math.min(trouves.length - 1, 8));
		if (tuti) minuteurs.push(setTimeout(() => jouer('fin'), 220));
	}
	function saisieLibre(e) {
		// seules les lettres de la ruche s'écrivent ; les autres s'effacent en disant pourquoi
		const brut = e.currentTarget.value;
		const garde = [...brut].filter((x) => rusc.lettres.includes(sansAccent(x))).join('');
		if (garde.length !== brut.length) {
			message = MESSAGES.lettre;
			jouer('faute');
		}
		// le champ ne suit pas tout seul quand l'état ne change pas : on le remet à la main
		if (garde !== brut) e.currentTarget.value = garde;
		saisie = garde;
	}
</script>

<Cadre numero="04" titre="Las sèt letras" sous="Sept lettres, une au centre" unitat={2}>
	<div class="jeu">
		<div class="ruche" style:width="{LARGEUR}rem" style:height="{HAUTEUR}rem" role="group" aria-label="Les sept lettres. Celle du milieu est obligatoire.">
			<button type="button" class="hex centre" style:left="{place(-1).x}rem" style:top="{place(-1).y}rem" onclick={() => ajouter(rusc.centre)} aria-label="{rusc.centre}, lettre du centre, obligatoire">{rusc.centre}</button>
			{#each ordre as l, k (l)}
				<button type="button" class="hex" style:left="{place(k).x}rem" style:top="{place(k).y}rem" onclick={() => ajouter(l)} aria-label={l}>{l}</button>
			{/each}
		</div>

		<form class="champ" onsubmit={valider}>
			<label class="sr" for="ruche-saisie">Ton mot</label>
			<input id="ruche-saisie" type="text" lang="oc" autocomplete="off" autocapitalize="off" spellcheck="false" value={saisie} oninput={saisieLibre} placeholder="Ton mot" />
			<div class="boutons">
				<button type="button" class="pc pc-2" onclick={effacer} disabled={!saisie}>Effacer</button>
				<button type="button" class="pc pc-2" onclick={melanger}>Mélanger</button>
				<button type="submit" class="pc" disabled={!saisie}>Valider</button>
			</div>
		</form>
		<p class="message" role="status" aria-live="polite">{message}</p>
	</div>

	<div class="trouves">
		<p class="compteur"><b>{trouves.length}</b> mot{trouves.length > 1 ? 's' : ''} trouvé{trouves.length > 1 ? 's' : ''} sur {rusc.mots.size} · {score} point{score > 1 ? 's' : ''} sur {total(rusc)}</p>
		{#if trouves.length}
			<ul class="liste" aria-label="Mots trouvés">
				{#each trouves as t (t.mot)}
					<li><b lang="oc">{t.mot}</b>{#if RUSC.fr[t.mot]} <span class="sens">{RUSC.fr[t.mot]}</span>{/if}{#if t.tuti} <span class="tuti">les sept lettres</span>{/if}</li>
				{/each}
			</ul>
		{:else}
			<p class="aide">Trois lettres au moins, la lettre du centre dedans. Les accents ne se tapent pas : on les voit une fois le mot trouvé.</p>
		{/if}
		{#if reste > 0}
			<button type="button" class="lien" onclick={() => (montre = !montre)} aria-expanded={montre}>{montre ? 'Cacher' : 'Voir'} les {reste} mots restants (maquette)</button>
			{#if montre}
				<ul class="liste reste">
					{#each [...rusc.mots.values()].filter((m) => !liste.includes(m)) as m (m)}<li lang="oc">{m}</li>{/each}
				</ul>
			{/if}
		{:else}
			<p class="aide">Tous les mots sont trouvés. Dans le vrai site, la ruche du lendemain arrive à minuit.</p>
		{/if}
	</div>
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
		gap: 0.6rem;
	}
	.ruche {
		position: relative;
		max-width: 100%;
	}
	.hex {
		position: absolute;
		display: grid;
		place-items: center;
		width: 4.2rem;
		height: 3.64rem;
		padding: 0;
		border: 0;
		clip-path: polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%);
		font: 700 1.6rem var(--font-body);
		text-transform: uppercase;
		color: var(--t-tinta);
		background: var(--pc-carton, color-mix(in srgb, var(--t-tinta) 12%, var(--t-fons)));
		cursor: pointer;
		transition: transform 0.12s ease;
		-webkit-tap-highlight-color: transparent;
	}
	.hex.centre {
		color: var(--pc-or-tinta, var(--t-tinta));
		background: var(--pc-or-fons, var(--t-aur, #c9a227));
	}
	.hex:active {
		transform: scale(0.94);
	}
	/* le contour d'un hexagone découpé est rogné : au clavier, on inverse les couleurs */
	.hex:focus-visible {
		color: var(--t-fons);
		background: var(--t-tinta);
		outline: none;
	}
	.champ {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		width: 100%;
		max-width: 22rem;
	}
	.champ input {
		min-height: 48px;
		padding: 0.5rem 0.8rem;
		border: 1px solid var(--t-tinta-2);
		border-radius: 12px;
		font: 1.2rem var(--font-body);
		text-align: center;
		color: inherit;
		background: transparent;
	}
	.champ input:focus-visible,
	.lien:focus-visible {
		outline: 3px solid var(--t-aur-clar, #ffd98a);
		outline-offset: 2px;
	}
	.boutons {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem;
	}
	.message {
		min-height: 1.4rem;
		margin: 0;
		font-size: 0.92rem;
		color: var(--t-tinta-2);
	}
	.trouves {
		margin-top: 0.6rem;
		padding-top: 0.8rem;
		border-top: 1px solid var(--t-linha);
	}
	.compteur {
		margin: 0 0 0.5rem;
	}
	.liste {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 1.1rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.sens,
	.tuti {
		margin-left: 0.4rem;
	}
	.sens {
		font-size: 0.88rem;
		color: var(--t-tinta-2);
	}
	.tuti {
		padding: 0 0.35rem;
		border: 1px solid var(--t-tinta);
		border-radius: 6px;
		font-size: 0.78rem;
		font-weight: 700;
	}
	.reste {
		margin-top: 0.4rem;
		color: var(--t-tinta-2);
	}
	.aide {
		margin: 0.4rem 0 0;
		font-size: 0.88rem;
		color: var(--t-tinta-2);
	}
	.lien {
		margin-top: 0.7rem;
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
		.hex {
			transition: none;
		}
	}
</style>
