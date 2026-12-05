<script>
	// La séance de révision à la Anki, vivante (maquette « Réviser et jouer »,
	// 2026-12-05). Vrai moteur FSRS (ts-fsrs, celui du carnet), vrais mots du
	// module 1, un temps simulé : on avance l'horloge pour voir les cartes revenir.
	// Rien n'est gardé, le vrai carnet n'est pas touché.
	//
	// Deux façons de noter, à comparer :
	// - « À la Anki » : on retourne la carte, on se note soi-même (quatre boutons,
	//   le délai écrit dessous) ;
	// - « Auto » : l'exercice se corrige seul, la note en est déduite (exact ou
	//   non, vitesse, coup de pouce) et on peut la changer avant de continuer.
	import { onMount, tick } from 'svelte';
	import Cadre from './Cadre.svelte';
	import { normaliser } from './recherche.js';
	import {
		ajouter,
		apercu,
		dues,
		estTetu,
		formaterDelai,
		JOURS,
		MINUTES,
		noter,
		noteDepuis,
		nouvelleCarte,
		prevision,
		prochaineEcheance,
		RYTHMES,
		State
	} from './seance.js';
	import { jouer, jouerSerie } from './sons.svelte.js';
	import { chargerChoses } from './donnees.js';
	import { barrejar } from '#lib/gabarits/barrejar.js';

	const NOTES = { 1: 'À revoir', 2: 'Difficile', 3: 'Bien', 4: 'Facile' };

	let choses = $state.raw([]);
	let paquet = $state.raw({});
	let maintenant = $state.raw(new Date());
	let rythme = $state('equilibre');
	let mode = $state('auto');
	let etape = $state('question');
	/** @type {string | null} */
	let choisi = $state(null);
	let saisie = $state('');
	let aide = $state(false);
	/** @type {boolean | null} */
	let juste = $state(null);
	/** @type {1 | 2 | 3 | 4 | null} */
	let noteSel = $state(null);
	// la série ne s'affiche pas (« ni score, ni série » dans le Carnet du jour du parcours) : elle ne sert qu'à faire monter la note du son de réussite
	let serie = $state(0);
	/** ce qu'annonce la zone vocale après chaque réponse */
	let annonce = $state('');
	/** @type {HTMLElement | undefined} */
	let notesEl = $state();
	let vues = $state(0);
	let reussies = $state(0);
	let journal = $state.raw([]);
	const minuteurs = new Set();
	let zone = $state();

	onMount(async () => {
		const { choses: toutes } = await chargerChoses();
		const vus = new Set();
		const huit = toutes.filter((c) => c.modul.startsWith('1-') && c.oc.length <= 22 && c.fr.length <= 46 && !c.oc.includes('·') && !vus.has(c.fr) && vus.add(c.fr)).slice(0, 8);
		choses = huit;
		recommencer(false);
	});

	function recommencer(focaliser = true) {
		const t0 = new Date();
		maintenant = t0;
		paquet = Object.fromEntries(choses.map((c) => [c.id, nouvelleCarte(t0)]));
		serie = vues = reussies = 0;
		journal = [];
		reinitialiser(focaliser);
	}

	// focaliser : seulement après un geste de la personne, jamais au chargement (la page sauterait ici)
	function reinitialiser(focaliser = true) {
		etape = 'question';
		choisi = null;
		saisie = '';
		aide = false;
		juste = null;
		noteSel = null;
		annonce = '';
		if (focaliser) tick().then(() => zone?.focus({ preventScroll: true }));
	}

	const retention = $derived(RYTHMES[rythme].retention);
	const file = $derived(dues(paquet, maintenant));
	const courante = $derived(file[0]);
	const mot = $derived(choses.find((c) => c.id === courante));
	const carte = $derived(courante ? paquet[courante] : null);
	const face = $derived(mode === 'anki' ? 'retourner' : carte?.state === State.Review ? 'produis' : 'reconnais');
	const delais = $derived(carte ? apercu(carte, maintenant, retention) : null);
	const suite = $derived(prochaineEcheance(paquet));
	const barres = $derived(prevision(paquet, maintenant, 14));
	const maxBarre = $derived(Math.max(1, ...barres));
	const options = $derived.by(() => {
		if (!mot) return [];
		const autres = choses.filter((c) => c.id !== mot.id).map((c) => c.fr);
		const graine = [...mot.id].reduce((s, ch) => s + ch.charCodeAt(0), 0) + vues;
		return barrejar([mot.fr, ...barrejar(autres, graine).slice(0, 3)], graine + 3);
	});

	function trace(texte) {
		journal = [texte, ...journal].slice(0, 5);
	}

	// après une réponse, le focus passe aux notes (le bouton cliqué vient de se désactiver) et la zone vocale dit le verdict
	function versLesNotes() {
		tick().then(() => /** @type {HTMLElement | null | undefined} */ (notesEl?.querySelector('button.choisie') ?? notesEl?.querySelector('button'))?.focus({ preventScroll: true }));
	}

	// la vitesse n'entre pas dans la note : en A1, pas de chrono (catalogue des exercices)
	function finirQuestion() {
		etape = 'reponse';
		vues += 1;
		if (juste) {
			reussies += 1;
			serie += 1;
			jouerSerie(serie);
		} else {
			serie = 0;
			jouer('faute');
		}
		noteSel = noteDepuis({ juste, ms: 0, aide, production: face === 'produis', avecVitesse: false });
		annonce = `${juste ? 'Juste' : 'Pas tout à fait'}. ${mot.oc} veut dire ${mot.fr}. Note proposée : ${NOTES[noteSel]}.`;
		versLesNotes();
	}
	function repondreQcm(option) {
		if (etape !== 'question') return;
		choisi = option;
		juste = option === mot.fr;
		finirQuestion();
	}
	function repondreEcrit(e) {
		e.preventDefault();
		if (etape !== 'question' || !saisie.trim()) return;
		juste = normaliser(saisie) === normaliser(mot.oc);
		finirQuestion();
	}
	function retourner() {
		etape = 'reponse';
		jouer('retourner');
		annonce = `Réponse : ${mot.fr}. Choisis une note.`;
		versLesNotes();
	}
	function indice() {
		aide = true;
		jouer('toucher');
	}
	function noteCliquee(n) {
		noteSel = n;
		if (mode === 'anki') continuer();
		else jouer(`note-${n}`);
	}
	function continuer() {
		if (!noteSel || !carte) return;
		const avant = carte.state;
		const apres = noter(carte, noteSel, maintenant, retention);
		paquet = { ...paquet, [courante]: apres };
		if (mode === 'anki') jouer(`note-${noteSel}`);
		if (apres.state === State.Review && avant !== State.Review) {
			const t = setTimeout(() => (minuteurs.delete(t), jouer('acquis')), 180);
			minuteurs.add(t);
		}
		trace(`${mot.oc} · ${NOTES[noteSel]} · reviendra dans ${formaterDelai(apres.due.getTime() - maintenant.getTime())}`);
		reinitialiser();
	}
	function avancer(duree) {
		maintenant = ajouter(maintenant, duree);
		jouer('glisser');
		reinitialiser();
	}
	function simulerOublis() {
		paquet = { ...paquet, [courante]: { ...carte, lapses: 3 } };
	}
	function changerMode(m) {
		mode = m;
		reinitialiser(false);
	}

	$effect(() => () => minuteurs.forEach(clearTimeout));

	const heure = $derived(maintenant.toLocaleString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }));
	const motsAcquis = $derived(Object.values(paquet).filter((c) => c.state === State.Review).length);
