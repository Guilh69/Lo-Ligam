<script>
	// La bibliothèque des mots (maquette « Réviser et jouer », 2026-12-05) : tous
	// les mots des modules, qu'on cherche sans se soucier des accents, qu'on trie
	// par état et par unité, et qu'on voit aussi d'en haut, en rosace.
	//
	// Deux sources pour l'état de chaque mot : une simulation (« j'en suis à
	// l'unité N », pour voir le résultat sans rien avoir appris) ou le carnet gardé
	// sur cet appareil, lu sans y écrire (jamais de synchronisation avec le compte).
	import { onMount, tick } from 'svelte';
	import Cadre from './Cadre.svelte';
	import { chercher, surligner } from './recherche.js';
	import { compter, enrichir, ETATS, etatSimule, filtrer, LIBELLES, meilleurEtat, PREFIXE_PARCOURS, voisins } from './bibliotheque.js';
	import { ecartMinimal, plusProche, rosace } from './rosace.js';
	import { colorUnitat } from '#lib/parcors/colors.js';
	import ApercuCongres from './ApercuCongres.svelte';
	import { cleDe, compagnons, enrichirMots, formesDe, indexerMots, phrasesDuMot, surlignerMot } from './mots.js';
	import { chargerChoses } from './donnees.js';
	import { jouer } from './sons.svelte.js';

	const PAGE = 60;
	// la clé du carnet gardé dans le navigateur : la même que `carnet.svelte.js` (un essai le vérifie)
	const CLE_CARNET = 'lo-ligam-carnet';

	let choses = $state.raw([]);
	let intitule = $state.raw((cle) => `Module ${cle}`);
	let source = $state('simule');
	/** 'mots' : les formes écrites (≈ 440) ; 'phrases' : les 260 phrases et mots seuls des modules */
	let niveau = $state('mots');
	let frontiere = $state(3);
	let requete = $state('');
	let etat = $state('tout');
	let unitat = $state(0);
	let vue = $state('liste');
	let limite = $state(PAGE);
	let choisi = $state(null);
	/** @type {HTMLElement | undefined} */
	let ficheEl = $state();
	let erreurCarnet = $state(false);
	/** @type {any} le carnet (chargé seulement si on le demande) */
	let carnetReel = $state.raw(null);
	/** @type {any} la fonction `etatCarte` du carnet */
	let etatReel = $state.raw(null);

	onMount(async () => {
		const r = await chargerChoses();
		choses = r.choses;
		intitule = r.intitule;
	});

	const maxUnite = $derived(Math.max(1, ...choses.map((c) => Number(c.modul.split('-')[0]))));
	const unites = $derived(Array.from({ length: maxUnite }, (_, i) => i + 1));

	// les phrases : ce que les modules font apprendre, avec l'état de chacune
	const phrases = $derived.by(() => {
		if (source === 'reel' && carnetReel && etatReel) return enrichir(choses, (c) => meilleurEtat(etatReel(carnetReel, c.id, 'reconnais'), etatReel(carnetReel, PREFIXE_PARCOURS + c.id, 'reconnais')));
		return enrichir(choses, (c) => etatSimule(c, frontiere));
	});
	// les mots : chaque forme écrite dans ces phrases, avec le plus avancé de ses phrases pour état
	const index = $derived(indexerMots(choses));
	const etatParId = $derived(new Map(phrases.map((p) => [p.id, p.etat])));
	const lesMots = $derived(enrichirMots(index, (id) => etatParId.get(id) ?? 'nouvelle').map((m) => ({ ...m, unitat: m.premiere, modul: m.modules[0] })));
	const parCle = $derived(new Map(lesMots.map((m) => [m.cle, m])));
	const liste = $derived(niveau === 'mots' ? lesMots : phrases);

	const compte = $derived(compter(liste));
	const resultats = $derived(chercher(filtrer(liste, { etat, unitat }), requete));
	const visibles = $derived(resultats.slice(0, limite));
	const fiche = $derived(liste.find((m) => m.id === choisi) ?? null);
	const proches = $derived(fiche && niveau === 'phrases' ? voisins(phrases, fiche, 6) : []);
	const mesCompagnons = $derived(fiche && niveau === 'mots' ? compagnons(fiche, lesMots, choses, 8) : []);
	const motsDePhrase = $derived(fiche && niveau === 'phrases' ? [...new Set(formesDe(fiche.oc).map(cleDe))].map((k) => parCle.get(k)).filter(Boolean) : []);

	// la rosace : un point par mot, du plus ancien (au centre) au plus récent (au bord), à la couleur de son unité ;
	// ceux qui ne répondent pas à la recherche s'effacent
	const rangee = $derived([...liste].sort((a, b) => a.unitat - b.unitat));
	const points = $derived(rosace(rangee.length, 100));
	const taille = $derived(Math.min(3.2, (ecartMinimal(points.slice(0, 220)) || 6) * 0.42));
	const trouves = $derived(new Set(resultats.map((m) => m.id)));

	function remettreEnHaut() {
		limite = PAGE;
	}
	// Lecture seule : on lit la copie du carnet gardée dans le navigateur, sans lancer la
	// synchronisation du carnet (qui écrit dans le compte et peut vider la copie locale).
	async function prendreCarnet() {
		erreurCarnet = false;
		try {
			// relu à chaque fois : le carnet a pu bouger pendant qu'on regardait les jeux
			const regles = await import('#lib/carnet/regles.js');
			carnetReel = regles.relire(localStorage.getItem(CLE_CARNET));
			etatReel = regles.etatCarte;
			source = 'reel';
		} catch (e) {
			// mémoire du navigateur fermée ou module absent : on reste sur la simulation, et on le dit
			erreurCarnet = true;
			source = 'simule';
		}
		remettreEnHaut();
	}
	function prendreSimulation() {
		erreurCarnet = false;
		source = 'simule';
		remettreEnHaut();
	}
	function ouvrir(m) {
		choisi = m.id;
		jouer('toucher');
		// la fiche vient après toute la liste : on y amène le focus, pour que le lecteur d'écran l'annonce
		tick().then(() => ficheEl?.focus());
	}
	function fermer() {
		const id = choisi;
		choisi = null;
		// la ligne n'est pas toujours affichée (vue rosace, mot au-delà de la première page) : on retombe sur la recherche
		tick().then(() => (document.querySelector(`[data-id="${CSS.escape(id)}"]`) ?? document.getElementById('chercher-mot'))?.focus());
	}
	function changerNiveau(n) {
		niveau = n;
		choisi = null;
		remettreEnHaut();
	}
	/** Passer d'une fiche à l'autre : on remet les filtres à zéro pour que la cible soit dans la liste. */
	function aller(n, id) {
		niveau = n;
		requete = '';
		etat = 'tout';
		unitat = 0;
		remettreEnHaut();
		choisi = id;
		jouer('toucher');
		tick().then(() => ficheEl?.focus());
	}
	const versMot = (cle) => aller('mots', cle);
	const versPhrase = (id) => aller('phrases', id);
	/** Toucher la rosace : le point le plus proche de l'endroit touché s'ouvre (la liste dit la même chose, pour le clavier). */
	function toucherRosace(e) {
		const b = e.currentTarget.getBoundingClientRect();
		if (!b.width || !b.height) return;
		const x = ((e.clientX - b.left) / b.width) * 224 - 112;
		const y = ((e.clientY - b.top) / b.height) * 224 - 112;
		const i = plusProche(points, x, y, taille * 3 + 4);
		if (i >= 0 && trouves.has(rangee[i].id)) ouvrir(rangee[i]);
	}
	const effacer = () => {
		requete = '';
		etat = 'tout';
		unitat = 0;
		remettreEnHaut();
	};
