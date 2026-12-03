// Turns the photos in photos/ into small WebP files the site can load quickly.
// Runs automatically before "npm run dev", "npm run check" and "npm run build".
//
// Accepted names: mission-<number> and item-<id>, as .jpg, .jpeg, .png or .webp (see photos/PHOTO-LIST.txt).
// More photos of the same mission or entry: item-21-2.jpg, item-21-3.jpg, ... The site shows item-21 on the
// tile and all of them in a gallery when the photo is enlarged. Anything else in the folder is reported and skipped.
//
// Photos by other people need a credit in photos/credits.json (see photos/README.txt). The credits of
// existing photos are checked and copied to src/lib/generated/credits.json. A broken credits file stops the
// build, so a photo is never published without its credit.

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, parse } from 'node:path';
import sharp from 'sharp';

const SOURCE = 'photos';
const TARGET = 'src/lib/generated/photos';
const CREDITS_SOURCE = join(SOURCE, 'credits.json');
const CREDITS_TARGET = 'src/lib/generated/credits.json';
const NAME = /^(mission|item)-\d+(-\d+)?$/;
const EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

// The site shows photos at 16:9. Wider or taller photos still work, the tile just crops them.
const OUTPUT_WIDTH = 1280;
const RATIO = 16 / 9;
const RATIO_TOLERANCE = 0.03;
// Guidance for uploads, not hard limits: files above these values only trigger a warning.
const MAX_BYTES = 5 * 1024 * 1024;
const MAX_WIDTH = 3840;

rmSync(TARGET, { recursive: true, force: true });
mkdirSync(TARGET, { recursive: true });

const files = existsSync(SOURCE) ? readdirSync(SOURCE) : [];
const prepared = new Set();

for (const file of files) {
	const { name, ext } = parse(file);
	const key = name.toLowerCase();
	if (!EXTENSIONS.has(ext.toLowerCase())) continue; // PHOTO-LIST.txt, README.txt and the like
	if (!NAME.test(key)) {
		console.warn(`photos: skipped "${file}", the name does not match (expected e.g. mission-57.jpg, item-21.png or item-21-2.jpg)`);
		continue;
	}
	const input = join(SOURCE, file);
	const stats = statSync(input);
	if (!stats.isFile()) continue;

	const image = sharp(input).rotate();
	const { width = 0, height = 0 } = await image.metadata();
	if (stats.size > MAX_BYTES) {
		console.warn(`photos: "${file}" is ${(stats.size / 1024 / 1024).toFixed(1)} MB, please keep uploads under 5 MB`);
	}
	if (width > MAX_WIDTH) {
		console.warn(`photos: "${file}" is ${width} px wide, 1920 px is enough (maximum 3840 px)`);
	}
	if (height > 0 && Math.abs(width / height - RATIO) > RATIO * RATIO_TOLERANCE) {
		console.warn(`photos: "${file}" is ${width}×${height}, not 16:9, so the tile will crop it`);
	}

	await image
		.resize({ width: OUTPUT_WIDTH, withoutEnlargement: true })
		.webp({ quality: 78 })
		.toFile(join(TARGET, `${key}.webp`));
	prepared.add(key);
}

console.log(`photos: prepared ${prepared.size} image(s)`);

// ---- Credits ----

const fail = (message) => {
	console.error(`photos: ${CREDITS_SOURCE}: ${message}`);
	process.exit(1);
};
const isUrl = (value) => typeof value === 'string' && /^https?:\/\/\S+$/.test(value);

let raw = {};
if (existsSync(CREDITS_SOURCE)) {
	try {
		raw = JSON.parse(readFileSync(CREDITS_SOURCE, 'utf8'));
	} catch (e) {
		fail(`not valid JSON (${e.message})`);
	}
	if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) fail('must be an object { "item-21": { ... } }');
}

const credits = {};
for (const [key, credit] of Object.entries(raw)) {
	// Credits of candidate photos in photos/_review/ (review-item-21-c1, ...) wait there until the photo is chosen.
	if (key.startsWith('review-')) continue;
	if (!NAME.test(key)) fail(`"${key}" is not a photo name (expected e.g. mission-57, item-21 or item-21-2, without .jpg)`);
	if (typeof credit !== 'object' || credit === null) fail(`"${key}" must be an object`);
	// Other fields ("note", "permission", ...) are for the site owner only and stay out of the site.
	const { author, url, license, licenseUrl } = credit;
	if (typeof author !== 'string' || !author.trim()) fail(`"${key}" needs "author"`);
	if (!isUrl(url)) fail(`"${key}" needs "url" (https://...)`);
	if (license !== undefined && (typeof license !== 'string' || !license.trim())) fail(`"${key}": "license" must be text`);
	if (licenseUrl !== undefined && !isUrl(licenseUrl)) fail(`"${key}": "licenseUrl" must be a link (https://...)`);
	if (!prepared.has(key)) {
		console.warn(`photos: credit for "${key}" has no photo yet, it is not shown`);
		continue;
	}
	credits[key] = { author: author.trim(), url, ...(license ? { license: license.trim() } : {}), ...(licenseUrl ? { licenseUrl } : {}) };
}

writeFileSync(CREDITS_TARGET, JSON.stringify(credits, null, '\t') + '\n');
const own = prepared.size - Object.keys(credits).length;
console.log(`photos: ${Object.keys(credits).length} photo(s) with credit, ${own} own photo(s)`);
