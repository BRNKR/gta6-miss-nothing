<script lang="ts">
	import CreditLine from './CreditLine.svelte';
	import Icon from './Icon.svelte';
	import type { IconName } from '#lib/icons.ts';
	import type { UI } from '#lib/i18n.ts';
	import type { Photo } from '#lib/photos.ts';
	import { app, reveal } from '#lib/store.svelte.ts';

	// Shows the first photo if one exists, otherwise a plain tile in the chapter colour (with a number or pictogram).
	// Story photos stay blurred until the visitor reveals them on purpose or has ticked the mission/entry.
	// The enlarged view is a gallery of all photos of the mission/entry: arrows, arrow keys, swipe, or a click
	// on the left or right half of the photo. Photos by other people carry a footnote mark (*3) that leads to
	// the credits in the footer, and the enlarged view names the author below each photo.
	let {
		id,
		photos = [],
		alt = '',
		kind,
		unlocked,
		color,
		label = '',
		icon,
		revealLabel,
		closeLabel,
		footnote = true,
		t
	}: {
		id: string;
		photos?: Photo[];
		alt?: string;
		kind: 'story' | 'reward';
		unlocked: boolean;
		color: string;
		label?: string;
		icon?: IconName;
		revealLabel: string;
		closeLabel: string;
		/** Show the footnote mark that links to the credits in the footer (off where an overlay hides the footer). */
		footnote?: boolean;
		t: Pick<UI, 'creditMark' | 'creditBy' | 'galleryPrev' | 'galleryNext' | 'galleryCount'>;
	} = $props();

	let dialog = $state<HTMLDialogElement>();
	let index = $state(0);
	let swipeX: number | null = null;

	const main = $derived(photos[0]);
	const current = $derived(photos[Math.min(index, photos.length - 1)]);
	const many = $derived(photos.length > 1);

	function open() {
		index = 0;
		dialog?.showModal();
	}
	const step = (by: number) => (index = (index + by + photos.length) % photos.length);
	function onkeydown(e: KeyboardEvent) {
		if (!many) return;
		if (e.key === 'ArrowRight') step(1);
		else if (e.key === 'ArrowLeft') step(-1);
		else return;
		e.preventDefault();
	}
	function onpointerup(e: PointerEvent) {
		if (!many || swipeX === null) return;
		const dx = e.clientX - swipeX;
		swipeX = null;
		if (Math.abs(dx) > 40) return step(dx < 0 ? 1 : -1);
		// A tap or click: left half goes back, right half goes on.
		const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
		step(e.clientX < box.left + box.width / 2 ? -1 : 1);
	}

	const blurred = $derived.by(() => {
		if (unlocked || app.data.revealed.includes(id)) return false;
		if (app.data.blur === 'none') return false;
		return app.data.blur === 'all' || kind === 'story';
	});
</script>

