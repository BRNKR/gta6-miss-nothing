import type { Category, Check } from './data/items';
import type { Mission } from './data/missions';
import type { Status } from './logic';

export const LANGS = ['de', 'en'] as const;
export type Lang = (typeof LANGS)[number];
export const isLang = (v: string | undefined): v is Lang => v === 'de' || v === 'en';

/** Mission title for display: German shows the original in brackets when it differs. */
export function missionName(m: Mission, lang: Lang): string {
	if (lang === 'en' || m.de === m.en) return m.en;
	return `${m.de} (${m.en})`;
}

const de = {
	siteTitle: 'GTA 6: Nichts verpassen',
	metaDescription:
		'Checkliste für GTA 6: verpassbare Autos, Waffen, Missionen und Geld, sortiert nach der Story-Mission, vor der du sie erledigen musst.',
	tagline: 'Verpassbares, Verstecke und Geheimnisse',
	myProgress: 'Mein Stand',
	about: 'Quellen und Hinweise',
	backToList: 'Zurück zur Checkliste',
	chapter: (n: number) => `Kapitel ${n}`,
	chapterShort: (n: number) => `K${n}`,
	heroNow: (n: number, mission: string) =>
		n === 1 ? `1 Sache erledigen, bevor du „${mission}“ startest` : `${n} Dinge erledigen, bevor du „${mission}“ startest`,
	heroClear: (mission: string) => `Vor „${mission}“ ist alles erledigt`,
	heroFinished: 'Die Story ist durch. Verpassen kannst du nichts mehr',
	heroSub: (open: number, done: number, missed: number) =>
		`${done} erledigt, ${open} offen, ${missed} verpasst`,
	status: {
		now: 'Jetzt erledigen',
		later: 'Noch Zeit',
		anytime: 'Jederzeit',
		missed: 'Verpasst',
		done: 'Erledigt'
	} satisfies Record<Status, string>,
	category: {
		car: 'Auto',
		weapon: 'Waffe',
		money: 'Geld',
		mission: 'Mission',
		collectible: 'Sammelobjekt',
		hideout: 'Versteck',
		other: 'Sonstiges'
	} satisfies Record<Category, string>,
	filterStatus: 'Status',
	filterCategory: 'Kategorie',
	search: 'Suchen, zum Beispiel „Safe-Code“ oder „Growler“',
	clearFilters: 'Filter zurücksetzen',
	noResults: 'Kein Eintrag passt zu diesen Filtern.',
	groupBefore: (mission: string) => `Vor „${mission}“`,
	groupAnytime: 'Jederzeit möglich',
	missionCompleted: 'Mission abgeschlossen',
	markDone: 'Als erledigt abhaken',
	showDetails: 'Details zeigen',
	hideDetails: 'Details ausblenden',
	colReward: 'Belohnung und Fund',
	colHow: "So geht's",
	colNote: 'Hinweis',
	colStatus: 'Status',
	entries: (n: number) => (n === 1 ? '1 Eintrag' : `${n} Einträge`),
	// Onboarding
	obStep: (a: number, b: number) => `Schritt ${a} von ${b}`,
	obChapterTitle: 'Wie weit bist du?',
	obChapterText: 'Tippe das letzte Kapitel an, das du abgeschlossen hast.',
	obNone: 'Ich fange gerade erst an',
	obNext: 'Weiter',
	obBack: 'Zurück',
	obMissionsTitle: (n: number) => `Welche dieser Missionen aus Kapitel ${n} hast du schon abgeschlossen?`,
	obMissionsText: 'An diesen Missionen hängt, was du verpassen kannst. Alle anderen fragen wir nicht ab.',
	obItemsTitle: 'Was davon hast du mitgenommen?',
	obItemsText: 'Für diese Einträge ist die Frist schon vorbei. Was du nicht anhakst, gilt als verpasst.',
	obAll: 'Alles',
	obNothing: 'Nichts davon',
	obFinish: 'Checkliste anzeigen',
	obSkip: 'Überspringen',
	// Settings
	setTitle: 'Mein Stand',
	setRedo: 'Stand neu abfragen',
	setRedoText: 'Startet die Abfrage nach Kapitel und Missionen noch einmal. Deine Häkchen bleiben erhalten.',
	setCode: 'Stand als Code',
	setCodeText: 'Mit diesem Code überträgst du deinen Stand auf ein anderes Gerät oder sicherst ihn.',
	setCopy: 'Code kopieren',
	setCopied: 'Kopiert',
	setImport: 'Code einfügen',
	setImportPlaceholder: 'v1-…',
	setImportApply: 'Stand übernehmen',
	setImportError: 'Dieser Code ist ungültig. Prüfe, ob er vollständig kopiert wurde.',
	setImportOk: 'Stand übernommen',
	setBlur: 'Bilder',
	setBlurAll: 'Alle unscharf',
	setBlurStory: 'Nur Story unscharf',
	setBlurNone: 'Alle scharf',
	setReset: 'Alles zurücksetzen',
	setResetConfirm: 'Wirklich alles löschen?',
	setResetYes: 'Ja, löschen',
	close: 'Schließen',
	reveal: 'Bild aufdecken',
	storageNote: 'Dein Stand wird nur in diesem Browser gespeichert und nicht übertragen.',
	// Footer and about
	disclaimer:
		'Inoffizielles Fanprojekt. Nicht verbunden mit Rockstar Games oder Take-Two Interactive. Grand Theft Auto ist eine Marke von Take-Two Interactive.',
	aboutSourcesTitle: 'Quellen',
	aboutSourcesText:
		'Die Angaben stammen aus den folgenden Guides. Wo sie sich widersprechen, steht das im Hinweis des Eintrags. Im Spiel gibt es kein Missions-Replay, also vor wichtigen Missionen manuell speichern.',
	aboutCreditsTitle: 'Bildnachweise und Lizenzen',
	aboutCreditsText:
		'Piktogramme: Phosphor Icons (MIT-Lizenz). Schriften: Big Shoulders Display und Instrument Sans (SIL Open Font License).',
	aboutPrivacyTitle: 'Speicherung',
	check: {
		confirmed: 'Mehrfach belegt',
		single: 'Eine Quelle',
		disputed: 'Quellen uneins',
		unverified: 'Nicht belegt'
	} satisfies Record<Check, string>,
	sourcesLabel: 'Quellen',
	aboutCheckTitle: 'Stand der Prüfung',
	aboutCheckText:
		'Alle Einträge wurden am 3. Dezember 2026 gegen die unten genannten Quellen geprüft. Bei jedem Eintrag steht, wie gut er belegt ist, mit Links zu den Quellen. „Mehrfach belegt“ heißt: mindestens zwei unabhängige Quellen stimmen überein. Rockstar hat keine offizielle Liste verpassbarer Inhalte veröffentlicht.',
	aboutCheckCount: (n: number, label: string) => `${n} × ${label}`,
	aboutMissionsText:
		'Missionstitel: Die englischen Titel stimmen in drei Listen überein. Die deutschen Titel von Kapitel 1 und 2 sind durch zwei Quellen belegt, die meisten ab Kapitel 3 bisher nur durch eine.',
	aboutCodesText: 'Safe-Codes können laut Codex HQ je Spielstand abweichen. Stimmt ein Code nicht, such den Hinweis vor Ort.',
	aboutUnreachable: 'bei der Prüfung nicht erreichbar',
	aboutNoImages: 'Noch sind keine Bilder aus dem Spiel eingebunden.',
	aboutPhotos: (n: number, credited: number) =>
		`${n} Screenshots aus Grand Theft Auto VI: ${
			credited === 0
				? 'eigene Aufnahmen des Betreibers dieser Seite'
				: credited === n
					? 'Aufnahmen anderer Spieler und Seiten, mit Nachweis unten auf jeder Seite'
					: `davon ${credited} von anderen Spielern und Seiten mit Nachweis unten auf jeder Seite, die übrigen eigene Aufnahmen des Betreibers dieser Seite`
		}. Die Rechte am Spiel und seinen Inhalten liegen bei Rockstar Games und Take-Two Interactive.`,
	// Credits for photos by other people
	creditMark: 'Bildnachweis',
	galleryPrev: 'Vorheriges Bild',
	galleryNext: 'Nächstes Bild',
	galleryCount: (i: number, n: number) => `${i} / ${n}`,
	creditBy: 'Bild:',
	creditsTitle: 'Bildnachweise',
	creditsText:
		'Diese Screenshots stammen von anderen Spielern und Seiten. Sie werden mit deren Genehmigung oder unter der genannten Lizenz gezeigt.'
};

