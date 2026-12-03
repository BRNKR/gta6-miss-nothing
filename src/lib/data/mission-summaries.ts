// Short, spoiler-free reminders of the story missions that are deadlines in items.ts, shown in the setup
// next to the mission to tick. They describe how a mission starts and where it plays, never how it ends.
// Based on the walkthroughs listed in sources.ts and photos/CANDIDATES.md (December 2026).

export type MissionSummary = { de: string; en: string };

export const missionSummaries: Record<number, MissionSummary> = {
	11: {
		de: 'Jason fährt nach Hamlet und holt Lucia am Besucherschalter des Gefängnisses ab.',
		en: 'Jason drives to Hamlet and picks Lucia up at the visitor counter of the prison.'
	},
	17: {
		de: 'Jason geht mit Brian über einen staubigen Weg ins Camp der Kingfishers im Sumpf.',
		en: 'Jason walks with Brian down a dusty track into the Kingfishers camp in the swamp.'
	},
	18: {
		de: "Jason durchsucht Donnies Wohnwagen nach seinen Sachen und kümmert sich danach um Donnies Auto.",
		en: "Jason searches Donnie's trailer for his belongings and then deals with Donnie's car."
	},
	20: {
		de: 'Jason und Lucia gehen verkleidet in ein Besucherzentrum und öffnen dort ein Schließfach.',
		en: 'Jason and Lucia go into a visitor center in disguise and open a locker there.'
	},
	35: {
		de: 'Lucia packt im Zimmer des Starlet Motel ihre Sachen: Ihr zieht aus. Zum Start brauchst du 15.000 $ in bar.',
		en: 'Lucia packs her things in the Starlet Motel room: you are moving out. You need $15,000 in cash to start it.'
	},
	57: {
		de: 'Lucia trifft Andrea bei einem Hahnenkampf in Watson Bay. Später geht es um einen Raum voller Fotos.',
		en: 'Lucia meets Andrea at a cockfight in Watson Bay. Later on, a room full of photos matters.'
	},
	58: {
		de: 'Erst übst du bei Raul an einem Trainingssafe, dann schleicht sich Jason während eines Filmdrehs in Gils Villa.',
		en: "First you practice on a training safe at Raul's place, then Jason sneaks into Gil's mansion during a film shoot."
	},
	60: {
		de: 'Jason und Lucia fahren mit dem Motorrad unter der Hochbahn zu den Venture Apartments, zu Boobies Wohnung.',
		en: "Jason and Lucia ride a motorbike under the elevated railway to the Venture Apartments, to Boobie's place."
	},
	62: {
		de: 'Der große Banküberfall: Es beginnt in der Schalterhalle, wo Jason einen Wachmann ausschalten muss.',
		en: 'The big bank heist: it starts in the banking hall, where Jason has to knock out a security guard.'
	},
	78: {
		de: 'Lucia sucht Kordell auf, Jason findet über eine Leiter in der Gasse einen Weg in sein Gebäude.',
		en: 'Lucia goes to see Kordell while Jason finds a way into his building by a ladder in the alley.'
	},
	85: {
		de: 'Der Schlag gegen die VCIA beginnt nachts auf dem Vorfeld am Frachtterminal des Flughafens, zwischen Lieferwagen und Gangways.',
		en: 'The strike against the VCIA starts at night on the apron by the airport cargo terminal, between delivery vans and airstairs.'
	},
	86: {
		de: 'Beginnt mit einer Notiz am Empfang des Y Hotel. Bei Sonnenuntergang geht ihr über den Steg der Ocean Beach Marina zu Rauls Hausboot.',
		en: "Starts with a note at the Y Hotel front desk. At sunset you walk down the Ocean Beach Marina pier to Raul's houseboat."
	},
	93: {
		de: 'Beginnt nachts auf einer Bank an der Uferpromenade. Es geht um den Deal mit dem Anwalt Abe, und du wählst „Postpone“ oder „Proceed“.',
		en: "Starts at night on a bench on the waterfront promenade. It's about the deal with Abe, the lawyer, and you choose 'Postpone' or 'Proceed'."
	}
};
