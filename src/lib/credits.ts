// Credits for photos by other people. The site owner keeps them in photos/credits.json;
// scripts/photos.mjs checks that file and copies the credits of existing photos to src/lib/generated/credits.json.

/** One credit as written in photos/credits.json, keyed by photo name (mission-57, item-21). */
export type RawCredit = {
	author: string;
	url: string;
	license?: string;
	licenseUrl?: string;
};

/** A credit with its footnote number, as the site shows it. */
export type Credit = RawCredit & { key: string; n: number };

/** Splits a photo name into the mission/entry it belongs to and its place in the gallery: item-21-3 -> item-21, 3. */
export function photoName(name: string): { base: string; index: number } {
	const m = name.match(/^((?:mission|item)-\d+)(?:-(\d+))?$/);
	return m ? { base: m[1], index: m[2] ? Number(m[2]) : 1 } : { base: name, index: 1 };
}

/**
 * Numbers the credits in the order the photos appear on the site (missions first, then entries, each with
 * its gallery in order), so the footnotes read top to bottom. Photos missing from `order` follow alphabetically.
 */
export function numberCredits(raw: Record<string, RawCredit>, order: string[]): Credit[] {
	const rank = new Map(order.map((key, i) => [key, i]));
	const sortKey = (name: string) => {
		const { base, index } = photoName(name);
		return [rank.get(base) ?? Infinity, index] as const;
	};
	return Object.keys(raw)
		.sort((a, b) => {
			const [ra, ia] = sortKey(a);
			const [rb, ib] = sortKey(b);
			return ra - rb || ia - ib || a.localeCompare(b);
		})
		.map((key, i) => ({ ...raw[key], key, n: i + 1 }));
}
