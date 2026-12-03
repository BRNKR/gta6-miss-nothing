<script lang="ts">
	import Icon from './Icon.svelte';
	import { statusIcon } from '#lib/icons.ts';
	import type { Status } from '#lib/logic.ts';

	let { status, label }: { status: Status; label: string } = $props();
</script>

<span class="badge {status}"><Icon name={statusIcon[status]} size="1em" />{label}</span>

<style>
	.badge {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		padding: 2px 8px;
		border-radius: 6px;
		border: 1px solid transparent;
		font-size: 0.8125rem;
		line-height: 1.4;
		white-space: nowrap;
	}
	.now {
		background: var(--color-sun);
		color: var(--color-sun-ink);
		font-weight: 700;
	}
	.later {
		border-color: var(--color-edge);
		color: var(--color-ink);
	}
	.anytime {
		border-color: color-mix(in srgb, var(--color-any) 45%, transparent);
		color: var(--color-any);
	}
	.missed {
		border-color: var(--color-line);
		color: var(--color-ink-2);
	}
	.done {
		border-color: color-mix(in srgb, var(--color-ok) 45%, transparent);
		color: var(--color-ok);
	}
</style>