</script>

<Cadre numero="02" titre="Bibliothèque des mots" sous="Tout ce qu'on a vu, retrouvable en deux touches" unitat={3} large>
	<div class="entete">
		<dl class="chiffres">
			<div><dt>{niveau === 'mots' ? 'Mots' : 'Phrases'}</dt><dd>{compte.total}</dd></div>
			<div><dt>Su</dt><dd>{compte.acquise}</dd></div>
			<div><dt>En cours</dt><dd>{compte['en-cours']}</dd></div>
			<div><dt>Pas vu</dt><dd>{compte.nouvelle}</dd></div>
		</dl>
		<fieldset class="sources">
			<legend>D'où vient l'état des mots</legend>
			<button type="button" class="pc pc-chip" aria-pressed={source === 'simule'} onclick={prendreSimulation}>Simulation</button>
			<button type="button" class="pc pc-chip" aria-pressed={source === 'reel'} onclick={prendreCarnet}>Mon carnet réel</button>
		</fieldset>
	</div>

	{#if erreurCarnet}
		<p class="note" role="alert">Le carnet de cet appareil ne se laisse pas lire. La simulation reste affichée.</p>
	{/if}
	{#if source === 'simule'}
		{#if choses.length}
			<label class="frontiere">
				<span>Dans la simulation, j'en suis à l'unité <b>{frontiere}</b> sur {maxUnite}</span>
				<input type="range" min="1" max={maxUnite} step="1" bind:value={frontiere} oninput={remettreEnHaut} />
			</label>
		{/if}
	{:else}
		<p class="note">Lu dans le carnet gardé sur cet appareil. Rien n'y est écrit d'ici, et rien n'est envoyé à ton compte. Un carnet vide montre tous les mots « Pas vu ».</p>
	{/if}

	<div class="barre">
		<label class="sr" for="chercher-mot">Chercher un mot, en occitan ou en français</label>
		<input id="chercher-mot" type="search" placeholder="Chercher : « cossi », « maison », « fenestra »…" autocomplete="off" autocapitalize="off" spellcheck="false" bind:value={requete} oninput={remettreEnHaut} />
		<div class="filtres">
			<fieldset>
				<legend>Afficher</legend>
				<button type="button" class="pc pc-chip" aria-pressed={niveau === 'mots'} onclick={() => changerNiveau('mots')}>Mots ({lesMots.length})</button>
				<button type="button" class="pc pc-chip" aria-pressed={niveau === 'phrases'} onclick={() => changerNiveau('phrases')}>Phrases ({phrases.length})</button>
			</fieldset>
			<fieldset>
				<legend>État</legend>
				<button type="button" class="pc pc-chip" aria-pressed={etat === 'tout'} onclick={() => ((etat = 'tout'), remettreEnHaut())}>Tous</button>
				{#each ETATS as e (e)}
					<button type="button" class="pc pc-chip" aria-pressed={etat === e} onclick={() => ((etat = e), remettreEnHaut())}>{LIBELLES[e]}</button>
				{/each}
			</fieldset>
			<label class="unite">
				<span>Unité</span>
				<select bind:value={unitat} onchange={remettreEnHaut}>
					<option value={0}>Toutes</option>
					{#each unites as u (u)}<option value={u}>{u}</option>{/each}
				</select>
			</label>
			<fieldset>
				<legend>Vue</legend>
				<button type="button" class="pc pc-chip" aria-pressed={vue === 'liste'} onclick={() => (vue = 'liste')}>Liste</button>
				<button type="button" class="pc pc-chip" aria-pressed={vue === 'rosace'} onclick={() => (vue = 'rosace')}>Rosace</button>
			</fieldset>
		</div>
		<p class="nombre" role="status" aria-live="polite">
			{resultats.length} {niveau === 'mots' ? 'mot' : 'phrase'}{resultats.length > 1 ? 's' : ''}
			{#if requete || etat !== 'tout' || unitat}· <button type="button" class="lien" onclick={effacer}>Tout afficher</button>{/if}
		</p>
	</div>

	{#if !choses.length}
		<p class="vide">Chargement des mots…</p>
	{:else}
		<div class="corps" class:avec-fiche={fiche}>
			<div class="principal">
				{#if vue === 'liste'}
					{#if !resultats.length}
						<p class="vide">{niveau === 'mots' ? 'Aucun mot' : 'Aucune phrase'} ne répond à « {requete} ». On cherche sans tenir compte des accents ni des majuscules, en occitan comme en français.{#if niveau === 'mots'} Un mot que le cours ne traduit pas seul se cherche en occitan.{/if}</p>
					{:else}
						<ul class="liste">
							{#each visibles as m (m.id)}
								<li>
									<button type="button" class="ligne" data-id={m.id} class:ouvert={choisi === m.id} aria-pressed={choisi === m.id} onclick={() => ouvrir(m)}>
										<span class="repere {m.etat}" aria-hidden="true"></span>
										<span class="textes">
											<span class="oc" lang="oc">{#each surligner(m.oc, requete) as s, i (i)}{#if s.ok}<mark>{s.texte}</mark>{:else}{s.texte}{/if}{/each}</span>
											{#if m.fr}
												<span class="fr">{#each surligner(m.fr, requete) as s, i (i)}{#if s.ok}<mark>{s.texte}</mark>{:else}{s.texte}{/if}{/each}</span>
											{:else}
												<span class="fr">vu dans {m.nb} phrase{m.nb > 1 ? 's' : ''}</span>
											{/if}
										</span>
										<span class="etat">{LIBELLES[m.etat]}</span>
									</button>
								</li>
							{/each}
						</ul>
						{#if resultats.length > visibles.length}
							<button type="button" class="pc pc-2 suite" onclick={() => (limite += PAGE)}>Voir {Math.min(PAGE, resultats.length - visibles.length)} {niveau === 'mots' ? 'mots' : 'phrases'} de plus</button>
						{/if}
					{/if}
				{:else}
					<figure class="rosace">
						<!-- la liste dit la même chose : la rosace est un coup d'œil, pas un outil de lecture -->
						<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
						<svg viewBox="-112 -112 224 224" aria-hidden="true" class="cliquable" onclick={toucherRosace}>
							{#each rangee as m, i (m.id)}
								<circle cx={points[i].x} cy={points[i].y} r={taille} class="pt {m.etat}" class:eteint={!trouves.has(m.id)} class:choisi={choisi === m.id} style:--c={colorUnitat(m.unitat)} style:--i={Math.min(i, 260)} />
							{/each}
						</svg>
						<figcaption>
							Un point par {niveau === 'mots' ? 'mot' : 'phrase'}, du plus ancien (au centre) au plus récent (au bord), rangés comme les graines d'un tournesol. Chaque unité a sa couleur. Touche un point pour ouvrir sa fiche.
							<span class="legende"><i class="repere acquise"></i> su <i class="repere en-cours"></i> en cours <i class="repere nouvelle"></i> pas vu</span>
							<span class="legende">
								{#each unites as u (u)}<i class="unite-pastille" style:background={colorUnitat(u)}></i>{u}{/each} : les unités
							</span>
							La liste (bouton « Liste » de la rubrique « Vue ») dit la même chose avec des mots : la rosace est un coup d'œil, pas un outil de lecture.
						</figcaption>
					</figure>
				{/if}
			</div>

			{#if fiche}
				<aside class="fiche" aria-label={niveau === 'mots' ? 'Fiche du mot' : 'Fiche de la phrase'} tabindex="-1" bind:this={ficheEl}>
					<button type="button" class="ferme" onclick={fermer} aria-label="Fermer la fiche">Fermer</button>
					{#if niveau === 'mots'}
						<p class="etiquette">Mot · unité{fiche.unitats.length > 1 ? 's' : ''} {fiche.unitats.join(', ')}</p>
						<p class="grand" lang="oc">{fiche.oc}</p>
						{#if fiche.fr}
							<p class="trad">{fiche.fr}</p>
						{:else}
							<p class="trad discret">Le cours ne le traduit pas seul : son sens se lit dans ses phrases.</p>
						{/if}
						<p class="statut"><span class="repere {fiche.etat}" aria-hidden="true"></span> {LIBELLES[fiche.etat]}</p>
						<p class="etiquette">Vu dans {fiche.nb} phrase{fiche.nb > 1 ? 's' : ''}</p>
						<ul class="phrases">
							{#each phrasesDuMot(fiche, phrases) as p (p.id)}
								<li>
									<button type="button" class="lien phrase" onclick={() => versPhrase(p.id)}>
										<span class="repere {p.etat}" aria-hidden="true"></span>
										<span class="textes">
											<span lang="oc">{#each surlignerMot(p.oc, fiche.cle) as s, i (i)}{#if s.ok}<mark>{s.texte}</mark>{:else}{s.texte}{/if}{/each}</span>
											<span class="fr">{p.fr}</span>
										</span>
									</button>
								</li>
							{/each}
						</ul>
						{#if mesCompagnons.length}
							<p class="etiquette">Mots qu'on croise avec lui</p>
							<ul class="chips">
								{#each mesCompagnons as c (c.cle)}<li><button type="button" class="lien" lang="oc" onclick={() => versMot(c.cle)}>{c.forme}</button></li>{/each}
							</ul>
						{/if}
						<ApercuCongres terme={fiche.cle} />
					{:else}
						<p class="etiquette">{intitule(fiche.modul)} · module {fiche.modul}</p>
						<p class="grand" lang="oc">{fiche.oc}</p>
						<p class="trad">{fiche.fr}</p>
						<p class="statut"><span class="repere {fiche.etat}" aria-hidden="true"></span> {LIBELLES[fiche.etat]}</p>
						{#if motsDePhrase.length}
							<p class="etiquette">Les mots de cette phrase</p>
							<ul class="chips">
								{#each motsDePhrase as w (w.cle)}<li><button type="button" class="lien" lang="oc" onclick={() => versMot(w.cle)}>{w.forme}</button></li>{/each}
							</ul>
						{/if}
						{#if proches.length}
							<p class="etiquette">Appris dans le même module</p>
							<ul class="proches">
								{#each proches as p (p.id)}
									<li><button type="button" class="lien" onclick={() => ouvrir(p)}><span lang="oc">{p.oc}</span> · {p.fr}</button></li>
								{/each}
							</ul>
						{/if}
					{/if}
					<p class="suite-fiche">À venir dans la fiche : le son du mot et un bouton « Réviser ce mot ».</p>
				</aside>
			{/if}
		</div>
	{/if}
	<p class="merci">Merci à lo Congrès : ses dictionnaires et ses outils servent à contrôler l'occitan du cours.</p>
</Cadre>

<style>
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	.entete {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.8rem 1.6rem;
	}
	.chiffres {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 1.6rem;
		margin: 0;
	}
	.chiffres dt {
		font-size: 0.82rem;
		color: var(--t-tinta-2);
	}
	.chiffres dd {
		margin: 0;
		font-family: var(--font-heading);
		font-size: 1.7rem;
		line-height: 1.15;
	}
	fieldset {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.45rem;
		margin: 0;
		padding: 0;
		border: 0;
	}
	legend {
		float: left;
		margin-right: 0.3rem;
		padding: 0;
		font-size: 0.88rem;
		color: var(--t-tinta-2);
	}
	.frontiere {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
		max-width: 26rem;
		margin-top: 0.9rem;
		font-size: 0.92rem;
	}
	.frontiere input {
		width: 100%;
		min-height: 24px;
		accent-color: var(--t-aur, #9c5611);
	}
	.note {
		margin: 0.9rem 0 0;
		font-size: 0.92rem;
		color: var(--t-tinta-2);
	}
	.barre {
		display: flex;
		flex-direction: column;
		gap: 0.7rem;
		margin-top: 1rem;
		padding-top: 1rem;
		border-top: 1px solid var(--t-linha);
	}
	input[type='search'] {
		width: 100%;
		min-height: 48px;
		padding: 0.55rem 0.9rem;
		border: 1px solid var(--t-tinta-2);
		border-radius: 12px;
		font: 1.05rem var(--font-body);
		color: inherit;
		background: transparent;
	}
	input[type='search']:focus-visible,
	select:focus-visible,
	.frontiere input:focus-visible {
		outline: 3px solid var(--t-aur-clar, #ffd98a);
		outline-offset: 2px;
	}
	.filtres {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem 1.4rem;
	}
	.unite {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.88rem;
		color: var(--t-tinta-2);
	}
	select {
		min-height: 38px;
		padding: 0.3rem 0.5rem;
		border: 1px solid var(--t-tinta-2);
		border-radius: 8px;
		font: 0.95rem var(--font-body);
		color: var(--t-tinta);
		background: var(--t-fons);
	}
	.nombre {
		margin: 0;
		font-size: 0.9rem;
		color: var(--t-tinta-2);
	}
	.lien {
		min-height: 24px;
		padding: 0.15rem 0;
		border: 0;
		background: none;
		font: inherit;
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 0.2em;
		cursor: pointer;
	}
	.lien:focus-visible,
	.ligne:focus-visible,
	.ferme:focus-visible {
		outline: 3px solid var(--t-aur-clar, #ffd98a);
		outline-offset: 2px;
	}
	.vide {
		margin: 1.4rem 0;
		color: var(--t-tinta-2);
	}
	.corps {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 1.2rem;
		margin-top: 0.8rem;
	}
	@media (min-width: 52rem) {
		.corps.avec-fiche {
			grid-template-columns: minmax(0, 1fr) 17rem;
		}
	}
	.liste {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(17rem, 1fr));
		gap: 0 1.2rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.ligne {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		width: 100%;
		min-height: 48px;
		padding: 0.4rem 0.2rem;
		border: 0;
		border-bottom: 1px solid var(--t-linha);
		font: inherit;
		color: inherit;
		text-align: left;
		background: transparent;
		cursor: pointer;
	}
	.ligne:hover,
	.ligne.ouvert {
		background: color-mix(in srgb, var(--t-tinta) 6%, transparent);
	}
	.textes {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
	}
	.oc {
		font-weight: 700;
	}
	.fr {
		font-size: 0.88rem;
		color: var(--t-tinta-2);
	}
	/* le surlignage garde le texte plein : sur le gris, il passerait sous 4,5:1 */
	.fr mark {
		color: var(--t-tinta);
	}
	.etat {
		flex: none;
		font-size: 0.8rem;
		color: var(--t-tinta-2);
	}
	mark {
		color: inherit;
		background: color-mix(in srgb, var(--t-aur, #9c5611) 38%, transparent);
		border-radius: 3px;
	}
	/* le repère d'état : plein = su, demi = en cours, creux = pas vu (jamais la couleur seule) */
	.repere {
		display: inline-block;
		flex: none;
		width: 0.8rem;
		height: 0.8rem;
		border: 1.5px solid var(--t-tinta);
		border-radius: 50%;
		vertical-align: -0.1em;
	}
	.repere.acquise {
		background: var(--t-tinta);
	}
	.repere.en-cours {
		background: linear-gradient(90deg, var(--t-tinta) 50%, transparent 50%);
	}
	.repere.nouvelle {
		border-color: var(--t-tinta-2);
	}
	.suite {
		margin-top: 0.9rem;
	}
	.rosace {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.7rem;
		margin: 0;
	}
	.rosace svg {
		width: min(100%, 26rem);
		height: auto;
	}
	.cliquable {
		cursor: pointer;
	}
	/* un point = un mot, à la couleur de son unité ; plein = su, demi = en cours, vide = pas vu */
	.pt {
		fill: none;
		stroke: var(--c, var(--t-tinta-2));
		stroke-width: 0.7;
		transition: opacity 0.2s;
		/* la rosace pousse du centre vers le bord, calmement (animation retirée si on le demande) */
		transform-box: fill-box;
		transform-origin: center;
		animation: pousse 0.6s ease-out backwards;
		animation-delay: calc(var(--i, 0) * 5ms);
	}
	.pt.acquise {
		fill: var(--c, var(--t-tinta));
	}
	.pt.en-cours {
		fill: color-mix(in srgb, var(--c, var(--t-tinta)) 38%, transparent);
	}
	.pt.eteint {
		opacity: 0.12;
	}
	.pt.choisi {
		stroke: var(--t-tinta);
		stroke-width: 1.8;
	}
	@keyframes pousse {
		from {
			transform: scale(0);
		}
	}
	.unite-pastille {
		display: inline-block;
		width: 0.8rem;
		height: 0.8rem;
		margin: 0 0.15rem 0 0.5rem;
		border-radius: 3px;
		vertical-align: -0.1em;
	}
	.unite-pastille:first-child {
		margin-left: 0;
	}
	.rosace figcaption {
		max-width: 34rem;
		font-size: 0.88rem;
		color: var(--t-tinta-2);
	}
	.legende {
		display: block;
		margin: 0.4rem 0;
	}
	.legende i {
		margin: 0 0.2rem 0 0.6rem;
	}
	.legende i:first-child {
		margin-left: 0;
	}
	.fiche {
		align-self: start;
		padding: 0.9rem 0 0.2rem;
		border-top: 1px solid var(--t-linha);
	}
	@media (min-width: 52rem) {
		.fiche {
			padding: 0 0 0 1.1rem;
			border-top: 0;
			border-left: 1px solid var(--t-linha);
		}
	}
	.ferme {
		float: right;
		min-height: 32px;
		padding: 0.2rem 0.5rem;
		border: 1px solid var(--t-linha);
		border-radius: 8px;
		font: 0.85rem var(--font-body);
		color: inherit;
		background: transparent;
		cursor: pointer;
	}
	.etiquette {
		margin: 0.6rem 0 0.2rem;
		font-size: 0.85rem;
		color: var(--t-tinta-2);
	}
	.grand {
		margin: 0.2rem 0 0;
		font-family: var(--font-heading);
		font-size: 2rem;
		line-height: 1.1;
	}
	.trad {
		margin: 0.2rem 0 0.5rem;
		font-weight: 700;
	}
	.statut {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin: 0;
	}
	.proches {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.suite-fiche {
		margin: 0.9rem 0 0;
		font-size: 0.85rem;
		font-style: italic;
		color: var(--t-tinta-2);
	}
	.trad.discret {
		font-weight: 400;
		font-size: 0.92rem;
		color: var(--t-tinta-2);
	}
	.phrases,
	.chips {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 0.1rem 0.9rem;
	}
	.lien.phrase {
		display: flex;
		align-items: flex-start;
		gap: 0.5rem;
		width: 100%;
		min-height: 44px;
		padding: 0.4rem 0;
		border-bottom: 1px solid var(--t-linha);
		text-align: left;
		text-decoration: none;
	}
	.lien.phrase .repere {
		margin-top: 0.3rem;
	}
	.merci {
		margin: 1.2rem 0 0;
		font-size: 0.85rem;
		color: var(--t-tinta-2);
	}
	/* au doigt : cibles de 44 px, comme la charte le demande sur téléphone */
	@media (pointer: coarse) {
		.lien,
		.ferme {
			min-height: 44px;
		}
		.chips .lien {
			display: inline-flex;
			align-items: center;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.pt {
			transition: none;
			animation: none;
		}
	}
</style>
