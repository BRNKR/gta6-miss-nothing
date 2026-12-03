<script lang="ts">
	import SpoilerImage from './SpoilerImage.svelte';
	import { missionPhoto } from '#lib/photos.ts';
	import { CHAPTERS } from '#lib/data/missions.ts';
	import { missionName, type Lang, type UI } from '#lib/i18n.ts';
	import { deadlineNumbers, mission, passedItems, type Progress } from '#lib/logic.ts';
	import { app, applyProgress } from '#lib/store.svelte.ts';

	let { lang, t }: { lang: Lang; t: UI } = $props();

	// Work on a draft so nothing is saved until the user finishes.
	let step = $state<1 | 2 | 3>(1);
	let chapter = $state<number | null>(app.data.onboarded || app.data.chapter > 0 ? app.data.chapter : null);
	let doneMissions = $state<number[]>([...app.data.missions]);
	let doneItems = $state<number[]>([...app.data.items]);

	const current = $derived((chapter ?? 0) + 1);
	const chapterMissions = $derived(deadlineNumbers.filter((n) => mission(n).ch === current));
	const draft = $derived<Progress>({ chapter: chapter ?? 0, missions: doneMissions, items: doneItems });
	const passed = $derived(passedItems(draft));
	const passedGroups = $derived(
		deadlineNumbers
			.map((n) => ({ n, entries: passed.filter((i) => i.deadline === n) }))
			.filter((g) => g.entries.length > 0)
	);
	const totalSteps = $derived(1 + (chapterMissions.length ? 1 : 0) + 1);

	const toggle = (list: number[], v: number) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

	function next() {
		if (step === 1) step = chapterMissions.length ? 2 : passed.length ? 3 : finish();
		else if (step === 2) step = passed.length ? 3 : finish();
		else finish();
	}
	function back() {
		step = step === 3 && chapterMissions.length ? 2 : 1;
	}
	function finish(): 3 {
		applyProgress(draft);
		return 3;
	}
	function setGroup(ids: number[], on: boolean) {
		doneItems = on ? [...new Set([...doneItems, ...ids])] : doneItems.filter((id) => !ids.includes(id));
	}
</script>

<div class="overlay" role="dialog" aria-modal="true" aria-labelledby="ob-title">
	<div class="sheet">
		<p class="text-sm text-ink-2">{t.obStep(step === 3 && !chapterMissions.length ? 2 : step, totalSteps)}</p>

		{#if step === 1}
			<h2 id="ob-title" class="title">{t.obChapterTitle}</h2>
			<p class="lead">{t.obChapterText}</p>
			<div class="mt-5 flex flex-col gap-2">
				{#each CHAPTERS as ch (ch)}
					<button
						type="button"
						class="option"
						class:selected={chapter === ch}
						class:passed={chapter !== null && ch < chapter}
						aria-pressed={chapter === ch}
						onclick={() => (chapter = ch)}
					>
						<span class="bar" style:background="var(--color-ch{ch})"></span>
						{t.chapter(ch)}
					</button>
				{/each}
				<button type="button" class="option" class:selected={chapter === 0} aria-pressed={chapter === 0} onclick={() => (chapter = 0)}>
					<span class="bar" style:background="var(--color-edge)"></span>
					{t.obNone}
				</button>
			</div>
		{:else if step === 2}
			<h2 id="ob-title" class="title">{t.obMissionsTitle(current)}</h2>
			<p class="lead">{t.obMissionsText}</p>
			<div class="mt-5 flex flex-col gap-2">
				{#each chapterMissions as n (n)}
					{@const m = mission(n)}
					<label class="option" class:selected={doneMissions.includes(n)}>
						<input class="tickbox" type="checkbox" checked={doneMissions.includes(n)} onchange={() => (doneMissions = toggle(doneMissions, n))} />
						 <SpoilerImage id="m{n}" src={missionPhoto(n)} alt={missionName(m, lang)} kind="story" unlocked={doneMissions.includes(n)} color="var(--color-ch{m.ch})" label={String(n)} revealLabel={t.reveal} closeLabel={t.close} />
						<span>{missionName(m, lang)}</span>
					</label>
				{/each}
			</div>
		{:else}
			<h2 id="ob-title" class="title">{t.obItemsTitle}</h2>
			<p class="lead">{t.obItemsText}</p>
			{#each passedGroups as group (group.n)}
				{@const m = mission(group.n)}
				{@const ids = group.entries.map((i) => i.id)}
				<div class="mt-6">
					<div class="flex flex-wrap items-center justify-between gap-2">
						<h3 class="flex items-center gap-2 font-semibold">
							<span class="dot" style:background="var(--color-ch{m.ch})"></span>
							{t.groupBefore(missionName(m, lang))}
						</h3>
						<span class="flex gap-2 text-sm">
							<button type="button" class="chip" onclick={() => setGroup(ids, true)}>{t.obAll}</button>
							<button type="button" class="chip" onclick={() => setGroup(ids, false)}>{t.obNothing}</button>
						</span>
					</div>
					<div class="mt-2 flex flex-col gap-2">
						{#each group.entries as item (item.id)}
							{@const texts = item[lang] ?? item.de}
							<label class="option" class:selected={doneItems.includes(item.id)}>
								<input class="tickbox" type="checkbox" checked={doneItems.includes(item.id)} onchange={() => (doneItems = toggle(doneItems, item.id))} />
								<span>
									<span class="block font-semibold">{texts.reward}</span>
									{#if texts.find !== texts.reward}<span class="block text-sm text-ink-2">{texts.find}</span>{/if}
								</span>
							</label>
						{/each}
					</div>
				</div>
			{/each}
		{/if}

		<div class="actions">
			{#if step > 1}<button type="button" class="btn" onclick={back}>{t.obBack}</button>{/if}
			<button type="button" class="btn btn-primary grow" disabled={chapter === null} onclick={next}>
				{step === 3 || (step === 2 && !passed.length) || (step === 1 && !chapterMissions.length && !passed.length) ? t.obFinish : t.obNext}
			</button>
		</div>
	</div>
</div>

<style>
	.overlay {
		position: fixed;
		inset: 0;
		z-index: 50;
		overflow-y: auto;
		background: var(--color-night);
	}
	.sheet {
		max-width: 560px;
		margin: 0 auto;
		padding: 24px 16px 120px;
	}
	.title {
		margin-top: 8px;
		font-family: var(--font-display);
		font-weight: 800;
		font-size: clamp(1.9rem, 6vw, 2.6rem);
		line-height: 1.05;
		text-wrap: balance;
	}
	.lead {
		margin-top: 8px;
		color: var(--color-ink-2);
		max-width: 46ch;
	}
	.option {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 52px;
		padding: 10px 14px;
		border-radius: 12px;
		border: 2px solid transparent;
		background: var(--color-panel);
		text-align: left;
		color: var(--color-ink);
	}
	.option.selected {
		border-color: var(--color-sun);
	}
	.option.passed {
		color: var(--color-ink-2);
	}
	.bar {
		width: 6px;
		height: 30px;
		border-radius: 3px;
		flex: none;
	}
	.dot {
		width: 10px;
		height: 10px;
		border-radius: 5px;
		flex: none;
	}
	.actions {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		display: flex;
		gap: 10px;
		justify-content: center;
		padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
		background: color-mix(in srgb, var(--color-night) 92%, transparent);
		border-top: 1px solid var(--color-line);
	}
	.actions :global(.btn) {
		max-width: 420px;
	}
</style>
