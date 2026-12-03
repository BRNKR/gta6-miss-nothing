import { describe, expect, it } from 'vitest';
import { items } from './data/items';
import { missionSummaries } from './data/mission-summaries';
import { missions } from './data/missions';
import { source } from './data/sources';
import {
	decodeProgress,
	deadlineNumbers,
	encodeProgress,
	itemStatus,
	missionDone,
	nextDeadline,
	passedItems,
	type Progress
} from './logic';

const fresh: Progress = { chapter: 0, missions: [], items: [] };
const item = (id: number) => items.find((i) => i.id === id)!;

describe('data', () => {
	it('has a German and an English summary for every deadline mission', () => {
		for (const n of deadlineNumbers) {
			expect(missionSummaries[n]?.de, `mission ${n} de`).toBeTruthy();
			expect(missionSummaries[n]?.en, `mission ${n} en`).toBeTruthy();
		}
	});

	it('has an English text for every entry', () => {
		for (const i of items) {
			expect(i.en, `item ${i.id}`).toBeDefined();
			for (const field of ['reward', 'find', 'how'] as const) expect(i.en![field], `item ${i.id} ${field}`).not.toBe('');
			// A note in one language needs one in the other.
			expect(Boolean(i.en!.note), `item ${i.id} note`).toBe(Boolean(i.de.note));
		}
	});

	it('has 94 missions and 84 entries with unique ids', () => {
		expect(missions).toHaveLength(94);
		expect(items).toHaveLength(84);
		expect(new Set(items.map((i) => i.id)).size).toBe(84);
		expect(missions.map((m) => m.n)).toEqual(Array.from({ length: 94 }, (_, i) => i + 1));
	});
	it('has 13 deadline missions, 44 dated entries and 40 anytime entries', () => {
		expect(deadlineNumbers).toEqual([11, 17, 18, 20, 35, 57, 58, 60, 62, 78, 85, 86, 93]);
		expect(items.filter((i) => i.deadline !== null)).toHaveLength(44);
		expect(items.filter((i) => i.deadline === null)).toHaveLength(40);
	});
});

describe('status', () => {
	it('marks only the next deadline as urgent at the start', () => {
		expect(nextDeadline(fresh)).toBe(11);
		expect(itemStatus(item(78), fresh)).toBe('now');
		expect(itemStatus(item(1), fresh)).toBe('later');
		expect(itemStatus(item(2), fresh)).toBe('later');
		expect(itemStatus(item(42), fresh)).toBe('anytime');
	});
	it('treats everything in completed chapters as missed unless ticked', () => {
		const p: Progress = { chapter: 2, missions: [], items: [14] };
		expect(missionDone(p, 35)).toBe(true);
		expect(itemStatus(item(9), p)).toBe('missed');
		expect(itemStatus(item(14), p)).toBe('done');
		expect(nextDeadline(p)).toBe(57);
		expect(itemStatus(item(17), p)).toBe('now');
		expect(itemStatus(item(20), p)).toBe('later');
		expect(passedItems(p)).toHaveLength(20);
	});
	it('handles deadline missions done out of order', () => {
		const p: Progress = { chapter: 2, missions: [58], items: [] };
		expect(itemStatus(item(18), p)).toBe('missed');
		expect(nextDeadline(p)).toBe(57);
	});
	it('only uses known source keys and missions', () => {
		for (const entry of items) {
			expect(entry.refs.length).toBeGreaterThan(0);
			for (const key of entry.refs) expect(() => source(key)).not.toThrow();
			if (entry.deadline !== null) expect(missions.some((m) => m.n === entry.deadline)).toBe(true);
		}
	});
	it('has no next deadline after the story', () => {
		const p: Progress = { chapter: 5, missions: [], items: [] };
		expect(nextDeadline(p)).toBeNull();
		expect(itemStatus(item(41), p)).toBe('missed');
		expect(itemStatus(item(77), p)).toBe('anytime');
	});
});

describe('share code', () => {
	it('round-trips progress', () => {
		const p: Progress = { chapter: 3, missions: [78, 85], items: [1, 8, 20, 77] };
		const code = encodeProgress(p);
		expect(code).toMatch(/^v1-[A-Za-z0-9_-]+$/);
		expect(decodeProgress(code)).toEqual(p);
	});
	it('rejects garbage', () => {
		expect(decodeProgress('hello')).toBeNull();
		expect(decodeProgress('v1-abc')).toBeNull();
	});
});
