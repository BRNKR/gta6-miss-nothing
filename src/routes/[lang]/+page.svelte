<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import ItemRow from '#lib/components/ItemRow.svelte';
	import Onboarding from '#lib/components/Onboarding.svelte';
	import SpoilerImage from '#lib/components/SpoilerImage.svelte';
	import { missionPhoto } from '#lib/photos.ts';
	import { CATEGORIES, items, type Category } from '#lib/data/items.ts';
	import { CHAPTERS } from '#lib/data/missions.ts';
	import { missionName, ui } from '#lib/i18n.ts';
	import { statusIcon } from '#lib/icons.ts';
	import {
		deadlineNumbers,
		itemStatus,
		mission,
		missionDone,
		nextDeadline,
		STATUSES,
		type Progress,
		type Status
	} from '#lib/logic.ts';
	import { app, toggleItem, toggleMission } from '#lib/store.svelte.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const lang = $derived(data.lang);
	const t = $derived(ui[lang]);

	const progress = $derived<Progress>({
		chapter: app.data.chapter,
		missions: app.data.missions,
		items: app.data.items
	});
	const next = $derived(nextDeadline(progress));
	const rows = $derived(items.map((item) => ({ item, status: itemStatus(item, progress, next) })));
	const counts = $derived(
		Object.fromEntries(STATUSES.map((s) => [s, rows.filter((r) => r.status === s).length])) as Record<Status, number>
	);

	// Filters
	let statusFilter = $state<Status[]>([]);
	let catFilter = $state<Category[]>([]);
	let query = $state('');
	let filtersOpen = $state(false);
	const activeFilters = $derived(statusFilter.length + catFilter.length + (query.trim() ? 1 : 0));

	const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

	const visible = $derived.by(() => {
		const q = query.trim().toLowerCase();
		return rows.filter(({ item, status }) => {
			if (statusFilter.length && !statusFilter.includes(status)) return false;
			if (catFilter.length && !catFilter.includes(item.cat)) return false;
			if (!q) return true;
			const texts = item[lang] ?? item.de;
			return `${texts.reward} ${texts.find} ${texts.how} ${texts.note}`.toLowerCase().includes(q);
		});
	});

	// Groups: open deadlines in story order, then "anytime", then deadlines that have passed.
	const groups = $derived.by(() => {
		const dated = deadlineNumbers.map((n) => ({
			n: n as number | null,
			passed: missionDone(progress, n),
			rows: visible.filter((r) => r.item.deadline === n)
		}));
		const anytime = { n: null, passed: false, rows: visible.filter((r) => r.item.deadline === null) };
		return [...dated.filter((g) => !g.passed), anytime, ...dated.filter((g) => g.passed)].filter(
			(g) => g.rows.length > 0
		);
	});

	const headline = $derived.by(() => {
		if (next === null) return t.heroFinished;
		const m = mission(next);
		const name = lang === 'de' ? m.de : m.en;
		return counts.now > 0 ? t.heroNow(counts.now, name) : t.heroClear(name);
	});
</script>

<svelte:head>
	<title>{t.siteTitle} | {t.tagline}</title>
</svelte:head>

