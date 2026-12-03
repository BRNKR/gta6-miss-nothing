<script lang="ts">
	import Icon from './Icon.svelte';
	import SpoilerImage from './SpoilerImage.svelte';
	import StatusBadge from './StatusBadge.svelte';
	import { mission } from '#lib/logic.ts';
	import { itemPhotos } from '#lib/photos.ts';
	import { source } from '#lib/data/sources.ts';
	import type { Item } from '#lib/data/items.ts';
	import type { Lang, UI } from '#lib/i18n.ts';
	import type { Status } from '#lib/logic.ts';

	let {
		item,
		status,
		lang,
		t,
		ontoggle
	}: { item: Item; status: Status; lang: Lang; t: UI; ontoggle: () => void } = $props();

	let open = $state(false);
	// Keep amounts like "3.500 $" on one line.
	const nb = (text: string) => text.replace(/(\d) \$/g, '$1\u00a0$');
	const texts = $derived.by(() => {
		const raw = item[lang] ?? item.de;
		return { reward: nb(raw.reward), find: nb(raw.find), how: nb(raw.how), note: nb(raw.note) };
	});
	const tile = $derived(item.deadline === null ? 'var(--color-any)' : `var(--color-ch${mission(item.deadline).ch})`);

	// Safe and keypad codes get their own pill so they are easy to spot while playing.
	const CODE = /((?:Safe-|Tastenfeld-|[Ss]afe |[Kk]eypad )?[Cc]ode \d{4,5})/;
	const parts = (text: string) => text.split(CODE).map((value, i) => ({ value, code: i % 2 === 1 }));
</script>

{#snippet rich(text: string)}
	{#each parts(text) as part, i (i)}{#if part.code}<span class="code">{part.value}</span>{:else}{part.value}{/if}{/each}
{/snippet}

<li class="item" class:faded={status === 'missed' || status === 'done'} class:open>
	<div class="tick">
		<input
			class="tickbox"
			type="checkbox"
			checked={status === 'done'}
			onchange={ontoggle}
			aria-label="{t.markDone}: {texts.find}"
		/>
	</div>
	<div class="meta">
		<StatusBadge {status} label={t.status[status]} />
		<span class="cat"><Icon name={item.cat} />{t.category[item.cat]}</span>
	</div>
	<div class="main">
		<SpoilerImage
			id="i{item.id}"
			photos={itemPhotos(item.id)}
			alt={texts.find}
			kind={item.cat === 'mission' ? 'story' : 'reward'}
			unlocked={status === 'done'}
			color={tile}
			icon={item.cat}
			revealLabel={t.reveal}
			closeLabel={t.close}
			{t}
		/>
		<div>
			<p class="reward">{texts.reward}</p>
			{#if texts.find !== texts.reward}<p class="find">{texts.find}</p>{/if}
		</div>
	</div>
	<button
		class="more"
		type="button"
		aria-expanded={open}
		aria-label={open ? t.hideDetails : t.showDetails}
		onclick={() => (open = !open)}
	>
		<Icon name="down" size="1.1rem" />
	</button>
	<p class="how detail">{@render rich(texts.how)}</p>
	<div class="note detail">
		{#if texts.note}<p>{@render rich(texts.note)}</p>{/if}
		<p class="proof {item.check}">
			<span class="mark"></span>{t.check[item.check]}<span class="refs"
				>{#each item.refs as key, i (key)}{i > 0 ? ', ' : ''}<a href={source(key).url} rel="noopener external">{source(key).name}</a>{/each}</span
			>
		</p>
	</div>
</li>

<style>
	.item {
		display: grid;
		grid-template-columns: 26px minmax(0, 1fr) 36px;
		grid-template-areas:
			'tick meta more'
			'tick main more'
			'. how how'
			'. note note';
		column-gap: 12px;
		row-gap: 0;
		padding: 14px;
		background: var(--color-panel);
		border-radius: 14px;
	}
	.item.faded {
		background: var(--color-panel-dim);
	}
	.tick {
		grid-area: tick;
		padding-top: 2px;
	}
	.meta {
		grid-area: meta;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 10px;
	}
	.cat {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-size: 0.8125rem;
		color: var(--color-ink-2);
	}
	.main {
		grid-area: main;
		margin-top: 6px;
		display: flex;
		gap: 12px;
		align-items: flex-start;
	}
	.reward {
		font-weight: 600;
		line-height: 1.35;
	}
	.find {
		font-size: 0.875rem;
		color: var(--color-ink-2);
	}
	.faded .reward {
		color: var(--color-ink-2);
		font-weight: 500;
	}
	.more {
		grid-area: more;
		align-self: start;
		width: 36px;
		height: 36px;
		display: grid;
		place-content: center;
		border-radius: 10px;
		color: var(--color-ink-2);
		transition: transform 0.15s ease;
	}
	.open .more {
		transform: rotate(180deg);
	}
	.detail {
		display: none;
		font-size: 0.9375rem;
		line-height: 1.5;
		max-width: 68ch;
	}
	.open .detail {
		display: block;
	}
	.how {
		grid-area: how;
		margin-top: 12px;
		padding-top: 10px;
		border-top: 1px solid var(--color-line);
	}
	.note {
		grid-area: note;
		margin-top: 6px;
		color: var(--color-ink-2);
	}
	.proof {
		margin-top: 6px;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 2px 6px;
		font-size: 0.8125rem;
		color: var(--color-ink-2);
	}
	.mark {
		align-self: center;
		width: 8px;
		height: 8px;
		border-radius: 4px;
		background: var(--color-ink-2);
	}
	.proof.confirmed .mark {
		background: var(--color-ok);
	}
	.proof.disputed .mark {
		background: var(--color-sun);
	}
	.proof.unverified .mark {
		background: var(--color-ch4);
	}
	.refs a {
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.code {
		display: inline-block;
		padding: 0 7px;
		border-radius: 6px;
		background: var(--color-night);
		color: var(--color-sun);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	/* Desktop: one table-like row, all details visible */
	@media (min-width: 1024px) {
		.item {
			grid-template-columns: var(--cols);
			grid-template-areas: 'tick meta main how note';
			column-gap: 20px;
			padding: 14px 16px;
			border-radius: 0;
			background: transparent;
			border-top: 1px solid var(--color-line);
		}
		.item.faded {
			background: transparent;
		}
		.main {
			--photo-width: 72px;
		}
		.meta {
			flex-direction: column;
			align-items: flex-start;
			align-self: start;
		}
		.more {
			display: none;
		}
		.detail,
		.open .detail {
			display: block;
			font-size: 0.875rem;
		}
		.main,
		.how,
		.note {
			margin-top: 0;
		}
		.how {
			padding-top: 0;
			border-top: 0;
		}
	}
</style>
