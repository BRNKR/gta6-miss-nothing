// Photos the site owner dropped into photos/. scripts/photos.mjs converts them to WebP before every build,
// and this module picks up whatever exists. A missing photo simply means the placeholder tile is shown.
// A mission or entry can have several photos (item-21, item-21-2, ...): the first is the tile, all of them
// form the gallery of the enlarged view.
import { numberCredits, photoName, type Credit, type RawCredit } from './credits';
import { items } from './data/items';
import { missions } from './data/missions';

export type Photo = { name: string; src: string; credit?: Credit };

const files = import.meta.glob('./generated/photos/*.webp', {
	eager: true,
	query: '?url',
	import: 'default'
}) as Record<string, string>;

const urls = new Map(
	Object.entries(files).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, -'.webp'.length), url])
);

// Credits for photos by other people (photos/credits.json), numbered as footnotes in page order.
const creditFiles = import.meta.glob('./generated/credits.json', { eager: true, import: 'default' }) as Record<
	string,
	Record<string, RawCredit>
>;
const order = [...missions.map((m) => `mission-${m.n}`), ...items.map((i) => `item-${i.id}`)];

export const credits: Credit[] = numberCredits(Object.values(creditFiles)[0] ?? {}, order).filter((c) => urls.has(c.key));
const creditByName = new Map(credits.map((c) => [c.key, c]));

const galleries = new Map<string, Photo[]>();
for (const name of [...urls.keys()].sort((a, b) => photoName(a).index - photoName(b).index || a.localeCompare(b))) {
	const { base } = photoName(name);
	galleries.set(base, [...(galleries.get(base) ?? []), { name, src: urls.get(name)!, credit: creditByName.get(name) }]);
}

/** All photos of a mission or entry, main photo first. Empty if there is none. */
export const missionPhotos = (n: number): Photo[] => galleries.get(`mission-${n}`) ?? [];
export const itemPhotos = (id: number): Photo[] => galleries.get(`item-${id}`) ?? [];
export const photoCount = urls.size;
