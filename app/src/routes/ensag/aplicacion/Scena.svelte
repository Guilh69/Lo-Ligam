<script>
	// Les douze scènes de l'A1, chacune annoncée par un dessin au trait (la
	// mécanique de uTalk : une image simple par scène de la vie). Un seul poids
	// de trait, la couleur du texte autour : le dessin marche sur le fond du site
	// comme sur l'aplat d'une unité.
	let { n, size = '3rem', label = null } = $props();

	const TRAÇATS = {
		1: ['M16 40c-3-3-6-7-7-11-.6-2 1.6-3.4 3.2-2L16 30V13a2 2 0 0 1 4 0v11', 'M20 11a2 2 0 0 1 4 0v13', 'M24 12a2 2 0 0 1 4 0v12', 'M28 15a2 2 0 0 1 4 0v13c0 7-4 12-10 12h-6', 'M36 8l3-3', 'M38 14h4'],
		2: ['M18 10a6 6 0 1 1 0 12a6 6 0 1 1 0-12z', 'M7 38c0-7 5-12 11-12s11 5 11 12', 'M31 22h11v9H31z', 'M34 26.5h5'],
		3: ['M14 9a5 5 0 1 1 0 10a5 5 0 1 1 0-10z', 'M5 34c0-6 4-10 9-10s9 4 9 10', 'M34 9a5 5 0 1 1 0 10a5 5 0 1 1 0-10z', 'M25 34c0-6 4-10 9-10s9 4 9 10', 'M24 23a3.5 3.5 0 1 1 0 7a3.5 3.5 0 1 1 0-7z', 'M18 41c0-4 3-7 6-7s6 3 6 7'],
		4: ['M6 10h36v7H6z', 'M15 10v7', 'M24 10v7', 'M33 10v7', 'M9 17v24', 'M39 17v24', 'M6 33h36', 'M16 26a3 3 0 1 1 0 6.5', 'M16 26a3 3 0 1 0 0 6.5', 'M24 26a3 3 0 1 1 0 6.5', 'M24 26a3 3 0 1 0 0 6.5', 'M32 26a3 3 0 1 1 0 6.5', 'M32 26a3 3 0 1 0 0 6.5'],
		5: ['M24 8a16 16 0 1 1 0 32a16 16 0 1 1 0-32z', 'M24 14v10l7 4'],
		6: ['M24 7v35', 'M24 11h13l4 4-4 4H24', 'M24 23H11l-4 4 4 4h13', 'M16 42h16'],
		7: ['M5 35h38', 'M14 35a10 10 0 0 1 20 0', 'M24 19v-6', 'M13 24l-4-4', 'M35 24l4-4', 'M10 41h28'],
		8: ['M24 16a10 10 0 1 1 0 20a10 10 0 1 1 0-20z', 'M24 20a6 6 0 1 1 0 12a6 6 0 1 1 0-12z', 'M7 12v8a2 2 0 0 0 4 0v-8', 'M9 22v18', 'M40 12c-2 2-3 6-3 11h3v17'],
		9: ['M15 32a7 7 0 0 1 0-14a9 9 0 0 1 17-2a7 7 0 0 1 1 16z', 'M17 37l-2 4', 'M25 37l-2 4', 'M33 37l-2 4'],
		10: ['M23 10a12 12 0 1 1 0 24a12 12 0 1 1 0-24z', 'M12 19c7-3 15-3 22 0', 'M18 40c1-2 3-3 5-3s4 1 5 3', 'M38 8l3-3', 'M40 14h4'],
		11: ['M4 24c5-8 12-12 20-12s15 4 20 12c-5 8-12 12-20 12S9 32 4 24z', 'M24 18a6 6 0 1 1 0 12a6 6 0 1 1 0-12z', 'M24 22.5a1.5 1.5 0 1 1 0 3a1.5 1.5 0 1 1 0-3z'],
		12: ['M14 11a5 5 0 1 1 0 10a5 5 0 1 1 0-10z', 'M5 38c0-7 4-11 9-11s9 4 9 11', 'M34 11a5 5 0 1 1 0 10a5 5 0 1 1 0-10z', 'M25 38c0-7 4-11 9-11s9 4 9 11', 'M20 9c2-3 6-3 8 0']
	};
	const traçats = $derived(TRAÇATS[n] ?? []);
</script>

<svg
	viewBox="0 0 48 48"
	width={size}
	height={size}
	fill="none"
	stroke="currentColor"
	stroke-width="1.7"
	stroke-linecap="round"
	stroke-linejoin="round"
	role={label ? 'img' : undefined}
	aria-label={label ?? undefined}
	aria-hidden={label ? undefined : 'true'}
	focusable="false"
>
	{#each traçats as d (d)}<path {d} />{/each}
</svg>
