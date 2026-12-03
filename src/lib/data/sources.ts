// Sources behind the checklist. Every entry in items.ts points to the sources it was checked against.
// Last full check: 3 December 2026. "unreachable" = the page could not be read during that check.
export type Source = {
	key: string;
	name: string;
	url: string;
	topic: { de: string; en: string };
	unreachable?: boolean;
};

const s = (key: string, name: string, url: string, de: string, en: string, unreachable = false): Source => ({
	key,
	name,
	url,
	topic: { de, en },
	...(unreachable ? { unreachable } : {})
});

export const sources: Source[] = [
	// Mission lists
	s('litop', 'Litop', 'https://www.litop.org/guides/mission-list.html', 'Missionsliste (englisch)', 'Mission list (English)'),
	s('timesaver', 'Timesaver', 'https://timesaver.gg/blog/gta-6-missions', 'Missionsliste (englisch)', 'Mission list (English)'),
	s('redbull', 'Red Bull DE', 'https://www.redbull.com/de-de/gta-6-missionen-kapitel-uebersicht', 'Deutsche Missionstitel', 'German mission titles'),
	s('giga', 'GIGA', 'https://www.giga.de/games/gta-6-komplettloesung-fuer-alle-story-missionen--01M7SNGT6ZP1QV3341Q2EGZCWK', 'Deutsche Missionstitel, Kapitel 1 und 2', 'German mission titles, chapters 1 and 2'),
	s('esports', 'esports.ch', 'https://esports.ch/library/game-guides/gta-6/gta-6-missionen/', 'Deutsche Missionstitel (teils eigene Übersetzungen)', 'German mission titles (partly own translations)'),
	s('gamepro', 'GamePro', 'https://www.gamepro.de/artikel/gta-6-alle-hauptmissionen,3463802.html', 'Deutsche Missionstitel', 'German mission titles', true),
	// Missables by chapter
	s('metaforge1', 'Metaforge', 'https://metaforge.app/gta-6/gta-6-chapter-1-missables-point-of-no-return', 'Verpassbares in Kapitel 1', 'Chapter 1 missables'),
	s('gamechecklists', 'game-checklists.com', 'https://game-checklists.com/gta6/guides/missables/', 'Verpassbares in allen Kapiteln', 'Missables in all chapters'),
	s('gta6wiki', 'GTA 6 Wiki', 'https://gta6info.com/wiki/Missable_Content_and_Points_of_No_Return', 'Verpassbares in Kapitel 1 bis 3', 'Chapter 1 to 3 missables'),
	s('techwiser2', 'TechWiser', 'https://techwiser.com/gta-6-chapter-2-before-you-finish/', 'Verpassbares in Kapitel 2', 'Chapter 2 missables'),
	s('metaforge2', 'Metaforge', 'https://metaforge.app/gta-6/gta-6-chapter-2-missables-point-of-no-return', 'Verpassbares in Kapitel 2', 'Chapter 2 missables'),
	s('retrobroker', 'Retrobroker', 'https://retrobroker.com/en-US/us/blog/gta-6-chapter-2-checklist', 'Verpassbares in Kapitel 2', 'Chapter 2 missables', true),
	s('beebom3', 'Beebom', 'https://beebom.com/gta-6-chapter-3-missables-items/', 'Verpassbares in Kapitel 3', 'Chapter 3 missables'),
	s('vice3', 'Vice', 'https://www.vice.com/en/article/gta-6-chapter-3-length-missions-missables/', 'Verpassbares in Kapitel 3', 'Chapter 3 missables'),
	s('bo3', 'Bo3.gg', 'https://bo3.gg/games/articles/gta-6-chapter-3-missables-what-you-can-lose-before-the-cartel-heist-and-how-to-keep-it', 'Verpassbares in Kapitel 3', 'Chapter 3 missables', true),
	s('beebom4', 'Beebom', 'https://beebom.com/gta-6-chapter-4-missables-items/', 'Verpassbares in Kapitel 4', 'Chapter 4 missables'),
	s('vice4', 'Vice', 'https://www.vice.com/en/article/gta-6-chapter-4-length-missions-missables/', 'Verpassbares in Kapitel 4', 'Chapter 4 missables'),
	s('metaforge4', 'Metaforge', 'https://metaforge.app/gta-6/gta-6-chapter-4-missables-point-of-no-return', 'Verpassbares in Kapitel 4', 'Chapter 4 missables'),
	s('zero1', 'Zero1', 'https://zero1.gg/guides/gta-6-chapter-5-walkthrough', 'Kapitel 5 und Enden', 'Chapter 5 and endings'),
	s('playdayCh5', 'PlayDay', 'https://playday.one/2026/11/27/gta-6-chapter-5-things-not-to-miss/', 'Kapitel 5', 'Chapter 5'),
	// Single topics
	s('shacknews', 'Shacknews', 'https://www.shacknews.com/article/151516/1010-murals-locations-grotti-snapmatic-gta6', 'Grotti Cheetah 1010', 'Grotti Cheetah 1010'),
	s('beebomMurals', 'Beebom', 'https://beebom.com/gta-6-1010-mural-locations/', 'Grotti Cheetah 1010', 'Grotti Cheetah 1010'),
	s('keengamer', 'KeenGamer', 'https://www.keengamer.com/articles/guides/gta-6-vice-city-robberies-all-locations-and-safe-codes/', 'Verstecke und Safe-Codes in Vice City', 'Hideouts and safe codes in Vice City'),
	s('codex', 'Codex HQ', 'https://codexhq.gg/gta-vi/hideouts/', 'Alle 39 Verstecke und Safe-Codes', 'All 39 hideouts and safe codes'),
	s('gamerant', 'Game Rant', 'https://gamerant.com/gta-6-casa-guardia-safe-code-key-valuable-guardia-brothers-assault-rifle/', 'Casa Guardia', 'Casa Guardia'),
	s('techwiserSecret', 'TechWiser', 'https://techwiser.com/gta-6-missions/', 'Geheime Missionen', 'Secret missions'),
	s('vgcHell', 'VGC', 'https://www.videogameschronicle.com/guide/gta-6-hell-mission-guide-how-to-get-a-permanent-health-boost/', 'Circles of Hell', 'Circles of Hell'),
	s('dotesports', 'Dot Esports', 'https://dotesports.com/?p=1651546', 'Circles of Hell', 'Circles of Hell'),
	s('playdayAlien', 'PlayDay', 'https://playday.one/2026/11/23/gta-6-alien-quest-walkthrough/', 'Alien-Träume', 'Alien dreams'),
	s('allthings', 'allthings.how', 'https://allthings.how/gta-6-rare-cars-standout-vehicles-locations/', 'Seltene Autos', 'Rare cars'),
	s('dexerto', 'Dexerto', 'https://www.dexerto.com/wikis/gta-6/vehicles/standout/ripped-shredded/anarchist-dominator/', 'Anarchist Dominator', 'Anarchist Dominator'),
	s('thegameswiki', 'The Games Wiki', 'https://thegameswiki.com/gta6/wiki/wymans-cars', 'Wymans Autos', "Wyman's cars"),
	s('g2a', 'G2A News', 'https://www.g2a.com/news/gta-6-news/gta-6-money-making-guide/', 'Geld verdienen', 'Making money')
];

const byKey = new Map(sources.map((source) => [source.key, source]));
export const source = (key: string): Source => {
	const found = byKey.get(key);
	if (!found) throw new Error(`Unknown source key: ${key}`);
	return found;
};