<div class="frame" style:--tile={color}>
	{#if main}
		{#if blurred}
			<img src={main.src} alt="" loading="lazy" class="blurred" />
			<button type="button" class="cover" aria-label="{revealLabel}: {alt}" onclick={() => reveal(id)}>
				<Icon name="eye" size="1.25rem" />
			</button>
		{:else}
			<button type="button" class="zoom" aria-label={many ? `${alt} (${t.galleryCount(1, photos.length)})` : alt} onclick={open}>
				<img src={main.src} alt="" loading="lazy" />
			</button>
			<dialog bind:this={dialog} aria-label={alt} {onkeydown}>
				<div
					class="stage"
					role="presentation"
					onpointerdown={(e) => (swipeX = e.clientX)}
					{onpointerup}
					onpointercancel={() => (swipeX = null)}
				>
					<img src={current.src} {alt} draggable="false" />
				</div>
				{#if current.credit}
					<p class="caption">{t.creditBy} <CreditLine credit={current.credit} /></p>
				{/if}
				<div class="bar">
					{#if many}
						<button type="button" class="btn" aria-label={t.galleryPrev} onclick={() => step(-1)}>
							<Icon name="left" size="1.1rem" />
						</button>
						<span class="count" aria-live="polite">{t.galleryCount(index + 1, photos.length)}</span>
						<button type="button" class="btn" aria-label={t.galleryNext} onclick={() => step(1)}>
							<Icon name="right" size="1.1rem" />
						</button>
					{/if}
					<button type="button" class="btn close" onclick={() => dialog?.close()}>{closeLabel}</button>
				</div>
			</dialog>
		{/if}
		{#if many}
			<span class="more" aria-hidden="true">+{photos.length - 1}</span>
		{/if}
		{#if main.credit && footnote}
			<a class="credit" href="#credit-{main.credit.n}" aria-label="{t.creditMark} {main.credit.n}: {main.credit.author}"
				>*{main.credit.n}</a
			>
		{/if}
	{:else if icon}
		<span class="placeholder"><Icon name={icon} size="1.5rem" /></span>
	{:else}
		<span class="placeholder number">{label}</span>
	{/if}
</div>

<style>
	.frame {
		position: relative;
		flex: none;
		width: var(--photo-width, 88px);
		aspect-ratio: 16 / 9;
		border-radius: 8px;
		overflow: hidden;
		background: color-mix(in srgb, var(--tile) 45%, var(--color-night));
		display: grid;
		place-items: center;
	}
	.frame img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	img.blurred {
		filter: blur(12px);
		transform: scale(1.25);
	}
	.cover,
	.zoom {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		padding: 0;
	}
	.cover {
		color: var(--color-ink);
		background: color-mix(in srgb, var(--color-night) 40%, transparent);
	}
	.zoom {
		cursor: zoom-in;
	}
	.credit {
		position: absolute;
		right: 0;
		bottom: 0;
		padding: 0 4px;
		border-top-left-radius: 6px;
		font-size: 0.6875rem;
		line-height: 1.4;
		color: var(--color-ink);
		background: color-mix(in srgb, var(--color-night) 70%, transparent);
	}
	.placeholder {
		color: var(--color-ink);
	}
	.number {
		font-family: var(--font-display);
		font-weight: 800;
		font-size: 1.5rem;
	}
	dialog {
		margin: auto;
		padding: 12px;
		max-width: min(1100px, calc(100vw - 24px));
		border-radius: 14px;
		border: 1px solid var(--color-line);
		background: var(--color-panel);
		color: var(--color-ink);
	}
	dialog::backdrop {
		background: color-mix(in srgb, var(--color-night) 85%, transparent);
	}
	/* Fixed 16:9 stage, so the buttons stay in place while flipping through photos of other sizes. */
	.stage {
		width: min(1076px, calc(100vw - 48px), (100dvh - 170px) * 16 / 9);
		aspect-ratio: 16 / 9;
		display: grid;
		place-items: center;
		background: #000;
		border-radius: 8px;
		overflow: hidden;
		touch-action: pan-y;
		user-select: none;
		cursor: pointer;
	}
	dialog img {
		max-width: 100%;
		max-height: 100%;
		width: auto;
		height: auto;
	}
	.more {
		position: absolute;
		top: 0;
		right: 0;
		padding: 0 4px;
		border-bottom-left-radius: 6px;
		font-size: 0.6875rem;
		line-height: 1.4;
		color: var(--color-ink);
		background: color-mix(in srgb, var(--color-night) 70%, transparent);
		pointer-events: none;
	}
	.bar {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-top: 10px;
	}
	.bar .count {
		min-width: 4em;
		text-align: center;
		font-variant-numeric: tabular-nums;
	}
	.bar .close {
		margin-left: auto;
	}
	dialog .caption {
		margin-top: 8px;
		font-size: 0.875rem;
		color: var(--color-ink-2);
	}

</style>
