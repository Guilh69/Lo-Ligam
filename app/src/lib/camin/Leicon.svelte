<script>
	// La leçon du nouveau parcours (écran 3, maquette 3B retenue par Romain le
	// 2026-12-05) : les étapes de la leçon défilent l'une après l'autre, chacune
	// dans son gabarit d'exercice (#lib/gabarits), avec la tête « Teula » à la
	// couleur de l'unité. Une carte (explication courte) peut s'intercaler entre
	// deux phrases. Chaque réponse à un jeu note au carnet les phrases en jeu
	// (noterExercice, 'reconnais') ; rien n'est noté pour « écouter et répéter »,
	// les cartes et le dialogue. À la fin : « Leçon finie », la leçon est notée
	// faite sur l'appareil, et « Contunhar » mène à la leçon suivante (ou au bilan).
	import { onMount, setContext, tick } from 'svelte';
	import { goto } from '$app/navigation';
	import Ecran from '#lib/gabarits/Ecran.svelte';
	import EscotarRepetir from '#lib/gabarits/EscotarRepetir.svelte';
	import CausidaMultipla from '#lib/gabarits/CausidaMultipla.svelte';
	import VertatFals from '#lib/gabarits/VertatFals.svelte';
	import Parelhs from '#lib/gabarits/Parelhs.svelte';
	import DialogBulles from '#lib/gabarits/DialogBulles.svelte';
	import DialogTraucs from '#lib/gabarits/DialogTraucs.svelte';
	import { demarrerCarnet, noterExercice } from '#lib/carnet/carnet.svelte.js';
	import { playTick, playChime } from '#lib/lesson/sounds.js';
	import { jogarEfiech } from '#lib/efiech/efiech.js';
	import { contenuDe } from './escenas.js';
	import { PERSONATGES } from './unitat-1.js';
	import { progression, demarrerProgression, terminerLecon, reglerSons } from './progression.svelte.js';
	import { adresseSuivante } from './progression.js';
	import { sonFrasa } from './son.js';
	import CartaLecon from './CartaLecon.svelte';

	/** unitat, leicon : les nombres de l'adresse (déjà validés par la page) */
	let { unitat, leicon } = $props();

	const contengut = $derived(contenuDe(unitat));
	const lecon = $derived(contengut.lecons.find((l) => l.n === leicon));
	const etapes = $derived(lecon.etapes);
	const total = $derived(etapes.length);

	// l'étape en cours ; total = la leçon est finie
	let index = $state(0);
	const finie = $derived(index >= total);
	const etape = $derived(finie ? null : etapes[index]);
	const avança = $derived(Math.min(1, (index + 1) / total));
	let racine = $state(null);

	// la leçon qui porte les écrans : numéro, nombre d'écrans, croix, sons d'interface
	setContext('gabarit', {
		get unitat() {
			return unitat;
		},
		get leiçon() {
			return `${unitat}.${leicon}`;
		},
		get total() {
			return total;
		},
		fermer: '/aprene',
		get sons() {
			return progression.sons;
		},
		reglerSons: () => reglerSons(!progression.sons)
	});

	onMount(() => {
		demarrerProgression();
		demarrerCarnet();
	});

	/** Une phrase du contenu : { oc, fr } pour l'écran « écouter et répéter ». */
	const frasaDe = (id) => contengut.frases[id];

	/** La phrase vue juste avant une carte, qui reste sous elle. */
	const sousLaCarte = $derived.by(() => {
		for (let i = index - 1; i >= 0; i -= 1) {
			if (etapes[i].tipe === 'escotar') return frasaDe(etapes[i].frasa);
		}
		return null;
	});

	/** Le résultat d'un jeu : la phrase est notée au carnet, un petit son si c'est juste. */
	function resultat(choses, juste) {
		noterExercice(
			choses.map((id) => `camin/${id}`),
			'reconnais',
			juste
		);
		if (juste && progression.sons) playTick();
	}

	/** Passer à l'étape suivante ; la dernière termine la leçon. */
	async function suite() {
		if (index + 1 >= total) {
			terminerLecon(unitat, leicon);
			if (progression.sons) playChime();
			jogarEfiech('reussita');
		}
		index += 1;
		await tick();
		// le focus revient à la leçon (le gabarit précédent a disparu) : le lecteur d'écran lit le nouvel écran
		racine?.focus({ preventScroll: true });
	}

	function continuer() {
		goto(adresseSuivante(unitat, leicon));
	}
</script>

<div class="lecon" tabindex="-1" bind:this={racine}>
	{#key index}
		{#if finie}
			<Ecran {avança} consigna={{ oc: 'Òsca !', fr: 'leçon finie' }} boton={{ oc: 'Contunhar', actiu: true, onclick: continuer }}>
				{#snippet accion()}
					<div class="fin">
						<p class="fin-titol">Leçon {unitat}.{leicon} finie</p>
						<p class="fin-texte">{lecon.fr}. Elle est notée sur cet appareil, pour reprendre où tu t’es arrêté·e.</p>
						<a class="fin-lien" href="/aprene">Revenir au chemin</a>
					</div>
				{/snippet}
			</Ecran>
		{:else if etape.tipe === 'escotar'}
			<EscotarRepetir frasa={frasaDe(etape.frasa)} son={sonFrasa(etape.frasa)} facultatiu {avança} oncontunhar={suite} />
		{:else if etape.tipe === 'carta'}
			<CartaLecon carte={etape} sous={sousLaCarte} {avança} onfermer={suite} />
		{:else if etape.tipe === 'causida'}
			<CausidaMultipla question={etape.question} opcions={etape.opcions} explicSeule {avança} onresultat={(juste) => resultat(etape.choses, juste)} oncontunhar={suite} />
		{:else if etape.tipe === 'vertat'}
			<VertatFals afirmacion={etape.afirmacion} responsa={etape.responsa} explic={etape.explic} {avança} onresultat={(juste) => resultat(etape.choses, juste)} oncontunhar={suite} />
		{:else if etape.tipe === 'parelhs'}
			<Parelhs parelhs={etape.parelhs} {avança} onresultat={(juste) => resultat(etape.choses, juste)} oncontunhar={suite} />
		{:else if etape.tipe === 'dialòg'}
			<DialogBulles replicas={etape.replicas} personatges={PERSONATGES} nota={etape.nota} {avança} oncontunhar={suite} />
		{:else if etape.tipe === 'traucs'}
			<DialogTraucs
				replicas={etape.replicas}
				tèulas={etape.tèulas}
				explics={etape.explics}
				personatges={PERSONATGES}
				{avança}
				onresultat={(juste) => resultat(etape.choses, juste)}
				oncontunhar={suite}
			/>
		{/if}
	{/key}
</div>

<style>
	.lecon {
		position: relative;
		height: 100%;
		overflow: hidden;
		background: var(--t-fons);
	}
	.lecon:focus {
		outline: none;
	}
	.fin {
		display: flex;
		flex: 1;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.8rem;
		text-align: center;
	}
	.fin-titol {
		margin: 0;
		font-family: var(--font-heading);
		font-size: 2.2rem;
		line-height: 1.1;
		color: var(--t-aur-gros);
	}
	.fin-texte {
		max-width: 22rem;
		margin: 0;
		line-height: 1.5;
		color: var(--t-tinta-2);
	}
	.fin-lien {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.22em;
	}
</style>
