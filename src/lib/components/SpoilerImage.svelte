<script lang="ts">
	import Icon from './Icon.svelte';
	import type { IconName } from '#lib/icons.ts';
	import { app, reveal } from '#lib/store.svelte.ts';

	// Shows a photo if one exists, otherwise a plain tile in the chapter colour (with a number or pictogram).
	// Story photos stay blurred until the visitor reveals them on purpose or has ticked the mission/entry.
	let {
		id,
		src,
		alt = '',
		kind,
		unlocked,
		color,
		label = '',
		icon,
		revealLabel,
		closeLabel
	}: {
		id: string;
		src?: string;
		alt?: string;
		kind: 'story' | 'reward';
		unlocked: boolean;
		color: string;
		label?: string;
		icon?: IconName;
		revealLabel: string;
		closeLabel: string;
	} = $props();

	let dialog = $state<HTMLDialogElement>();

	const blurred = $derived.by(() => {
		if (unlocked || app.data.revealed.includes(id)) return false;
		if (app.data.blur === 'none') return false;
		return app.data.blur === 'all' || kind === 'story';
	});
</script>

<div class="frame" style:--tile={color}>
	{#if src}
		{#if blurred}
			<img {src} alt="" loading="lazy" class="blurred" />
			<button type="button" class="cover" aria-label="{revealLabel}: {alt}" onclick={() => reveal(id)}>
				<Icon name="eye" size="1.25rem" />
			</button>
		{:else}
			<button type="button" class="zoom" aria-label={alt} onclick={() => dialog?.showModal()}>
				<img {src} alt="" loading="lazy" />
			</button>
			<dialog bind:this={dialog} aria-label={alt}>
				<img {src} {alt} />
				<button type="button" class="btn" onclick={() => dialog?.close()}>{closeLabel}</button>
			</dialog>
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
	dialog img {
		max-height: calc(100dvh - 120px);
		width: auto;
		max-width: 100%;
		height: auto;
		border-radius: 8px;
	}
	dialog .btn {
		margin-top: 10px;
	}
</style>
