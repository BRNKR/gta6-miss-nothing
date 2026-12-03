import { describe, expect, it } from 'vitest';
import { numberCredits, photoName } from './credits';

const credit = (author: string) => ({ author, url: `https://example.com/${author}` });

describe('numberCredits', () => {
	it('numbers credits in display order, unknown keys last', () => {
		const raw = { 'item-5': credit('c'), 'item-99': credit('d'), 'mission-11': credit('a'), 'item-78': credit('b') };
		const order = ['mission-11', 'item-78', 'item-5'];
		expect(numberCredits(raw, order).map((c) => [c.n, c.key, c.author])).toEqual([
			[1, 'mission-11', 'a'],
			[2, 'item-78', 'b'],
			[3, 'item-5', 'c'],
			[4, 'item-99', 'd']
		]);
	});

	it('puts gallery photos right after their main photo', () => {
		const raw = { 'item-5-10': credit('e'), 'item-78': credit('b'), 'item-5-2': credit('d'), 'item-5': credit('c'), 'mission-11-2': credit('a') };
		const order = ['mission-11', 'item-78', 'item-5'];
		expect(numberCredits(raw, order).map((c) => c.key)).toEqual(['mission-11-2', 'item-78', 'item-5', 'item-5-2', 'item-5-10']);
	});

	it('returns nothing without credits', () => {
		expect(numberCredits({}, ['mission-11'])).toEqual([]);
	});
});

describe('photoName', () => {
	it('splits main and gallery photos', () => {
		expect(photoName('item-21')).toEqual({ base: 'item-21', index: 1 });
		expect(photoName('item-21-3')).toEqual({ base: 'item-21', index: 3 });
		expect(photoName('mission-57-2')).toEqual({ base: 'mission-57', index: 2 });
	});
});
