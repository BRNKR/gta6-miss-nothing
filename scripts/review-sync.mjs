// Mirrors the candidate photos in photos/_review/ into photos/, so the site shows them (npm run review:sync).
//
// For every mission and entry, its candidates (sorted by name, as on the review page) become
// item-21.jpg (the tile), item-21-2.jpg, item-21-3.jpg, ... (the gallery), and their credits are copied
// from review-... to item-21, item-21-2, ... in photos/credits.json.
//
// Safe to run again after more sorting: the script remembers the files it created in photos/.review-sync.json
// and only ever replaces or deletes those. Your own photos in photos/ are never touched: a mission or entry
// that already has an own photo is skipped. Files in photos/_review/ are only read.
//
// Careful: everything in photos/ is published with the next build on GitHub. Push synced photos only once
// their authors have agreed or their licence allows it.

import { copyFileSync, existsSync, lstatSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const PHOTOS = 'photos';
const REVIEW = join(PHOTOS, '_review');
const CREDITS = join(PHOTOS, 'credits.json');
const MANIFEST = join(PHOTOS, '.review-sync.json');
const CANDIDATE = /^review-((?:mission|item)-\d+)-[\w-]+\.(jpg|png|webp)$/; // .avif is not accepted by the build
const PHOTO = /^((?:mission|item)-\d+)(?:-\d+)?\.(jpe?g|png|webp)$/i;

const readJson = (path, fallback) => (existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : fallback);
const stem = (file) => file.replace(/\.[^.]+$/, '');

const synced = new Set(readJson(MANIFEST, { files: [] }).files);
const credits = readJson(CREDITS, {});

// Candidates per mission/entry, in name order.
const candidates = new Map();
for (const file of readdirSync(REVIEW).sort()) {
	const m = file.match(CANDIDATE);
	if (m && lstatSync(join(REVIEW, file)).isFile()) candidates.set(m[1], [...(candidates.get(m[1]) ?? []), file]);
}

// Own photos: files in photos/ that this script did not create.
const own = new Set();
for (const file of readdirSync(PHOTOS)) {
	const m = file.match(PHOTO);
	if (m && !synced.has(file)) own.add(m[1]);
}

const wanted = new Map(); // target file in photos/ -> candidate file in photos/_review/
const skipped = [];
for (const [key, files] of candidates) {
	if (own.has(key)) {
		skipped.push(key);
		continue;
	}
	files.forEach((file, i) => wanted.set(`${key}${i === 0 ? '' : `-${i + 1}`}.${file.split('.').pop()}`, file));
}

// Remove synced files that are no longer wanted, and their credits.
let removed = 0;
for (const file of synced) {
	delete credits[stem(file)];
	if (wanted.has(file)) continue;
	const path = join(PHOTOS, file);
	if (existsSync(path) && lstatSync(path).isFile()) {
		unlinkSync(path);
		removed++;
	}
}

// Copy the wanted files and write their credits.
for (const [target, file] of wanted) {
	copyFileSync(join(REVIEW, file), join(PHOTOS, target));
	const c = credits[stem(file)];
	if (c) {
		const { author, url, license, licenseUrl, note } = c;
		credits[stem(target)] = {
			author,
			url,
			...(license ? { license } : {}),
			...(licenseUrl ? { licenseUrl } : {}),
			note: [`Aus ${file}`, note].filter(Boolean).join(' | ')
		};
	} else {
		console.warn(`review:sync: no credit for ${file} in credits.json, ${target} would count as an own photo`);
	}
}

writeFileSync(CREDITS, JSON.stringify(credits, null, '\t') + '\n');
writeFileSync(MANIFEST, JSON.stringify({ files: [...wanted.keys()].sort() }, null, '\t') + '\n');

const keys = new Set([...wanted.values()].map((f) => f.match(CANDIDATE)[1]));
console.log(`review:sync: ${wanted.size} photo(s) for ${keys.size} missions/entries in photos/, ${removed} old one(s) removed`);
if (skipped.length) console.log(`review:sync: skipped (own photo exists): ${skipped.join(', ')}`);
console.log('review:sync: these photos are published with the next push. Push only those you have permission for.');
