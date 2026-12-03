// The user's progress. Lives only in this browser (localStorage); nothing is sent to a server.
import type { Progress } from './logic';

export type BlurMode = 'all' | 'story' | 'none';
type Saved = Progress & { onboarded: boolean; blur: BlurMode; revealed: string[] };

const KEY = 'gta6-miss-nothing.v1';

const defaults = (): Saved => ({
	chapter: 0,
	missions: [],
	items: [],
	onboarded: false,
	blur: 'story',
	revealed: []
});

/** ready turns true once the saved state has been read in the browser. */
export const app = $state({ ready: false, data: defaults() });

export function load() {
	try {
		const raw = localStorage.getItem(KEY);
		if (raw) app.data = { ...defaults(), ...JSON.parse(raw) };
	} catch {
		// Storage can be blocked (private mode, strict settings). The page still works for this visit.
	}
	app.ready = true;
}

function save() {
	try {
		localStorage.setItem(KEY, JSON.stringify(app.data));
	} catch {
		// See load().
	}
}

const toggle = <T,>(list: T[], value: T) =>
	list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

export function toggleItem(id: number) {
	app.data.items = toggle(app.data.items, id);
	save();
}

export function toggleMission(n: number) {
	app.data.missions = toggle(app.data.missions, n);
	save();
}

export function reveal(key: string) {
	if (!app.data.revealed.includes(key)) app.data.revealed = [...app.data.revealed, key];
	save();
}

export function setBlur(mode: BlurMode) {
	app.data.blur = mode;
	save();
}

export function applyProgress(p: Progress) {
	app.data.chapter = p.chapter;
	app.data.missions = [...p.missions];
	app.data.items = [...p.items];
	app.data.onboarded = true;
	save();
}

export function restartOnboarding() {
	app.data.onboarded = false;
	save();
}

export function resetAll() {
	app.data = defaults();
	save();
}
