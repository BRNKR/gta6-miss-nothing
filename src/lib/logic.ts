import { items, type Item } from './data/items';
import { missions, type Mission } from './data/missions';

export type Status = 'now' | 'later' | 'anytime' | 'missed' | 'done';
export const STATUSES: Status[] = ['now', 'later', 'anytime', 'missed', 'done'];

/** What the user has done. chapter = last fully completed chapter (0 = none). */
export type Progress = { chapter: number; missions: number[]; items: number[] };

const byNumber = new Map(missions.map((m) => [m.n, m]));
export const mission = (n: number): Mission => byNumber.get(n)!;

/** Story missions that close off at least one checklist entry, in story order. */
export const deadlineNumbers: number[] = [
	...new Set(items.map((i) => i.deadline).filter((d): d is number => d !== null))
].sort((a, b) => a - b);

export function missionDone(p: Progress, n: number): boolean {
	return mission(n).ch <= p.chapter || p.missions.includes(n);
}

/** The next deadline mission the user has not completed yet, or null when all are done. */
export function nextDeadline(p: Progress): number | null {
	return deadlineNumbers.find((n) => !missionDone(p, n)) ?? null;
}

export function itemStatus(item: Item, p: Progress, next = nextDeadline(p)): Status {
	if (p.items.includes(item.id)) return 'done';
	if (item.deadline === null) return 'anytime';
	if (missionDone(p, item.deadline)) return 'missed';
	return item.deadline === next ? 'now' : 'later';
}

/** Entries whose deadline has already passed for this progress (asked during onboarding). */
export function passedItems(p: Progress): Item[] {
	return items.filter((i) => i.deadline !== null && missionDone(p, i.deadline));
}

// --- Share code -----------------------------------------------------------
// Layout (version 1): 1 byte chapter, 16 bytes item bits, 16 bytes mission bits, as base64url.
// Bit index = id - 1, so IDs must stay stable. 16 bytes leave room for 128 entries each.

const PREFIX = 'v1-';
const FIELD_BYTES = 16;

function setBits(bytes: Uint8Array, offset: number, ids: number[]) {
	for (const id of ids) {
		const bit = id - 1;
		if (bit < 0 || bit >= FIELD_BYTES * 8) continue;
		bytes[offset + (bit >> 3)] |= 1 << (bit & 7);
	}
}

function readBits(bytes: Uint8Array, offset: number): number[] {
	const ids: number[] = [];
	for (let bit = 0; bit < FIELD_BYTES * 8; bit++) {
		if (bytes[offset + (bit >> 3)] & (1 << (bit & 7))) ids.push(bit + 1);
	}
	return ids;
}

export function encodeProgress(p: Progress): string {
	const bytes = new Uint8Array(1 + 2 * FIELD_BYTES);
	bytes[0] = p.chapter;
	setBits(bytes, 1, p.items);
	setBits(bytes, 1 + FIELD_BYTES, p.missions);
	const b64 = btoa(String.fromCharCode(...bytes));
	return PREFIX + b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeProgress(code: string): Progress | null {
	const trimmed = code.trim();
	if (!trimmed.startsWith(PREFIX)) return null;
	try {
		const b64 = trimmed.slice(PREFIX.length).replace(/-/g, '+').replace(/_/g, '/');
		const bin = atob(b64);
		if (bin.length !== 1 + 2 * FIELD_BYTES) return null;
		const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
		const chapter = bytes[0];
		if (chapter > 5) return null;
		const knownItems = new Set(items.map((i) => i.id));
		return {
			chapter,
			items: readBits(bytes, 1).filter((id) => knownItems.has(id)),
			missions: readBits(bytes, 1 + FIELD_BYTES).filter((n) => byNumber.has(n))
		};
	} catch {
		return null;
	}
}
