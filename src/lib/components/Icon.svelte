<script lang="ts">
	import { icons, type IconName } from '#lib/icons.ts';

	let { name, size = '1.15em' }: { name: IconName; size?: string } = $props();
</script>

<span class="icon" style:font-size={size} aria-hidden="true">{@html icons[name]}</span>

<style>
	.icon {
		display: inline-flex;
		flex: none;
		line-height: 0;
	}
	.icon :global(svg) {
		width: 1em;
		height: 1em;
	}
</style>
