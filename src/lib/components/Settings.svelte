<script lang="ts">
	import Icon from './Icon.svelte';
	import type { UI } from '#lib/i18n.ts';
	import { decodeProgress, encodeProgress } from '#lib/logic.ts';
	import { app, applyProgress, resetAll, restartOnboarding, setBlur, type BlurMode } from '#lib/store.svelte.ts';

	let { t, onclose }: { t: UI; onclose: () => void } = $props();

	let dialog: HTMLDialogElement;
	let copied = $state(false);
	let pasted = $state('');
	let importState = $state<'idle' | 'error' | 'ok'>('idle');
	let confirmReset = $state(false);

	const code = $derived(encodeProgress(app.data));
	const blurOptions: { mode: BlurMode; label: string }[] = $derived([
		{ mode: 'all', label: t.setBlurAll },
		{ mode: 'story', label: t.setBlurStory },
		{ mode: 'none', label: t.setBlurNone }
	]);

	$effect(() => {
		dialog.showModal();
	});

	async function copy() {
		try {
			await navigator.clipboard.writeText(code);
			copied = true;
			setTimeout(() => (copied = false), 2000);
		} catch {
			// Clipboard can be blocked; the code stays selectable in the field.
		}
	}

	function importCode() {
		const p = decodeProgress(pasted);
		if (!p) {
			importState = 'error';
			return;
		}
		applyProgress(p);
		importState = 'ok';
		pasted = '';
	}
</script>

<dialog bind:this={dialog} {onclose} aria-labelledby="set-title">
	<div class="flex items-center justify-between gap-4">
		<h2 id="set-title" class="font-display text-3xl font-extrabold">{t.setTitle}</h2>
		<button type="button" class="btn p-2!" aria-label={t.close} onclick={() => dialog.close()}><Icon name="close" /></button>
	</div>

	<section>
		<h3>{t.setRedo}</h3>
		<p>{t.setRedoText}</p>
		<button type="button" class="btn" onclick={() => { restartOnboarding(); dialog.close(); }}>{t.setRedo}</button>
	</section>

	<section>
		<h3>{t.setCode}</h3>
		<p>{t.setCodeText}</p>
		<div class="flex flex-wrap gap-2">
			<input class="field grow" readonly value={code} aria-label={t.setCode} onfocus={(e) => e.currentTarget.select()} />
			<button type="button" class="btn" onclick={copy}><Icon name="copy" />{copied ? t.setCopied : t.setCopy}</button>
		</div>
		<label class="mt-4 block text-sm font-semibold" for="set-import">{t.setImport}</label>
		<div class="mt-1 flex flex-wrap gap-2">
			<input id="set-import" class="field grow" bind:value={pasted} placeholder={t.setImportPlaceholder} oninput={() => (importState = 'idle')} autocomplete="off" spellcheck="false" />
			<button type="button" class="btn" disabled={!pasted.trim()} onclick={importCode}>{t.setImportApply}</button>
		</div>
		<p class="mt-2 text-sm" role="status">
			{#if importState === 'error'}<span class="text-ch5">{t.setImportError}</span>{:else if importState === 'ok'}<span class="text-ok">{t.setImportOk}</span>{/if}
		</p>
	</section>

	<section>
		<h3>{t.setBlur}</h3>
		<div class="flex flex-wrap gap-2">
			{#each blurOptions as option (option.mode)}
				<button type="button" class="chip" aria-pressed={app.data.blur === option.mode} onclick={() => setBlur(option.mode)}>{option.label}</button>
			{/each}
		</div>
	</section>

	<section>
		<h3>{t.setReset}</h3>
		{#if confirmReset}
			<p>{t.setResetConfirm}</p>
			<div class="flex gap-2">
				<button type="button" class="btn" onclick={() => { resetAll(); dialog.close(); }}>{t.setResetYes}</button>
				<button type="button" class="btn" onclick={() => (confirmReset = false)}>{t.close}</button>
			</div>
		{:else}
			<button type="button" class="btn" onclick={() => (confirmReset = true)}>{t.setReset}</button>
		{/if}
	</section>

	<p class="mt-6 text-sm text-ink-2">{t.storageNote}</p>
</dialog>

<style>
	dialog {
		width: min(560px, calc(100vw - 24px));
		max-height: calc(100dvh - 24px);
		margin: auto;
		padding: 20px;
		border-radius: 18px;
		border: 1px solid var(--color-line);
		background: var(--color-panel);
		color: var(--color-ink);
	}
	dialog::backdrop {
		background: color-mix(in srgb, var(--color-night) 80%, transparent);
	}
	section {
		margin-top: 22px;
		padding-top: 18px;
		border-top: 1px solid var(--color-line);
	}
	h3 {
		font-weight: 700;
	}
	section p {
		margin: 2px 0 10px;
		font-size: 0.9375rem;
		color: var(--color-ink-2);
	}
	.field {
		min-width: 0;
		padding: 10px 12px;
		border-radius: 10px;
		border: 1px solid var(--color-edge);
		background: var(--color-night);
		color: var(--color-ink);
		font-variant-numeric: tabular-nums;
	}
</style>
