// Turns the photos in photos/ into small WebP files the site can load quickly.
// Runs automatically before "npm run dev", "npm run check" and "npm run build".
//
// Accepted names: mission-<number> and item-<id>, as .jpg, .jpeg, .png or .webp
// (see photos/PHOTO-LIST.txt). Anything else in the folder is reported and skipped.

import { existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join, parse } from 'node:path';
import sharp from 'sharp';

const SOURCE = 'photos';
const TARGET = 'src/lib/generated/photos';
const NAME = /^(mission|item)-\d+$/;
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
let converted = 0;

for (const file of files) {
	const { name, ext } = parse(file);
	const key = name.toLowerCase();
	if (!EXTENSIONS.has(ext.toLowerCase())) continue; // PHOTO-LIST.txt, README.txt and the like
	if (!NAME.test(key)) {
		console.warn(`photos: skipped "${file}", the name does not match (expected e.g. mission-57.jpg or item-21.png)`);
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
	converted++;
}

console.log(`photos: prepared ${converted} image(s)`);
