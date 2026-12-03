<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import CreditLine from '#lib/components/CreditLine.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import Settings from '#lib/components/Settings.svelte';
	import { items } from '#lib/data/items.ts';
	import { LANGS, missionName, ui } from '#lib/i18n.ts';
	import { mission } from '#lib/logic.ts';
	import { credits } from '#lib/photos.ts';
	import { shell } from '#lib/shell.svelte.ts';
	import { load } from '#lib/store.svelte.ts';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();
	const t = $derived(ui[data.lang]);
	const routeId = $derived((page.route.id ?? '/[lang]') as '/[lang]' | '/[lang]/about');

	onMount(load);

	// The photo credits are folded away; a footnote link (#credit-12) unfolds them and scrolls to its entry.
	let creditsOpen = $state(false);
	async function showCredit() {
		if (!location.hash.startsWith('#credit-')) return;
		creditsOpen = true;
		await tick();
		document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'center' });
	}
	onMount(() => {
		showCredit();
		window.addEventListener('hashchange', showCredit);
		return () => window.removeEventListener('hashchange', showCredit);
	});

	// Title of the mission or entry a credited photo belongs to (keys: mission-57, item-21).
	const photoTitle = (key: string): string => {
		const [kind, id] = key.split('-');
		if (kind === 'mission') return missionName(mission(Number(id)), data.lang);
		const item = items.find((i) => i.id === Number(id));
		return item ? (item[data.lang] ?? item.de).find : key;
	};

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
		{#if credits.length > 0}
			<details class="credits mt-6" bind:open={creditsOpen}>
				<summary>
					<h2 class="font-semibold text-ink">{t.creditsTitle} ({credits.length})</h2>
					<Icon name="down" size="1rem" />
				</summary>
				<p class="mt-1 max-w-[70ch]">{t.creditsText}</p>
				<ol class="mt-2 flex flex-col gap-1">
					{#each credits as credit (credit.key)}
						<li id="credit-{credit.n}" class="credit-note">
							<span class="text-ink">*{credit.n}</span>
							{photoTitle(credit.key)}: <CreditLine {credit} />
						</li>
					{/each}
				</ol>
			</details>
		{/if}
	</footer>
</div>

{#if shell.settingsOpen}
	<Settings {t} onclose={() => (shell.settingsOpen = false)} />
{/if}

<style>
	.credits summary {
		display: flex;
		align-items: center;
		gap: 6px;
		width: fit-content;
		min-height: 32px;
		cursor: pointer;
		list-style: none;
	}
	.credits summary::-webkit-details-marker {
		display: none;
	}
	.credits summary :global(.icon) {
		transition: transform 0.15s;
	}
	.credits[open] summary :global(.icon) {
		transform: rotate(180deg);
	}
	.credit-note {
		scroll-margin-top: 16px;
	}
	.credit-note:target {
		color: var(--color-ink);
	}
	.credit-note:target > span {
		color: var(--color-sun);
	}
</style>
