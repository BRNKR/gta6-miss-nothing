// Writes photos/PHOTO-LIST.txt: every photo the site can show, with its exact file name.
// Run with "npm run photo-list" after entries or missions have changed.

import { writeFileSync } from 'node:fs';
import { items, type Category } from '../src/lib/data/items.ts';
import { missions } from '../src/lib/data/missions.ts';

const CATEGORY: Record<Category, string> = {
	car: 'Car',
	weapon: 'Weapon',
	money: 'Money',
	mission: 'Mission',
	collectible: 'Collectible',
	hideout: 'Hideout',
	other: 'Other'
};
const IMPORTANT: Category[] = ['car', 'weapon', 'hideout'];

const mission = (n: number) => missions.find((m) => m.n === n)!;
const title = (n: number) => {
	const m = mission(n);
	return m.de === m.en ? m.en : `${m.en} / ${m.de}`;
};
const pad = (text: string, width: number) => text.padEnd(width, ' ');

const deadlines = [...new Set(items.map((i) => i.deadline).filter((d): d is number => d !== null))].sort(
	(a, b) => a - b
);

const lines: string[] = [];
const line = (text = '') => lines.push(text);
const entry = (i: (typeof items)[number]) =>
	line(`[ ] ${pad(`item-${i.id}.jpg`, 18)}${IMPORTANT.includes(i.cat) ? '* ' : '  '}${pad(CATEGORY[i.cat], 14)}${i.de.find}`);

line('GTA 6: Miss nothing – photo list');
line('================================');
line();
line('How it works:');
line('  1. Take a screenshot in the game and copy it to your computer.');
line('  2. Name the file exactly as listed below and put it into this folder (photos/).');
line('  3. Upload it. The photo appears automatically the next time the site is built.');
line();
line('Photo format:');
line('  Aspect ratio   16:9, landscape (the native PS5 and Xbox screenshot format)');
line('  Recommended    1920 x 1080 px, JPG, under 1 MB');
line('  Maximum        3840 x 2160 px and 5 MB per file');
line('  File types     .jpg, .jpeg, .png or .webp (the list says .jpg, "mission-57.png" works too)');
line('  The site scales every photo down to 1280 px width, so larger files add nothing.');
line('  Other aspect ratios still work, but the preview tile crops them to 16:9.');
line();
line('Rules:');
line('  - Without a photo the site shows a tile in the chapter colour (mission number or pictogram).');
line('  - Photos of missions and of entries in the category "Mission" stay blurred on the site until');
line('    the visitor reveals or ticks them. Still, please avoid endings and big plot twists.');
line('  - Photos by other people: only with their written permission or under a licence that allows it');
line('    (e.g. CC BY). Add the credit to photos/credits.json, see README.txt. Candidates: CANDIDATES.md.');
line();
line('What to capture, by category:');
line('  Mission       a typical scene or the starting point, without spoilers');
line('  Car           the vehicle, three-quarter front view');
line('  Weapon        the weapon in the weapon wheel or in hand');
line('  Hideout       the building from outside');
line('  Collectible   the place where it is found');
line('  Money         optional, for example the location or the buyer');
line('  Other         optional');
line();
line('A * marks the photos that add the most (missions, cars, weapons, hideouts).');
line('Entry titles are in German (English texts: src/lib/data/items.en.ts).');
line(`Total: ${deadlines.length} missions and ${items.length} entries.`);
line();
line();
line(`A. MISSIONS (${deadlines.length})`);
line('----------------');
line('Shown during onboarding and above the matching group in the list.');
line();
for (const n of deadlines) {
	line(`[ ] ${pad(`mission-${n}.jpg`, 18)}* ${pad(`Chapter ${mission(n).ch}`, 14)}${title(n)}`);
}
line();
line();
line(`B. ENTRIES WITH A DEADLINE (${items.filter((i) => i.deadline !== null).length})`);
line('-------------------------------');
for (const n of deadlines) {
	line();
	line(`Before "${title(n)}", chapter ${mission(n).ch}`);
	for (const i of items.filter((item) => item.deadline === n)) entry(i);
}
line();
line();
line(`C. ANYTIME (${items.filter((i) => i.deadline === null).length})`);
line('---------------');
line();
for (const i of items.filter((item) => item.deadline === null)) entry(i);
line();

writeFileSync('photos/PHOTO-LIST.txt', lines.join('\n'), 'utf-8');
console.log(`photos/PHOTO-LIST.txt written: ${deadlines.length} missions, ${items.length} entries`);
