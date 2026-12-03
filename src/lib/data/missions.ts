// Story missions in order, checked against the mission lists in sources.ts on 3 December 2026.
// English titles: 91 missions agree across Litop, Timesaver and Red Bull. 'Thrillbillies', 'Twist Wrist Smash Grab'
// and 'Kitty Litter Labs' are optional and appear in only some lists; 'Caught Slipping' is missing from one list.
// Format per line: number|chapter|German title|English title (empty = same as German)|"opt" for optional missions
// Numbers are permanent IDs (they are stored in the user's progress). Never renumber, only append.

export type Mission = { n: number; ch: number; de: string; en: string; optional: boolean };

const raw = `1|1|Prolog|Prologue
2|1|Angeltour|Gone Fishing
3|1|Zu den Waffen|Gear Up
4|1|Nur ein Kratzer|Just a Scratch
5|1|Laborgebühren|Lab Fees
6|1|Unerwünschte Aufmerksamkeit|Unwanted Attention
7|1|Rohre verlegen|Pipework
8|1|Hey, Arnold!|Hey Arnold!
9|1|Island Dreams|
10|1|Feng Shui|
11|1|Heimkehr|Coming Home
12|1|Buck Mich|Buck Me
13|1|Verwische Donnies Spuren|Clean Up After Donnie
14|1|Boden der Tatsachen|Down to Earth
15|1|Klarer Himmel|Clear Skies
16|1|Freigang|Day Release
17|1|Unter aller Sau|Swamped
18|1|Don ist weg|Don Gone
19|1|Neujustierung|Recalibration
20|1|Touristenfalle|Tourist Trap
21|1|Trautes Heim|Home Sweet Home
22|1|Gegen ärztlichen Rat|Discharge Time
23|2|Was ist in der Tasche?|What's in the Bag?
24|2|Kranke Jagd|Ambulance Chaser
25|2|Frisch eingezogen|Just Moved In
26|2|Girls-Trip|Girls' Trip
27|2|Moses|
28|2|Alltagsfahrer|Daily Driver
29|2|Gott sei Dunk|Slam Dunk
30|2|Frühstück to Go|Breakfast Run
31|2|Kaffeepause|Coffee Break
32|2|Afternoon Delight|
33|2|Thrillbillys|Thrillbillies|opt
34|2|Losbrettern, plattmachen, ausnehmen|Twist Wrist Smash Grab|opt
35|2|Check-out|Checking Out
36|3|Welcome to Vice City|
37|3|Dealerempfehlung|Dealer's Choice
38|3|Triff die Heders|Meet the Heders
39|3|Dubiose Herkunft|Dubious Provenance
40|3|Mami weiß es am besten|Mami Knows Best
41|3|South Leonida Real Estate|
42|3|Tyrone|
43|3|Hier, Katzi, Katzi!|Here, Kitty Kitty
44|3|Katzenstreulabore|Kitty Litter Labs|opt
45|3|Fahrdienst|Car Service
46|3|Headliner|Top Billing
47|3|Boobie Time|
48|3|Erste Eindrücke|First Impressions
49|3|Falsche Adresse|Caught Slipping
50|3|Quer durch die Stadt|Crosstown Traffic
51|3|Kreditwürdigkeit|Credit Check
52|3|Stiehl den Zorrusso für Randy|Steal the Zorrusso for Randy
53|3|Sinfrontera National Bank|
54|3|Sicherheitsexpertin|Security Expert
55|3|Ride or Die|
56|3|Firmeneigentum|Company Property
57|3|Das fehlende Puzzleteil|The Missing Link
58|3|Safeword|Safe Word
59|3|Cooties|
60|3|Ziegelhagel|Bricked Up
61|3|Explosiver Empfang|Hidden Charges
62|3|Der Kartellüberfall|The Cartel Heist
63|4|Ocean Beach|
64|4|Ein anderes Leben|Another Life
65|4|Firmenwagen|Company Cars
66|4|Ein Anwalt muss her|Lawyer Up
67|4|Wilde Party|Party Hard
68|4|Schwerstarbeit|Heavy Lifting
69|4|Photo/Shoot|
70|4|Alles für die Gainz|Making Gainz
71|4|Die Uhr tickt|Watch It
72|4|Geldspritzen|Cash Injections
73|4|Schäferstündchen|Amateur Hour
74|4|Schmutzige Spielchen|Dirty Work
75|4|Übergepäck|Too Much Baggage
76|4|Nanny für eine Nacht|Adventures in Babysitting
77|4|Beweissicherung|Fresh Evidence
78|4|Machtspiel|Power Play
79|4|Kinderspiel|Child's Play
80|4|Headliners|
81|4|Unter Beobachtung|Close Surveillance
82|4|Projekt Lieferung|Delivery Method
83|4|Teambuilding|Team Building
84|4|Cateringservice|Fully Catered
85|4|VCIA-Showdown|VCIA Takedown
86|4|Sonnenuntergang|Sunset
87|4|Starting from Zero|
88|5|Ausgeflogen|Bird in the Hand
89|5|Ein schmutziges Geschäft|Taking Liberties
90|5|VC Baby|
91|5|Auf den Hund gekommen|Doggie Bag
92|5|Operation: Savage Glory|Operation Savage Glory
93|5|Schutzhaft|Protective Custody
94|5|The End of the Road|`;

export const missions: Mission[] = raw.split('\n').map((line) => {
	const [n, ch, de, en, opt] = line.split('|');
	return { n: Number(n), ch: Number(ch), de, en: en || de, optional: opt === 'opt' };
});

export const CHAPTERS = [1, 2, 3, 4, 5] as const;

// German titles that only one source backs up (chapters 1 and 2 are confirmed by Red Bull DE and GIGA).
// 40: GIGA writes 'Mama weiß es am besten'. 44: no source found in the last check.
export const germanTitleSingleSource: number[] = [
	33, 34, 40, 44, 46, 49, 50, 51, 52, 54, 57, 58, 60, 61, 62, 66, 67, 68, 70, 71, 72, 73, 74, 75, 76, 77, 81, 82,
	83, 84, 85, 88, 89, 91, 92
];
