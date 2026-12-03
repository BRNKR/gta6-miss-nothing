<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';

	const LANG_KEY = 'gta6-miss-nothing.lang';

	// Send visitors to their language: the one they picked before, else the browser language.
	onMount(() => {
		let lang: 'de' | 'en' = navigator.language.toLowerCase().startsWith('de') ? 'de' : 'en';
		try {
			const saved = localStorage.getItem(LANG_KEY);
			if (saved === 'de' || saved === 'en') lang = saved;
		} catch {
			// Storage blocked: fall back to the browser language.
		}
		goto(resolve('/[lang]', { lang }), { replaceState: true });
	});
</script>

<svelte:head>
	<title>GTA 6: Nichts verpassen</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main class="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-3 p-6">
	<h1 class="font-display text-4xl font-extrabold">GTA 6: Nichts verpassen</h1>
	<a class="btn" href={resolve('/[lang]', { lang: 'de' })}>Deutsch</a>
	<a class="btn" href={resolve('/[lang]', { lang: 'en' })}>English</a>
</main>
