<script lang="ts">
	import { resolve } from '$app/paths';
	import { credits, photoCount } from '#lib/photos.ts';
	import { CHECKS, items } from '#lib/data/items.ts';
	import { sources } from '#lib/data/sources.ts';
	import { ui } from '#lib/i18n.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const t = $derived(ui[data.lang]);

	const checkCounts = CHECKS.map((check) => ({ check, n: items.filter((i) => i.check === check).length })).filter(
		(c) => c.n > 0
	);
</script>

<svelte:head>
	<title>{t.about} | {t.siteTitle}</title>
</svelte:head>

<article class="max-w-[70ch] pt-6">
	<p><a class="underline underline-offset-4" href={resolve('/[lang]', { lang: data.lang })}>{t.backToList}</a></p>
	<h1 class="font-display mt-4 text-5xl font-extrabold">{t.about}</h1>

	<h2 class="mt-10 text-xl font-bold">{t.aboutCheckTitle}</h2>
	<p class="mt-2 text-ink-2">{t.aboutCheckText}</p>
	<ul class="mt-3 flex flex-wrap gap-2">
		{#each checkCounts as c (c.check)}
			<li class="chip">{t.aboutCheckCount(c.n, t.check[c.check])}</li>
		{/each}
	</ul>
	<p class="mt-3 text-ink-2">{t.aboutMissionsText}</p>
	<p class="mt-3 text-ink-2">{t.aboutCodesText}</p>

	<h2 class="mt-10 text-xl font-bold">{t.aboutSourcesTitle}</h2>
	<p class="mt-2 text-ink-2">{t.aboutSourcesText}</p>
	<ul class="mt-4 flex flex-col gap-2">
		{#each sources as source (source.key)}
			<li>
				<a class="underline underline-offset-4" href={source.url} rel="noopener external">{source.name}</a>
				<span class="text-ink-2"
					>, {source.topic[data.lang]}{#if source.unreachable}
						({t.aboutUnreachable}){/if}</span
				>
			</li>
		{/each}
	</ul>

	<h2 class="mt-10 text-xl font-bold">{t.aboutCreditsTitle}</h2>
	<p class="mt-2 text-ink-2">{t.aboutCreditsText}</p>
	<p class="mt-2 text-ink-2">{photoCount > 0 ? t.aboutPhotos(photoCount, credits.length) : t.aboutNoImages}</p>

	<h2 class="mt-10 text-xl font-bold">{t.aboutPrivacyTitle}</h2>
	<p class="mt-2 text-ink-2">{t.storageNote}</p>

	<p class="mt-10 text-ink-2">{t.disclaimer}</p>
</article>