</script>

<Cadre numero="01" titre="Séance du jour" sous="Les cartes à revoir, une à la fois" large>
	<p class="sr" role="status" aria-live="polite">{annonce}</p>
	<div class="reglages">
		<fieldset class="groupe">
			<legend>Façon de noter</legend>
			<button type="button" class="pc pc-chip" aria-pressed={mode === 'anki'} onclick={() => changerMode('anki')}>À la Anki</button>
			<button type="button" class="pc pc-chip" aria-pressed={mode === 'auto'} onclick={() => changerMode('auto')}>Auto, corrigée</button>
		</fieldset>
		<fieldset class="groupe">
			<legend>Rythme</legend>
			{#each Object.entries(RYTHMES) as [cle, r] (cle)}
				<button type="button" class="pc pc-chip" aria-pressed={rythme === cle} title={r.phrase} onclick={() => ((rythme = cle), reinitialiser(false))}>{r.nom}</button>
			{/each}
		</fieldset>
	</div>
	<p class="rythme-phrase">{RYTHMES[rythme].nom} : {RYTHMES[rythme].phrase}. Part de mots qu'on veut garder en tête : {Math.round(retention * 100)} %.</p>

	{#if !choses.length}
		<p class="vide">Chargement des mots du module 1…</p>
	{:else}
		<div class="scene" bind:this={zone} tabindex="-1">
			<p class="horloge">Horloge de la maquette : <b>{heure}</b> · à revoir maintenant : <b>{file.length}</b> sur {choses.length}</p>

			{#if !mot}
				<div class="repos" role="status">
					<p class="grand">Rien à revoir pour l'instant.</p>
					<p>
						{#if suite}Prochaine carte dans <b>{formaterDelai(suite.getTime() - maintenant.getTime())}</b>.{/if}
						Dans le vrai site, ce moment est une fin de séance, sans retard à rattraper : tu pars, elles reviendront quand il le faudra.
					</p>
					<div class="rang">
						<button type="button" class="pc" onclick={() => avancer(MINUTES(10))}>Avancer de 10 min</button>
						<button type="button" class="pc pc-2" onclick={() => avancer(JOURS(1))}>Avancer d'un jour</button>
					</div>
				</div>
			{:else}
				<article class="carte" aria-labelledby="enonce">
					<p class="etiquette">
						{#if face === 'retourner'}Carte retournable{:else if face === 'produis'}Je produis{:else}Je reconnais{/if}
						· {carte.state === State.New ? 'nouvelle' : carte.state === State.Review ? 'en mémoire longue' : 'en apprentissage'}
						{#if estTetu(carte)}· <b class="tetu">mot têtu</b>{/if}
					</p>

					{#if face === 'produis'}
						<h4 id="enonce" class="enonce"><span class="fr">{mot.fr}</span></h4>
						<p class="consigne">Écris-le en occitan. Les accents ne comptent pas, on les montre après.</p>
						<form class="ecrire" onsubmit={repondreEcrit}>
							<label class="sr" for="saisie-seance">Ta réponse en occitan</label>
							<input id="saisie-seance" type="text" lang="oc" autocomplete="off" autocapitalize="off" spellcheck="false" bind:value={saisie} disabled={etape !== 'question'} />
							{#if etape === 'question'}
								<button type="button" class="pc pc-2" onclick={indice} disabled={aide}>Un indice</button>
								<button type="submit" class="pc" disabled={!saisie.trim()}>Vérifier</button>
							{/if}
						</form>
						{#if aide && etape === 'question'}<p class="indice" lang="oc">{mot.oc.slice(0, 2)}…</p>{/if}
					{:else}
						<h4 id="enonce" class="enonce"><span lang="oc">{mot.oc}</span></h4>
						{#if face === 'reconnais'}
							<p class="consigne">Que veut dire ce mot ?</p>
							<div class="options">
								{#each options as o (o)}
									<button
										type="button"
										class="pc pc-rep"
										class:est-bon={etape === 'reponse' && o === mot.fr}
										class:est-faux={etape === 'reponse' && o === choisi && o !== mot.fr}
										disabled={etape !== 'question'}
										onclick={() => repondreQcm(o)}>{o}</button
									>
								{/each}
							</div>
						{:else if etape === 'question'}
							<button type="button" class="pc" onclick={retourner}>Montrer la réponse</button>
						{:else}
							<p class="reponse">{mot.fr}</p>
						{/if}
					{/if}

					{#if etape === 'reponse'}
						<div class="retour">
							{#if face !== 'retourner'}
								<p class="verdict" class:bon={juste}>
									{juste ? 'Juste.' : 'Pas tout à fait.'}
									{#if face === 'produis'}
										<span lang="oc" class="corrige">{mot.oc}</span>
									{:else}
										<span lang="oc">{mot.oc}</span> veut dire « {mot.fr} ».
									{/if}
								</p>
								<p class="deduit">
									Note déduite : <b>{noteSel ? NOTES[noteSel] : ''}</b>
									({juste ? `juste${aide ? ', avec un indice' : ''}` : 'raté'}{face !== 'produis' && juste ? ' ; à quatre choix, jamais « Facile »' : ''} ; la vitesse ne compte pas). Tu peux la changer.
								</p>
							{:else}
								<p class="deduit">Comment c'était ? Le délai de chaque note est écrit dessous.</p>
							{/if}
							<div class="notes" role="group" aria-label="Note de la carte" bind:this={notesEl}>
								{#each [1, 2, 3, 4] as n (n)}
									<button type="button" class="note" class:choisie={noteSel === n} aria-pressed={noteSel === n} onclick={() => noteCliquee(n)}>
										<span class="nom">{NOTES[n]}</span>
										<span class="delai">{formaterDelai(delais?.[n].delai ?? 0)}</span>
									</button>
								{/each}
							</div>
							{#if mode === 'auto'}
								<button type="button" class="pc pc-grand continuer" disabled={!noteSel} onclick={continuer}>Continuer</button>
							{/if}
						</div>
					{/if}

					{#if estTetu(carte)}
						<details class="tetu-bloc" open>
							<summary>Ce mot résiste : on change la façon de le voir</summary>
							<p>
								Anki repère ce genre de carte après plusieurs oublis. Ici, on ne répète pas la même chose : on propose trois autres entrées, et si un mot voisin le brouille, on le met en pause le temps de bien fixer celui-ci.
							</p>
							<ul>
								<li>Le dessin du mot (les 264 dessins de Remira)</li>
								<li>Une phrase du dialogue où il se trouve</li>
								<li>Une image de ton choix, ou une astuce que tu écris</li>
							</ul>
						</details>
					{/if}
				</article>
			{/if}
		</div>

		<div class="bas">
			<figure class="prevision">
				<figcaption>À revoir ces 14 prochains jours</figcaption>
				<svg viewBox="0 0 280 70" role="img" aria-label="Nombre de cartes à revoir, jour après jour, sur 14 jours : {barres.join(', ')}">
					{#each barres as n, i (i)}
						<rect x={i * 20 + 3} y={60 - (n / maxBarre) * 52} width="14" height={Math.max(n ? 2 : 0, (n / maxBarre) * 52)} class:auj={i === 0} />
					{/each}
					<line x1="0" x2="280" y1="60.5" y2="60.5" />
					<text x="3" y="69">auj.</text>
					<text x="143" y="69">+7 j</text>
					<text x="263" y="69" text-anchor="end">+14 j</text>
				</svg>
			</figure>
			<dl class="chiffres">
				<div><dt>Mots en mémoire longue</dt><dd>{motsAcquis} / {choses.length}</dd></div>
				<div><dt>Réponses justes</dt><dd>{reussies} / {vues}</dd></div>
				<div><dt>Cartes revues</dt><dd>{vues}</dd></div>
			</dl>
		</div>

		{#if journal.length}
			<ol class="journal" aria-label="Dernières notes">
				{#each journal as l, i (i + l)}<li>{l}</li>{/each}
			</ol>
		{/if}
	{/if}

	<div class="outils">
		<span class="outils-titre">Outils de la maquette :</span>
		<button type="button" class="lien" onclick={() => avancer(MINUTES(10))}>+10 min</button>
		<button type="button" class="lien" onclick={() => avancer(JOURS(1))}>+1 jour</button>
		<button type="button" class="lien" onclick={simulerOublis} disabled={!carte}>Simuler 3 oublis sur ce mot</button>
		<button type="button" class="lien" onclick={() => recommencer()}>Tout recommencer</button>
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
	.reglages {
		display: flex;
		flex-wrap: wrap;
		gap: 0.8rem 1.6rem;
	}
	.groupe {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
		margin: 0;
		padding: 0;
		border: 0;
	}
	.groupe legend {
		float: left;
		margin-right: 0.3rem;
		padding: 0;
		font-size: 0.92rem;
		color: var(--t-tinta-2);
	}
	.rythme-phrase {
		margin: 0.6rem 0 0;
		font-size: 0.92rem;
		color: var(--t-tinta-2);
	}
	.vide {
		margin: 1.5rem 0;
		color: var(--t-tinta-2);
	}
	.scene {
		margin-top: 1rem;
		outline: none;
	}
	.horloge {
		margin: 0 0 0.8rem;
		font-size: 0.92rem;
		color: var(--t-tinta-2);
	}
	.carte {
		display: flex;
		flex-direction: column;
		gap: 0.7rem;
		padding: 1.2rem 1.2rem 1.3rem;
		border-top: 1px solid var(--t-linha);
		border-bottom: 1px solid var(--t-linha);
	}
	.etiquette {
		margin: 0;
		font-size: 0.88rem;
		color: var(--t-tinta-2);
	}
	.tetu {
		color: var(--t-tinta);
		text-decoration: underline dotted;
		text-underline-offset: 3px;
	}
	.enonce {
		margin: 0;
		font-family: var(--font-heading);
		font-weight: 400;
		font-size: clamp(1.8rem, 5vw, 2.6rem);
		line-height: 1.1;
	}
	.enonce .fr {
		font-family: var(--font-body);
		font-size: 1.5rem;
		font-weight: 700;
	}
	.consigne {
		margin: 0;
		color: var(--t-tinta-2);
	}
	.options {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
		gap: 0.6rem;
		padding: 0.2rem 0.3rem 0.5rem;
	}
	/* une fois répondu : la bonne et la choisie restent pleines (comme dans les exercices du site), les autres pâlissent */
	.options .pc-rep.est-bon:disabled,
	.options .pc-rep.est-faux:disabled {
		opacity: 1;
		cursor: default;
	}
	.ecrire {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
		align-items: center;
	}
	.ecrire input {
		flex: 1 1 12rem;
		min-height: 44px;
		padding: 0.5rem 0.8rem;
		border: 1px solid var(--t-tinta-2);
		border-radius: 10px;
		font: 1.1rem var(--font-body);
		color: inherit;
		background: transparent;
	}
	.indice {
		margin: 0;
		font-style: italic;
	}
	.reponse {
		margin: 0;
		font-size: 1.3rem;
		font-weight: 700;
	}
	.retour {
		display: flex;
		flex-direction: column;
		gap: 0.7rem;
		padding-top: 0.4rem;
	}
	.verdict {
		margin: 0;
		font-weight: 700;
	}
	/* « Juste » s'écrit en toutes lettres : la couleur n'est pas seule à le dire */
	.verdict.bon {
		color: var(--t-tinta);
	}
	.corrige {
		font-size: 1.15rem;
	}
	.deduit {
		margin: 0;
		font-size: 0.92rem;
		color: var(--t-tinta-2);
	}
	.notes {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 0.5rem;
	}
	.note {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.15rem;
		min-height: 52px;
		padding: 0.45rem 0.3rem;
		border: 1px solid var(--t-linha);
		border-radius: 10px;
		font: inherit;
		color: inherit;
		background: transparent;
		cursor: pointer;
	}
	.note .nom {
		font-weight: 700;
		font-size: 0.92rem;
	}
	.note .delai {
		font-size: 0.82rem;
		color: var(--t-tinta-2);
	}
	.note.choisie {
		border-color: var(--t-aur, #9c5611);
		box-shadow: inset 0 0 0 2px var(--t-aur, #9c5611);
	}
	.note:hover {
		background: color-mix(in srgb, var(--t-tinta) 6%, transparent);
	}
	.note:focus-visible,
	.lien:focus-visible,
	.ecrire input:focus-visible {
		outline: 3px solid var(--t-aur-clar, #ffd98a);
		outline-offset: 2px;
	}
	.continuer {
		align-self: flex-start;
	}
	.repos {
		padding: 1.4rem 0.2rem;
	}
	.repos .grand {
		margin: 0 0 0.4rem;
		font-family: var(--font-body);
		font-weight: 700;
		font-size: 1.7rem;
	}
	.rang {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
		margin-top: 0.8rem;
	}
	.tetu-bloc {
		margin-top: 0.4rem;
		padding-top: 0.7rem;
		border-top: 1px solid var(--t-linha);
		font-size: 0.92rem;
	}
	.tetu-bloc summary {
		font-weight: 700;
		cursor: pointer;
	}
	.tetu-bloc ul {
		margin: 0.4rem 0 0;
		padding-left: 1.1rem;
	}
	.bas {
		display: flex;
		flex-wrap: wrap;
		gap: 1.2rem 2rem;
		align-items: flex-end;
		margin-top: 1.1rem;
	}
	.prevision {
		margin: 0;
		flex: 1 1 16rem;
		max-width: 22rem;
	}
	.prevision figcaption {
		font-size: 0.88rem;
		color: var(--t-tinta-2);
	}
	.prevision svg {
		display: block;
		width: 100%;
		margin-top: 0.3rem;
	}
	.prevision rect {
		fill: var(--t-tinta-2);
		opacity: 0.55;
	}
	.prevision rect.auj {
		fill: var(--t-accion);
		opacity: 1;
	}
	.prevision line {
		stroke: var(--t-linha);
	}
	.prevision text {
		font-size: 8px;
		fill: var(--t-tinta-2);
	}
	.chiffres {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem 1.6rem;
		margin: 0;
	}
	.chiffres dt {
		font-size: 0.82rem;
		color: var(--t-tinta-2);
	}
	.chiffres dd {
		margin: 0;
		font-family: var(--font-body);
		font-weight: 700;
		font-size: 1.5rem;
	}
	.journal {
		margin: 0.9rem 0 0;
		padding-left: 1.2rem;
		font-size: 0.88rem;
		color: var(--t-tinta-2);
	}
	.outils {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 1rem;
		align-items: center;
		margin-top: 1.1rem;
		padding-top: 0.8rem;
		border-top: 1px dashed var(--t-linha);
		font-size: 0.88rem;
		color: var(--t-tinta-2);
	}
	.lien {
		min-height: 24px;
		padding: 0.2rem 0;
		border: 0;
		background: none;
		font: inherit;
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 0.2em;
		cursor: pointer;
	}
	.lien:disabled {
		opacity: 0.45;
		cursor: not-allowed;
	}
	@media (max-width: 30rem) {
		.notes {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
