<script>
	// Les croquis (maquette « Réviser et jouer », 2026-12-05) : cinq idées de jeux
	// dessinées, pour en juger l'allure avant de les construire. Seul le dialogue à
	// choix répond ; les autres montrent leur écran. Aucun son ni aucune voix ici :
	// ils demandent de vraies voix occitanes.
	import Cadre from './Cadre.svelte';
	import { DEFI, DIALOGUE } from './donnees.js';
	import { jouer } from './sons.svelte.js';

	const ACCENTS = ['à', 'è', 'é', 'í', 'ò', 'ó', 'ú', 'ç', 'ï'];
	// la même paire (deux mots qui ne diffèrent que par leur premier son), dite par trois voix
	const PAIRE = ['paire', 'maire'];
	const VOIX = ['Voix 1', 'Voix 2', 'Voix 3'];

	let choisi = $state(null);
	const reponse = $derived(choisi === null ? null : DIALOGUE.choix[choisi]);
	function choisir(i) {
		choisi = i;
		jouer(DIALOGUE.choix[i].juste ? 'juste' : 'faute');
	}
	const trouves = 7;
</script>

<div class="planche">
	<Cadre numero="07" titre="Dictée avec clavier occitan" sous="On écoute, on écrit, l'accent oublié se montre sans punir" unitat={1}>
		<p class="croquis">Croquis</p>
		<div class="ecoute" aria-hidden="true"><span class="lecture">▶</span><span class="trait"></span><span class="trait court"></span><span class="trait"></span></div>
		<p class="saisie" lang="oc" aria-label="Exemple de saisie : fenestra"><span class="carre">f</span><span class="carre">e</span><span class="carre">n</span><span class="carre ok">è</span><span class="carre">s</span><span class="carre">t</span><span class="carre">r</span><span class="carre">a</span></p>
		<p class="retour">Presque : l'accent de la quatrième lettre, <b lang="oc">è</b>, s'écrit ainsi. Pas d'erreur comptée.</p>
		<p class="touches" aria-label="Rangée de touches accentuées">
			{#each ACCENTS as a (a)}<span class="touche" lang="oc">{a}</span>{/each}
		</p>
	</Cadre>

	<Cadre numero="08" titre="Paires minimales, plusieurs voix" sous="La même paire, dite par plusieurs personnes" unitat={2}>
		<p class="croquis">Croquis</p>
		<ul class="voix">
			{#each VOIX as v (v)}
				<li>
					<span class="lecture" aria-hidden="true">▶</span><span>{v}</span>
					<span class="choix-paire">{#each PAIRE as m (m)}<b class="chip" lang="oc">{m}</b>{/each}</span>
				</li>
			{/each}
		</ul>
		<p class="retour">Quel mot entends-tu, <span lang="oc">paire</span> ou <span lang="oc">maire</span> ? La même paire, dite par plusieurs voix. Demande de vraies voix de plusieurs locuteurs : c'est le but.</p>
	</Cadre>

	<Cadre numero="09" titre="Dialogue à choix" sous="Chaque réponse mène ailleurs, le retour explique" unitat={3}>
		<p class="bulle" lang="oc"><b>Loís</b> : {DIALOGUE.loís}</p>
		<div class="choix" role="group" aria-label="Ta réponse">
			{#each DIALOGUE.choix as c, i (c.oc)}
				<button type="button" class="pc pc-rep" class:est-bon={choisi === i && c.juste} class:est-faux={choisi === i && !c.juste} onclick={() => choisir(i)}>
					<span lang="oc">{c.oc}</span>
				</button>
			{/each}
		</div>
		<p class="retour" role="status" aria-live="polite">
			{#if reponse}{reponse.fr} · {reponse.retour}{:else}Choisis ce que tu réponds à Loís.{/if}
		</p>
	</Cadre>

	<Cadre numero="10" titre="Le défi de la semaine" sous="Dix mots pour tout un groupe, aucun classement" unitat={4}>
		<p class="croquis">Croquis</p>
		<p class="compteur"><b>{trouves}</b> mots sur {DEFI.length} trouvés par le groupe</p>
		<ul class="mots">
			{#each DEFI as m, i (m)}
				<li class:fait={i < trouves}><span lang="oc">{m}</span></li>
			{/each}
		</ul>
		<p class="retour">Le groupe avance ensemble. Personne n'est classé, personne n'est nommé.</p>
	</Cadre>

	<Cadre numero="11" titre="Répète et compare" sous="On écoute, on répète, on réécoute côte à côte" unitat={5}>
		<p class="croquis">Croquis</p>
		<div class="ondes" aria-hidden="true">
			<div><span>Voix</span><svg viewBox="0 0 140 24"><path d="M0 12 L10 12 L14 3 L20 21 L26 6 L32 18 L38 12 L60 12 L66 4 L72 20 L78 8 L84 16 L90 12 L140 12" /></svg></div>
			<div><span>Toi</span><svg viewBox="0 0 140 24"><path d="M0 12 L12 12 L16 5 L22 19 L28 8 L34 17 L40 12 L64 12 L70 6 L76 18 L82 9 L88 15 L94 12 L140 12" /></svg></div>
		</div>
		<p class="retour">Ton enregistrement reste sur ton appareil. Aucune note, aucune comparaison automatique : à toi d'écouter. À tester avec de vraies personnes.</p>
	</Cadre>
</div>

<style>
	.planche {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(17rem, 25rem));
		gap: 1.5rem;
		align-items: start;
	}
	.croquis {
		margin: 0 0 0.6rem;
		font-size: 0.78rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--t-tinta-2);
	}
	.lecture {
		display: inline-grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		border: 1.5px solid var(--t-tinta);
		border-radius: 50%;
		font-size: 0.75rem;
	}
	.ecoute {
		display: flex;
		align-items: center;
		gap: 0.3rem;
		margin-bottom: 0.7rem;
	}
	.trait {
		width: 0.3rem;
		height: 1.6rem;
		border-radius: 3px;
		background: var(--t-tinta-2);
	}
	.trait.court {
		height: 0.8rem;
	}
	.saisie {
		display: flex;
		gap: 0.25rem;
		margin: 0 0 0.6rem;
	}
	.carre {
		display: grid;
		place-items: center;
		width: 1.9rem;
		aspect-ratio: 1;
		border: 1.5px solid var(--t-linha);
		border-radius: 6px;
		font-weight: 700;
	}
	.carre.ok {
		border: 3px double var(--t-tinta);
	}
	.touches {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem;
		margin: 0.5rem 0 0;
	}
	.touche {
		display: grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		border: 1px solid var(--t-linha);
		border-radius: 7px;
		font-weight: 700;
	}
	.retour {
		margin: 0.6rem 0 0;
		font-size: 0.9rem;
		color: var(--t-tinta-2);
	}
	.voix {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.voix li {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		padding-bottom: 0.4rem;
		border-bottom: 1px solid var(--t-linha);
	}
	.choix-paire {
		display: flex;
		gap: 0.4rem;
		margin-left: auto;
	}
	.chip {
		padding: 0.15rem 0.7rem;
		border: 1px solid var(--t-tinta-2);
		border-radius: 8px;
	}
	.bulle {
		margin: 0 0 0.8rem;
		padding: 0.6rem 0.8rem;
		border: 1px solid var(--t-linha);
		border-radius: 14px 14px 14px 4px;
	}
	.choix {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding: 0.2rem 0.3rem 0.3rem;
	}
	.compteur {
		margin: 0 0 0.5rem;
	}
	.mots {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.mots li {
		padding: 0.2rem 0.6rem;
		border: 1px dashed var(--t-tinta-2);
		border-radius: 8px;
		font-size: 0.9rem;
		color: var(--t-tinta-2);
	}
	.mots li.fait {
		border: 1px solid var(--t-tinta);
		color: var(--t-fons);
		background: var(--t-tinta);
	}
	.ondes {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.ondes div {
		display: flex;
		align-items: center;
		gap: 0.7rem;
	}
	.ondes span {
		width: 2.8rem;
		font-size: 0.85rem;
		color: var(--t-tinta-2);
	}
	.ondes svg {
		width: 100%;
		max-width: 12rem;
		height: 24px;
		fill: none;
		stroke: var(--t-tinta);
		stroke-width: 1.3;
	}
</style>
