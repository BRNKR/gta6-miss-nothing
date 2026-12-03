<script lang="ts">
	import type { Credit } from '#lib/credits.ts';

	// "Author" or "Author, licence", with links to the source and the licence.
	let { credit }: { credit: Credit } = $props();
</script>

<a class="underline underline-offset-4" href={credit.url} rel="noopener external">{credit.author}</a
>{#if credit.license}, {#if credit.licenseUrl}<a class="underline underline-offset-4" href={credit.licenseUrl} rel="noopener external license"
			>{credit.license}</a
		>{:else}{credit.license}{/if}{/if}
