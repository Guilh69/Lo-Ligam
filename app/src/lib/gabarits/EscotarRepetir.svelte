<script>
	// Gabarit « écouter et répéter » : le son d'abord (principe 1). Une photo du
	// sujet, la phrase en grand, sa prononciation, puis trois gestes : écouter le
	// modèle, s'enregistrer, se réécouter. Rien n'est noté : c'est l'oreille de
	// l'apprenant qui juge. L'enregistrement reste dans le navigateur.
	// Les trois gestes sont trois pièces de papier identiques (BotonGest) : même
	// carré, même pictogramme, même écriture. Le micro est au milieu ; il passe à
	// l'or et respire tant qu'il enregistre.
	import { onDestroy } from 'svelte';
	import Ecran from './Ecran.svelte';
	import BotonSon from './BotonSon.svelte';
	import BotonGest from './BotonGest.svelte';
	import { creerEnregistreur } from '#lib/voix/enregistreur.js';
	import { insecable } from '#lib/lesson/rich.js';

	// Dans le nouveau parcours (2026-12-05) : pas de photo ni de prononciation figurée, pas encore de
	// son (BotonSon dit alors « son à venir »), et « facultatiu » : on peut continuer sans s'être
	// enregistré (le micro reste là, mais l'écran invite seulement à dire la phrase à voix haute).
	let { foto = null, frasa, son = null, avança = 0.2, oncontunhar, facultatiu = false } = $props();

	let estat = $state('espèra'); // espèra | enregistra | presa
	let presa = $state(null);
	let error = $state('');
	let enregistreur = null;
	const enregistra = $derived(estat === 'enregistra');

	async function micro() {
		error = '';
		if (estat === 'enregistra') return enregistreur?.arreter();
		try {
			enregistreur ??= creerEnregistreur({ dureeMax: 8000 });
			const { fin } = await enregistreur.demarrer();
			estat = 'enregistra';
			const p = await fin;
			if (presa) URL.revokeObjectURL(presa);
			presa = URL.createObjectURL(p.blob);
			estat = 'presa';
		} catch (e) {
			estat = presa ? 'presa' : 'espèra';
			error = e?.message || 'Le micro n’a pas pu s’ouvrir.';
		}
	}

	onDestroy(() => {
		enregistreur?.liberer?.();
		if (presa) URL.revokeObjectURL(presa);
	});

	// sans son de modèle (lot 1 du parcours), rien ne parle d'un modèle entendu
	const retorn = $derived(
		estat === 'presa'
			? {
					just: true,
					titol: { oc: 'Òsca !', fr: 'bravo' },
					explic: son
						? 'Réécoute le modèle, puis ta voix : ton oreille fait la différence. Tu peux recommencer autant que tu veux.'
						: 'Réécoute ta voix : ton oreille fait la différence. Tu peux recommencer autant que tu veux.'
				}
			: null
	);
</script>

{#snippet media()}
	<img class="foto" src={foto.src} alt={foto.alt} width="800" height="533" />
{/snippet}
{#snippet accion()}
		<p class="frasa" lang="oc">{insecable(frasa.oc)}</p>
		{#if frasa.sound}<p class="sona">{insecable(`« ${frasa.sound} »`)}</p>{/if}
		<p class="fr">({insecable(frasa.fr)})</p>
		{#if facultatiu}<p class="indic">{son ? 'Dis la phrase à voix haute, comme tu l’as entendue. Le micro est là si tu veux te réécouter.' : 'Dis la phrase à voix haute. Le micro est là si tu veux t’entendre.'}</p>{/if}

		<div class="gestes">
			<BotonSon src={son} pila />
			<BotonGest
				icona={enregistra ? 'pause' : 'micro'}
				label={enregistra ? 'Arrèsta' : 'Repetís'}
				glosa={enregistra ? 'arrête' : 'répète'}
				actiu={enregistra}
				alen
				onclick={micro}
			/>
			{#if presa}<BotonSon src={presa} pila label="Ta votz" glosa="ta voix" />{/if}
		</div>
		{#if error}<p class="error" role="alert">{error}</p>{/if}
{/snippet}

<Ecran {avança} consigna={{ oc: 'Escota, puèi repetís', fr: 'écoute, puis répète' }} {retorn} boton={{ oc: 'Contunhar', actiu: facultatiu || estat === 'presa', onclick: oncontunhar }} onpassar={oncontunhar} media={foto ? media : null} {accion} />

<style>
	/* la photo dans la langue du site (.panel-media) : coins à 22 px, sans cadre */
	.foto {
		display: block;
		width: 100%;
		height: 9rem;
		object-fit: cover;
		border-radius: 22px;
	}
	.frasa {
		margin: 0;
		font-family: var(--font-heading);
		font-size: 2rem;
		line-height: 1.15;
		text-wrap: balance;
	}
	.sona {
		margin: 0.45rem 0 0;
		font-size: 1.05rem;
		font-weight: 700;
		color: var(--t-aur);
	}
	.fr {
		margin: 0.15rem 0 0;
		font-style: italic;
		color: var(--t-tinta-2);
	}
	/* trois colonnes égales : le micro reste au milieu, que la troisième pièce soit là ou non */
	.gestes {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 5.75rem));
		justify-content: center;
		gap: 0.8rem;
		margin-top: 1.3rem;
	}
	.indic {
		margin: 1rem 0 0;
		font-size: 0.95rem;
		line-height: 1.45;
		color: var(--t-tinta-2);
	}
	.error {
		margin: 0.9rem 0 0;
		font-size: 0.9rem;
		color: var(--t-accion-viu);
	}
</style>
