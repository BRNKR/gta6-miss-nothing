<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import Icon from '#lib/components/Icon.svelte';
	import Settings from '#lib/components/Settings.svelte';
	import { LANGS, ui } from '#lib/i18n.ts';
	import { shell } from '#lib/shell.svelte.ts';
	import { load } from '#lib/store.svelte.ts';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();
	const t = $derived(ui[data.lang]);
	const routeId = $derived((page.route.id ?? '/[lang]') as '/[lang]' | '/[lang]/about');

	onMount(load);

	// Remember the language for the next visit to the start page.
	$effect(() => {
		try {
			localStorage.setItem('gta6-miss-nothing.lang', data.lang);
		} catch {
			// Storage blocked: nothing to remember.
		}
	});
</script>

<svelte:head>
	<meta name="description" content={t.metaDescription} />
	{#each LANGS as l (l)}
		<link rel="alternate" hreflang={l} href={resolve(routeId, { lang: l })} />
	{/each}
</svelte:head>

<div class="mx-auto flex min-h-dvh max-w-[1240px] flex-col px-4 lg:px-8">
	<header class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-4">
		<a href={resolve('/[lang]', { lang: data.lang })} class="leading-tight">
			<span class="font-display block text-2xl font-extrabold tracking-wide">{t.siteTitle}</span>
			<span class="block text-sm text-ink-2">{t.tagline}</span>
		</a>
		<nav class="flex items-center gap-2">
			<span class="flex overflow-hidden rounded-[10px] border border-edge text-sm font-semibold">
				{#each LANGS as l (l)}
					<a
						href={resolve(routeId, { lang: l })}
						hreflang={l}
						aria-current={l === data.lang ? 'true' : undefined}
						class="px-3 py-2 {l === data.lang ? 'bg-ink text-night' : 'text-ink'}">{l.toUpperCase()}</a
					>
				{/each}
			</span>
			<button type="button" class="btn py-2!" onclick={() => (shell.settingsOpen = true)}>
				<Icon name="gear" />{t.myProgress}
			</button>
		</nav>
	</header>

	<main class="grow pb-16">
		{@render children()}
	</main>

	<footer class="border-t border-line py-6 text-sm text-ink-2">
		<p class="max-w-[70ch]">{t.disclaimer}</p>
		<p class="mt-2">
			<a class="underline underline-offset-4" href={resolve('/[lang]/about', { lang: data.lang })}>{t.about}</a>
		</p>
	</footer>
</div>

{#if shell.settingsOpen}
	<Settings {t} onclose={() => (shell.settingsOpen = false)} />
{/if}