export type UI = typeof de;

const en: UI = {
	siteTitle: 'GTA 6: Miss nothing',
	metaDescription:
		'Checklist for GTA 6: missable cars, weapons, missions and money, sorted by the story mission you need to do them before.',
	tagline: 'Missables, hideouts and secrets',
	myProgress: 'My progress',
	about: 'Sources and notes',
	backToList: 'Back to the checklist',
	chapter: (n) => `Chapter ${n}`,
	chapterShort: (n) => `C${n}`,
	heroNow: (n, mission) =>
		n === 1 ? `1 thing to do before you start “${mission}”` : `${n} things to do before you start “${mission}”`,
	heroClear: (mission) => `Everything before “${mission}” is done`,
	heroFinished: 'The story is finished. Nothing left to miss',
	heroSub: (open, done, missed) => `${done} done, ${open} open, ${missed} missed`,
	status: { now: 'Do now', later: 'Still time', anytime: 'Anytime', missed: 'Missed', done: 'Done' },
	category: {
		car: 'Car',
		weapon: 'Weapon',
		money: 'Money',
		mission: 'Mission',
		collectible: 'Collectible',
		hideout: 'Hideout',
		other: 'Other'
	},
	filterStatus: 'Status',
	filterCategory: 'Category',
	search: 'Search, for example “safe code” or “Growler”',
	clearFilters: 'Clear filters',
	noResults: 'No entry matches these filters.',
	groupBefore: (mission) => `Before “${mission}”`,
	groupAnytime: 'Available anytime',
	missionCompleted: 'Mission completed',
	markDone: 'Mark as done',
	showDetails: 'Show details',
	hideDetails: 'Hide details',
	colReward: 'Reward and find',
	colHow: 'How to get it',
	colNote: 'Note',
	colStatus: 'Status',
	entries: (n) => (n === 1 ? '1 entry' : `${n} entries`),
	obStep: (a, b) => `Step ${a} of ${b}`,
	obChapterTitle: 'How far are you?',
	obChapterText: 'Tap the last chapter you have completed.',
	obNone: "I'm just getting started",
	obNext: 'Continue',
	obBack: 'Back',
	obMissionsTitle: (n) => `Which of these chapter ${n} missions have you completed?`,
	obMissionsText: "These missions decide what you can miss. We don't ask about any others.",
	obItemsTitle: 'Which of these did you get?',
	obItemsText: 'The deadline for these entries has passed. Anything you leave unticked counts as missed.',
	obAll: 'All',
	obNothing: 'None of these',
	obFinish: 'Show checklist',
	obSkip: 'Skip',
	setTitle: 'My progress',
	setRedo: 'Ask again',
	setRedoText: 'Runs the chapter and mission questions again. Your ticks are kept.',
	setCode: 'Progress as a code',
	setCodeText: 'Use this code to move your progress to another device or to back it up.',
	setCopy: 'Copy code',
	setCopied: 'Copied',
	setImport: 'Paste a code',
	setImportPlaceholder: 'v1-…',
	setImportApply: 'Apply progress',
	setImportError: "This code isn't valid. Check that it was copied completely.",
	setImportOk: 'Progress applied',
	setBlur: 'Images',
	setBlurAll: 'Blur all',
	setBlurStory: 'Blur story only',
	setBlurNone: 'Show all',
	setReset: 'Reset everything',
	setResetConfirm: 'Really delete everything?',
	setResetYes: 'Yes, delete',
	close: 'Close',
	reveal: 'Reveal image',
	storageNote: 'Your progress is stored only in this browser and is never sent anywhere.',
	disclaimer:
		'Unofficial fan project. Not affiliated with Rockstar Games or Take-Two Interactive. Grand Theft Auto is a trademark of Take-Two Interactive.',
	aboutSourcesTitle: 'Sources',
	aboutSourcesText:
		'The information comes from the guides below. Where they disagree, the note on the entry says so. The game has no mission replay, so save manually before important missions.',
	aboutCreditsTitle: 'Image credits and licences',
	aboutCreditsText:
		'Pictograms: Phosphor Icons (MIT licence). Typefaces: Big Shoulders Display and Instrument Sans (SIL Open Font License).',
	aboutPrivacyTitle: 'Storage',
	check: {
		confirmed: 'Multiple sources',
		single: 'One source',
		disputed: 'Sources disagree',
		unverified: 'Unconfirmed'
	},
	sourcesLabel: 'Sources',
	aboutCheckTitle: 'Fact check',
	aboutCheckText:
		'All entries were checked against the sources below on 3 December 2026. Each entry shows how well it is backed up, with links to its sources. “Multiple sources” means at least two independent sources agree. Rockstar has not published an official list of missable content.',
	aboutCheckCount: (n, label) => `${n} × ${label}`,
	aboutMissionsText:
		'Mission titles: the English titles agree across three lists. The German titles of chapters 1 and 2 are backed by two sources, most from chapter 3 on by only one so far.',
	aboutCodesText: "According to Codex HQ, safe codes can differ between saves. If a code doesn't work, look for the hint on site.",
	aboutUnreachable: 'not reachable during the check',
	aboutNoImages: 'No in-game images are included yet.',
	aboutPhotos: (n, credited) =>
		`${n} screenshots from Grand Theft Auto VI: ${
			credited === 0
				? 'taken by the operator of this site'
				: credited === n
					? 'taken by other players and sites, credited at the bottom of every page'
					: `${credited} of them by other players and sites, credited at the bottom of every page, the rest taken by the operator of this site`
		}. All rights to the game and its content belong to Rockstar Games and Take-Two Interactive.`,
	creditMark: 'Image credit',
	galleryPrev: 'Previous image',
	galleryNext: 'Next image',
	galleryCount: (i, n) => `${i} / ${n}`,
	creditBy: 'Image:',
	creditsTitle: 'Image credits',
	creditsText: 'These screenshots were taken by other players and sites. They are shown with their permission or under the licence named.'
};

export const ui: Record<Lang, UI> = { de, en };
