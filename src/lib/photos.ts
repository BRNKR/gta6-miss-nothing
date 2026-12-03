// Photos the site owner dropped into photos/. scripts/photos.mjs converts them to WebP before every build,
// and this module picks up whatever exists. A missing photo simply means the placeholder tile is shown.
const files = import.meta.glob('./generated/photos/*.webp', {
	eager: true,
	query: '?url',
	import: 'default'
}) as Record<string, string>;

const byName = new Map(
	Object.entries(files).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, -'.webp'.length), url])
);

export const missionPhoto = (n: number): string | undefined => byName.get(`mission-${n}`);
export const itemPhoto = (id: number): string | undefined => byName.get(`item-${id}`);
export const photoCount = byName.size;