<!-- Chapter strip: the story as a sunset, filled up to where the player is -->
<section class="pt-2" class:invisible={!app.ready}>
	<ol class="strip">
		{#each CHAPTERS as ch (ch)}
			<li class:done={ch <= progress.chapter} class:current={ch === progress.chapter + 1} style:--c="var(--color-ch{ch})">
				<span class="seg"></span>
				<span class="lbl"><span class="lg:hidden">{t.chapterShort(ch)}</span><span class="hidden lg:inline">{t.chapter(ch)}</span></span>
			</li>
		{/each}
	</ol>
	<h1 class="headline">{headline}</h1>
	<p class="mt-2 text-ink-2">{t.heroSub(counts.now + counts.later + counts.anytime, counts.done, counts.missed)}</p>
</section>

{#if lang === 'en' && t.contentLanguageNote}
	<p class="mt-4 rounded-[10px] border border-line px-3 py-2 text-sm text-ink-2">{t.contentLanguageNote}</p>
{/if}

<!-- Filters -->
<section class="mt-6" aria-label={t.filterStatus}>
	<div class="flex flex-wrap gap-2">
		{#each STATUSES as s (s)}
			<button type="button" class="chip" aria-pressed={statusFilter.includes(s)} onclick={() => (statusFilter = toggle(statusFilter, s))}>
				<Icon name={statusIcon[s]} size="1em" />{t.status[s]}<span class="count">{counts[s]}</span>
			</button>
		{/each}
		<button type="button" class="chip lg:hidden!" aria-expanded={filtersOpen} onclick={() => (filtersOpen = !filtersOpen)}>
			<Icon name="gear" size="1em" />{t.filterCategory}{#if catFilter.length || query.trim()}<span class="count">{catFilter.length + (query.trim() ? 1 : 0)}</span>{/if}
		</button>
	</div>
	<div class="mt-3 flex-col gap-3 lg:flex lg:flex-row lg:items-center {filtersOpen ? 'flex' : 'hidden'}">
		<div class="flex flex-wrap gap-2" role="group" aria-label={t.filterCategory}>
			{#each CATEGORIES as c (c)}
				<button type="button" class="chip" aria-pressed={catFilter.includes(c)} onclick={() => (catFilter = toggle(catFilter, c))}>
					<Icon name={c} />{t.category[c]}
				</button>
			{/each}
		</div>
		<label class="search">
			<Icon name="search" />
			<input type="search" bind:value={query} placeholder={t.search} aria-label={t.search} />
		</label>
	</div>
</section>

<!-- List -->
<div class="list mt-6">
	<div class="cols" aria-hidden="true">
		<span></span><span>{t.colStatus}</span><span>{t.colReward}</span><span>{t.colHow}</span><span>{t.colNote}</span>
	</div>

	{#each groups as group (group.n ?? 0)}
		{@const m = group.n === null ? null : mission(group.n)}
		<section class="group" class:passed={group.passed}>
			<header class="group-head">
				{#if m && missionPhoto(m.n)}
					<SpoilerImage
						id="m{m.n}"
						src={missionPhoto(m.n)}
						alt={missionName(m, lang)}
						kind="story"
						unlocked={group.passed}
						color="var(--color-ch{m.ch})"
						revealLabel={t.reveal}
						closeLabel={t.close}
					/>
				{/if}
				<span class="dot" style:background={m ? `var(--color-ch${m.ch})` : 'var(--color-any)'}></span>
				<h2>{m ? t.groupBefore(missionName(m, lang)) : t.groupAnytime}</h2>
				<span class="text-sm text-ink-2">{t.entries(group.rows.length)}</span>
				{#if m}
					<label class="mission-tick">
						<input
							class="tickbox"
							type="checkbox"
							checked={group.passed}
							disabled={m.ch <= progress.chapter}
							onchange={() => toggleMission(m.n)}
						/>
						{t.missionCompleted}
					</label>
				{/if}
			</header>
			<ul class="rows">
				{#each group.rows as row (row.item.id)}
					<ItemRow item={row.item} status={row.status} {lang} {t} ontoggle={() => toggleItem(row.item.id)} />
				{/each}
			</ul>
		</section>
	{:else}
		<div class="py-16 text-center">
			<p class="text-ink-2">{t.noResults}</p>
			<button type="button" class="btn mt-4" onclick={() => { statusFilter = []; catFilter = []; query = ''; }}>{t.clearFilters}</button>
		</div>
	{/each}
</div>

{#if app.ready && !app.data.onboarded}
	<Onboarding {lang} {t} />
{/if}

<style>
	.strip {
		display: grid;
		grid-template-columns: repeat(5, 1fr);
		gap: 6px;
	}
	.strip li {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}
	.seg {
		height: 10px;
		border-radius: 5px;
		background: var(--color-line);
	}
	.done .seg {
		background: var(--c);
	}
	.current .seg {
		background: linear-gradient(90deg, var(--c) 0 35%, var(--color-line) 35%);
	}
	.lbl {
		font-size: 0.8125rem;
		color: var(--color-ink-2);
	}
	.current .lbl {
		color: var(--color-ink);
		font-weight: 600;
	}
	.headline {
		margin-top: 20px;
		max-width: 22ch;
		font-family: var(--font-display);
		font-weight: 800;
		font-size: clamp(2.25rem, 7.5vw, 4.5rem);
		line-height: 1;
		text-wrap: balance;
	}
	.search {
		display: flex;
		align-items: center;
		gap: 8px;
		flex: 1;
		min-width: 0;
		padding: 0 12px;
		border-radius: 999px;
		border: 1px solid var(--color-edge);
		color: var(--color-ink-2);
	}
	.search input {
		flex: 1;
		min-width: 0;
		padding: 8px 0;
		background: transparent;
		color: var(--color-ink);
		outline: none;
	}
	.search:focus-within {
		outline: 2px solid var(--color-sun);
		outline-offset: 2px;
	}
	.list {
		--cols: 26px 150px minmax(0, 1.35fr) minmax(0, 1.6fr) minmax(0, 1.15fr);
	}
	.cols {
		display: none;
	}
	.group + .group {
		margin-top: 28px;
	}
	.group-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 10px;
		padding: 10px 0;
	}
	.group-head h2 {
		flex: 1 1 12ch;
		min-width: 0;
		font-weight: 700;
		font-size: 1.0625rem;
	}
	.dot {
		width: 12px;
		height: 12px;
		border-radius: 6px;
		flex: none;
	}
	.mission-tick {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		margin-left: auto;
		font-size: 0.875rem;
		color: var(--color-ink-2);
	}
	.mission-tick :global(.tickbox) {
		width: 22px;
		height: 22px;
	}
	.rows {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.passed .group-head h2 {
		color: var(--color-ink-2);
	}

	@media (min-width: 1024px) {
		.cols {
			position: sticky;
			top: 0;
			z-index: 5;
			display: grid;
			grid-template-columns: var(--cols);
			column-gap: 20px;
			padding: 10px 16px;
			font-size: 0.8125rem;
			color: var(--color-ink-2);
			background: var(--color-night);
			border-bottom: 1px solid var(--color-line);
		}
		.group-head {
			padding: 14px 16px 10px;
		}
		.group-head h2 {
			flex: none;
		}
		.rows {
			gap: 0;
			background: var(--color-panel);
			border-radius: 14px;
			overflow: hidden;
		}
		.rows :global(.item:first-child) {
			border-top: 0;
		}
		.passed .rows {
			background: var(--color-panel-dim);
		}
	}
</style>
