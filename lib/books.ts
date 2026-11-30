import type { BookCategoryId, LocalizedText } from './i18n/types';

export type BookFormatType = 'hardcover' | 'paperback' | 'ebook';

export interface BookFormatOption {
  type: BookFormatType;
  priceEur: number;
  isbn: string;
  available: boolean;
}

export interface BookReview {
  quote: LocalizedText;
  author: string;
  source: LocalizedText;
}

export interface Book {
  id: string;
  slug: string;
  category: BookCategoryId;
  featured: boolean;
  popularityRank: number;
  year: number;
  pages: number;
  language: LocalizedText;
  publisher: string;
  coverImage: string | null; // null renders bespoke Swiss typographic linen cover
  spineColor: string;
  spineTextColor: string;
  accentColor: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  shortHook: LocalizedText;
  blurb: LocalizedText;
  backCoverQuote: LocalizedText;
  tags: string[];
  formats: BookFormatOption[];
  sampleChapterTitle: LocalizedText;
  sampleParagraphs: {
    de: string[];
    en: string[];
  };
  reviews: BookReview[];
  purchaseLinks: {
    // TODO: Replace placeholder checkout and retailer URLs with live store endpoints
    direct: string;
    amazon: string;
    thalia: string;
  };
}

export interface BeforeAfterSample {
  id: string;
  genreLabel: LocalizedText;
  before: LocalizedText;
  after: LocalizedText;
  redlineSegments: {
    de: Array<{ type: 'same' | 'removed' | 'added'; text: string }>;
    en: Array<{ type: 'same' | 'removed' | 'added'; text: string }>;
  };
  notes: {
    de: string[];
    en: string[];
  };
}

export interface ClientTestimonial {
  id: string;
  name: string;
  role: LocalizedText;
  projectType: LocalizedText;
  quote: LocalizedText;
  outcome: LocalizedText;
}

export interface FaqItem {
  id: string;
  question: LocalizedText;
  answer: LocalizedText;
}

export interface GoogleReview {
  id: string;
  author: string;
  badge: LocalizedText;
  rating: number;
  relativeDate: LocalizedText;
  text: LocalizedText;
  serviceTag: LocalizedText;
}

export interface YouTubeVideoItem {
  id: string;
  title: LocalizedText;
  topic: LocalizedText;
  duration: string;
  thumbnail: string;
  url: string;
}

// TODO: Replace with live Fiverr, Google Business Profile, and YouTube Channel URLs before production launch
export const EXTERNAL_LINKS = {
  fiverrProfile: 'https://www.fiverr.com/', // TODO: Insert actual Fiverr profile URL
  fiverrGigs: {
    basic: 'https://www.fiverr.com/', // TODO: Insert Basic Proofreading gig URL
    standard: 'https://www.fiverr.com/', // TODO: Insert Standard Line Editing gig URL
    premium: 'https://www.fiverr.com/', // TODO: Insert Premium Full Edit gig URL
    cover: 'https://www.fiverr.com/', // TODO: Insert Book Cover Design gig URL
    audiobook: 'https://www.fiverr.com/', // TODO: Insert Real-Voice Audiobook gig URL
  },
  googleBusinessProfile: 'https://www.google.com/maps/search/?api=1&query=Richard+Pastor+Editorial+Studio+Hamburg', // TODO: Insert live Google Business Profile URL
  googleWriteReview: 'https://search.google.com/local/writereview', // TODO: Insert direct Google Place review link (?placeid=...)
  youtubeChannel: 'https://www.youtube.com/', // TODO: Insert live YouTube channel URL (e.g. https://www.youtube.com/@RichardPastorStudio)
  email: 'lektorat@richard-pastor.example', // TODO: Replace with production editorial email
};

export const BOOKS: Book[] = [
  {
    id: 'book-1',
    slug: 'die-stille-der-elbmuendung',
    category: 'belletristik',
    featured: true,
    popularityRank: 98,
    year: 2025,
    pages: 312,
    language: { de: 'Deutsch', en: 'German' },
    publisher: 'Alster & Bogen Verlag, Hamburg',
    coverImage: '/images/cover_elbmundung.jpg',
    spineColor: '#1B3B5A',
    spineTextColor: '#F1F5F9',
    accentColor: '#9A6E3A',
    title: {
      de: 'Die Stille der Elbmündung',
      en: 'The Silence of the Elbe Estuary',
    },
    subtitle: {
      de: 'Roman über Rückkehr, Gezeiten und unausgesprochene Briefe',
      en: 'A novel of return, tides, and unspoken letters',
    },
    shortHook: {
      de: 'Nach zwölf Jahren in Wien kehrt die Restauratorin Hannah an den Deich zurück — und findet im Nachlass ihres Großvaters ein vergessenes Logbuch.',
      en: 'After twelve years in Vienna, art restorer Hannah returns to the northern dike — and uncovers an unlisted harbor logbook in her grandfather’s estate.',
    },
    blurb: {
      de: 'Wenn im November der Seenebel über die Elbmündung zieht, scheinen die Grenzen zwischen Fluss und Himmel zu verschwimmen. In einem reetgedeckten Haus am Alten Land ordnet Hannah den Nachlass ihres Großvaters, eines ehemaligen Lotsen. Zwischen Seekarten und vergilbten Umschlägen stößt sie auf Aufzeichnungen aus dem Winter 1962 — und auf die Frage, welche Geschichten eine Familie schützt, indem sie über sie schweigt. Ein ruhiger, sinnlich erzählter Roman über Herkunft, Gedächtnis und die Sprache des Wassers.',
      en: 'When November fog rolls across the Elbe estuary, the boundary between river and sky dissolves. In a thatched house near Hamburg, Hannah catalogs the estate of her grandfather, a former river pilot. Tucked between nautical charts and yellowed envelopes lies a ledger from the winter flood of 1962 — exposing what a family guards through silence. A luminous, quietly paced novel about belonging, memory, and the cadence of water.',
    },
    backCoverQuote: {
      de: '„Ein Roman von seltener sprachlicher Ruhe — jeder Satz trägt wie eine ruhige Tide.“ — Norddeutsche Literaturrundschau',
      en: '“A novel of rare linguistic stillness — every sentence carries like an incoming tide.” — Northern Literary Review',
    },
    tags: ['Roman', 'Norddeutschland', 'Familie', 'Elbe', 'Hamburg', 'Literatur', 'Novel'],
    formats: [
      { type: 'hardcover', priceEur: 24.0, isbn: '978-3-982410-12-4', available: true },
      { type: 'paperback', priceEur: 15.9, isbn: '978-3-982410-13-1', available: true },
      { type: 'ebook', priceEur: 11.99, isbn: '978-3-982410-14-8', available: true },
    ],
    sampleChapterTitle: {
      de: 'Kapitel 1 · Niedrigwasser',
      en: 'Chapter 1 · Low Tide',
    },
    sampleParagraphs: {
      de: [
        'Als die Fähre bei Glückstadt anlegte, roch die Luft noch nach nassem Eisen und tangschwerem Schlick. Hannah blieb einen Augenblick länger an der Reling stehen als die Pendler, die ihre Kragen hochschlugen und rasch über die Rampe verschwanden.',
        'Zwölf Jahre hatte sie sich eingeredet, das flache Land sei eine Sprache, die sie verlernt habe. Doch kaum hörte sie das ferne Klopfen eines Schleppkahns gegen die Dalben, stellte sich jener alte Takt wieder ein, den kein Kalender misst, sondern nur der Wechsel von Flut und Ebbe.',
        'Im Arbeitszimmer ihres Großvaters lagen die Seekarten noch so beschwert mit Messinggewichten, als wolle er jeden Moment zurückkehren und einen Kurs mit weichem Bleistift nachziehen. Unter der untersten Karte klebte ein schmaler Umschlag ohne Briefmarke.',
      ],
      en: [
        'When the ferry docked at Glückstadt, the air still carried wet iron and kelp-heavy silt. Hannah lingered at the railing a breath longer than the commuters who turned up their collars and vanished across the ramp.',
        'For twelve years she had convinced herself that the flat marshland was a dialect she had forgotten. Yet the moment she heard a distant tugboat knock against the pilings, that older cadence returned — measured not by calendars, but solely by the turn of flood and ebb.',
        'Inside her grandfather’s study, the nautical charts still lay anchored beneath brass weights as though he might step back in at any moment to trace a channel in soft graphite. Beneath the bottom chart rested a narrow, unstamped envelope.',
      ],
    },
    reviews: [
      {
        quote: {
          de: 'Richard Pastor beherrscht die Kunst der Auslassung. Gerade dort, wo seine Figuren zögern, entsteht eine enorme emotionale Dichte.',
          en: 'Richard Pastor masters the art of restraint. Precisely where his characters hesitate, extraordinary emotional gravity emerges.',
        },
        author: 'Dr. Sabine Keller',
        source: { de: 'Literaturbeilage Elbzeit', en: 'Elbzeit Literary Supplement' },
      },
      {
        quote: {
          de: 'Sprachlich makellos und atmosphärisch bis zur letzten Seite — ein Buch, das man langsam liest.',
          en: 'Linguistically immaculate and atmospheric to the final page — a book meant to be read slowly.',
        },
        author: 'Martin H. Bergmann',
        source: { de: 'Buchhandlung am Fleet, Hamburg', en: 'Fleet Bookshop, Hamburg' },
      },
    ],
    purchaseLinks: {
      direct: '#contact?book=die-stille-der-elbmuendung',
      amazon: 'https://www.amazon.de/',
      thalia: 'https://www.thalia.de/',
    },
  },
  {
    id: 'book-2',
    slug: 'architektur-der-klaren-sprache',
    category: 'sachbuch',
    featured: true,
    popularityRank: 92,
    year: 2024,
    pages: 248,
    language: { de: 'Deutsch & Englisch', en: 'German & English' },
    publisher: 'Edition Werkbank, Berlin',
    coverImage: '/images/cover_architektur_sprache.jpg',
    spineColor: '#2B3440',
    spineTextColor: '#F8FAFC',
    accentColor: '#9A6E3A',
    title: {
      de: 'Architektur der klaren Sprache',
      en: 'Architecture of Clear Language',
    },
    subtitle: {
      de: 'Wie Satzbau, Rhythmus und Proportion Texte tragfähig machen',
      en: 'How syntax, cadence, and proportion build enduring prose',
    },
    shortHook: {
      de: 'Was gutes Schreiben mit zeitloser Baukunst verbindet: Zwölf Essays über Klarheit, Reduktion und gedankliche Statik.',
      en: 'What great writing shares with enduring architecture: twelve essays on clarity, restraint, and structural logic.',
    },
    blurb: {
      de: 'Ein überladener Satz ermüdet den Leser wie ein verbauter Raum. In zwölf präzisen Essays untersucht Richard Pastor die Parallelen zwischen architektonischer Proportion und sprachlicher Eleganz. Anhand von Beispielen aus Journalismus, Wissenschaft und Literatur zeigt das Buch, wie Argumente Raum zum Atmen gewinnen — ohne an intellektueller Tiefe zu verlieren.',
      en: 'An overcrowded sentence exhausts a reader just like a cluttered room. Across twelve crisp essays, Richard Pastor examines the parallels between architectural proportion and linguistic elegance. Drawing on examples from journalism, scholarship, and fiction, the book shows how arguments gain breathing room without losing intellectual depth.',
    },
    backCoverQuote: {
      de: '„Pflichtlektüre für alle, die professionell denken, schreiben und redigieren.“ — Redaktionswerkstatt Süd',
      en: '“Essential reading for anyone who thinks, writes, or edits professionally.” — Editorial Guild South',
    },
    tags: ['Sprache', 'Stilistik', 'Essays', 'Architektur', 'Sachbuch', 'Writing', 'Non-Fiction'],
    formats: [
      { type: 'hardcover', priceEur: 26.0, isbn: '978-3-982410-08-7', available: true },
      { type: 'paperback', priceEur: 18.0, isbn: '978-3-982410-09-4', available: true },
      { type: 'ebook', priceEur: 13.99, isbn: '978-3-982410-10-0', available: true },
    ],
    sampleChapterTitle: {
      de: 'Essay I · Tragende Wände im Absatz',
      en: 'Essay I · Load-Bearing Walls of the Paragraph',
    },
    sampleParagraphs: {
      de: [
        'Jeder Absatz besitzt eine unsichtbare Statik. Beginnt er mit einer unscharfen Behauptung und rettet sich am Ende in drei Relativsätze, spürt der Leser die Instabilität, noch bevor er sie benennen kann.',
        'Klarheit entsteht selten durch Vereinfachung des Gedankens. Sie entsteht durch das Weglassen dekorativer Zwischenwände: Substantivierungen, die Bewegung einfrieren, und Adjektive, die bloß wiederholen, was das Verb bereits leistet.',
      ],
      en: [
        'Every paragraph holds an invisible load-bearing frame. When it opens with a blurry premise and scrambles into three subordinate clauses, the reader feels the instability long before naming it.',
        'Clarity rarely comes from simplifying thought. It comes from removing decorative partitions: nominalizations that freeze motion, and adjectives that merely repeat what a strong verb already carries.',
      ],
    },
    reviews: [
      {
        quote: {
          de: 'Selten liest man ein Sprachbuch, das selbst so mühelos und klar geschrieben ist wie die Prinzipien, die es vermittelt.',
          en: 'Rarely does a book on language read as effortlessly and lucidly as the very principles it teaches.',
        },
        author: 'Prof. Lukas Brenner',
        source: { de: 'Zeitschrift für Rhetorik & Kultur', en: 'Journal of Rhetoric & Culture' },
      },
    ],
    purchaseLinks: {
      direct: '#contact?book=architektur-der-klaren-sprache',
      amazon: 'https://www.amazon.de/',
      thalia: 'https://www.thalia.de/',
    },
  },
  {
    id: 'book-3',
    slug: 'der-manuskript-kompass',
    category: 'ratgeber',
    featured: false,
    popularityRank: 95,
    year: 2025,
    pages: 216,
    language: { de: 'Deutsch', en: 'German' },
    publisher: 'Edition Werkbank, Berlin',
    coverImage: '/images/cover_manuskript_kompass.jpg',
    spineColor: '#1E293B',
    spineTextColor: '#E2E8F0',
    accentColor: '#B48A4E',
    title: {
      de: 'Der Manuskript-Kompass',
      en: 'The Manuscript Compass',
    },
    subtitle: {
      de: 'Vom ersten Rohfassung-Entwurf zum lektoratsreifen Buch',
      en: 'From raw first draft to publisher-ready manuscript',
    },
    shortHook: {
      de: 'Das praxisnahe Arbeitsbuch aus über 180 realen Buchlektoraten: Checklisten, Überarbeitungsphasen und Exposé-Vorlagen.',
      en: 'A hands-on workbook distilled from 180+ real book edits: revision checklists, structural templates, and submission guides.',
    },
    blurb: {
      de: 'Zwischen dem letzten Punkt der Rohfassung und einem druckreifen Buch liegt die entscheidende Phase: die systematische Überarbeitung. Richard Pastor öffnet seine Lektorats-Werkstatt und führt Schritt für Schritt durch Selbstlektorat, Figurenkonsistenz, Spannungsbögen und die Zusammenarbeit mit professionellen Lektoren — für Verlagsbewerbungen ebenso wie für anspruchsvolles Selfpublishing.',
      en: 'Between typing the final period of a first draft and holding a finished book lies the decisive stage: systematic revision. Richard Pastor opens his editorial studio, guiding writers step by step through self-editing, character continuity, pacing diagnostics, and collaborating effectively with professional editors.',
    },
    backCoverQuote: {
      de: '„Endlich ein Schreibratgeber ohne Floskeln — konkret, strukturiert und sofort am eigenen Text anwendbar.“',
      en: '“Finally a writing craft guide free of fluff — concrete, structured, and immediately actionable.”',
    },
    tags: ['Ratgeber', 'Schreiben', 'Selbstlektorat', 'Selfpublishing', 'Exposé', 'Craft', 'Guide'],
    formats: [
      { type: 'paperback', priceEur: 19.5, isbn: '978-3-982410-15-5', available: true },
      { type: 'ebook', priceEur: 12.99, isbn: '978-3-982410-16-2', available: true },
    ],
    sampleChapterTitle: {
      de: 'Phase 2 · Die Drei-Ebenen-Revision',
      en: 'Phase 2 · The Three-Layer Revision',
    },
    sampleParagraphs: {
      de: [
        'Der häufigste Fehler beim Überarbeiten besteht darin, Kommas zu prüfen, während noch unklar ist, ob das dritte Kapitel überhaupt im Buch bleiben sollte.',
        'Trennen Sie deshalb strikt zwischen Architektur (Handlung, Logik, Struktur), Stimme (Dialoge, Perspektive, Rhythmus) und Oberfläche (Rechtschreibung, Typografie). Erst diese Reihenfolge spart Wochen an fruchtloser Doppelarbeit.',
      ],
      en: [
        'The most common revision trap is polishing commas before deciding whether chapter three even belongs in the book.',
        'Separate your passes strictly into Architecture (plot, logic, pacing), Voice (dialogue, viewpoint, rhythm), and Surface (spelling, punctuation, typography). Following this order saves weeks of wasted rewriting.',
      ],
    },
    reviews: [
      {
        quote: {
          de: 'Mit dem Drei-Ebenen-Modell habe ich mein 90.000-Wörter-Manuskript in vier Wochen strukturiert überarbeitet — und meinen ersten Verlagsvertrag erhalten.',
          en: 'Using the Three-Layer model, I revised my 90,000-word manuscript in four focused weeks — and signed my first publishing contract.',
        },
        author: 'Jonas Lindholm',
        source: { de: 'Autor & Selfpublisher', en: 'Author & Indie Publisher' },
      },
    ],
    purchaseLinks: {
      direct: '#contact?book=der-manuskript-kompass',
      amazon: 'https://www.amazon.de/',
      thalia: 'https://www.thalia.de/',
    },
  },
  {
    id: 'book-4',
    slug: 'winterbriefe-aus-prag',
    category: 'belletristik',
    featured: false,
    popularityRank: 89,
    year: 2023,
    pages: 284,
    language: { de: 'Deutsch', en: 'German' },
    publisher: 'Alster & Bogen Verlag, Hamburg',
    coverImage: '/images/cover_winterbriefe.jpg',
    spineColor: '#292524',
    spineTextColor: '#F5F5F4',
    accentColor: '#C28B4E',
    title: {
      de: 'Winterbriefe aus Prag',
      en: 'Winter Letters from Prague',
    },
    subtitle: {
      de: 'Roman über eine Übersetzerin, zwei Städte und ein verschollenes Manuskript',
      en: 'A novel of a translator, two cities, and a lost manuscript',
    },
    shortHook: {
      de: 'Im Dezember 1998 reist die junge Übersetzerin Nora nach Prag, um den verschollenen zweiten Teil eines Romans aus den sechziger Jahren aufzuspüren.',
      en: 'In December 1998, young translator Nora travels to Prague to trace the missing second volume of a 1960s Czech novel.',
    },
    blurb: {
      de: 'Zwischen verschneiten Buchläden der Kleinseite und ruhigen Kaffeehäusern an der Moldau folgt Nora den Spuren eines Dichters, dessen Werk Jahrzehnte lang nur in Abschriften überdauerte. Mit jedem Brief, den sie zurück nach Hamburg sendet, verschiebt sich nicht nur ihr Bild der Vergangenheit, sondern auch ihr eigenes Verhältnis zu Sprache und Nähe.',
      en: 'Between snow-dusted bookshops in Malá Strana and quiet Vltava cafés, Nora follows the trail of a poet whose work survived decades only in carbon copies. With every letter she posts back to Hamburg, both the past and her own relationship to language shift quietly into focus.',
    },
    backCoverQuote: {
      de: '„Eine Liebeserklärung an das Übersetzen, an Prag im Winter und an die Beharrlichkeit von Büchern.“',
      en: '“A love letter to translation, to Prague in winter, and to the quiet persistence of books.”',
    },
    tags: ['Prag', 'Roman', 'Übersetzung', 'Winter', 'Belletristik', 'Fiction', 'Prague'],
    formats: [
      { type: 'hardcover', priceEur: 22.0, isbn: '978-3-982410-04-9', available: true },
      { type: 'paperback', priceEur: 14.5, isbn: '978-3-982410-05-6', available: true },
      { type: 'ebook', priceEur: 9.99, isbn: '978-3-982410-06-3', available: true },
    ],
    sampleChapterTitle: {
      de: 'Kapitel 1 · Das Antiquariat in der Nerudova',
      en: 'Chapter 1 · The Bookshop on Nerudova',
    },
    sampleParagraphs: {
      de: [
        'Über der Tür hing eine kleine Messingglocke, die nicht läutete, sondern nur leise klirrte, wenn der Frost von draußen hereinzog. Hinter dem Tresen brannte eine einzige grüne Schreibtischlampe.',
        'Nora legte die Fotokopie der Titelseite auf das abgewetzte Holz. Der Antiquar sah zuerst auf ihre kalten Finger, dann auf das Erscheinungsjahr 1967, und lächelte beinahe unmerklich.',
      ],
      en: [
        'Above the door hung a small brass bell that did not ring so much as chime softly whenever frost followed a visitor inside. Behind the counter burned a single green banker’s lamp.',
        'Nora laid the photocopied title page on the worn timber. The bookseller glanced first at her cold fingers, then at the imprint year 1967, and offered the faintest smile.',
      ],
    },
    reviews: [
      {
        quote: {
          de: 'Warm, klug und ohne jede Sentimentalität — man riecht förmlich Schnee, Papier und schwarzen Tee.',
          en: 'Warm, sharp, and wholly unsentimental — you can practically smell snow, linen paper, and black tea.',
        },
        author: 'Katrin Voss',
        source: { de: 'Bücherjournal Mitte', en: 'Mitte Book Review' },
      },
    ],
    purchaseLinks: {
      direct: '#contact?book=winterbriefe-aus-prag',
      amazon: 'https://www.amazon.de/',
      thalia: 'https://www.thalia.de/',
    },
  },
  {
    id: 'book-5',
    slug: 'zwischen-zwei-nachtzuegen',
    category: 'kurzgeschichten',
    featured: false,
    popularityRank: 84,
    year: 2024,
    pages: 176,
    language: { de: 'Deutsch', en: 'German' },
    publisher: 'Alster & Bogen Verlag, Hamburg',
    coverImage: '/images/cover_nachtzuege.jpg',
    spineColor: '#172554',
    spineTextColor: '#E2E8F0',
    accentColor: '#D4A359',
    title: {
      de: 'Zwischen zwei Nachtzügen',
      en: 'Between Two Night Trains',
    },
    subtitle: {
      de: 'Elf Erzählungen von Aufbrüchen, Bahnhöfen und kurzen Begegnungen',
      en: 'Eleven stories of departures, platforms, and brief encounters',
    },
    shortHook: {
      de: 'Elf präzise Miniaturen über Menschen im Übergang — von Wien nach Zürich, von Kopenhagen bis an die Adria.',
      en: 'Eleven crisp literary miniatures about people in transit — from Vienna to Zurich, Copenhagen to the Adriatic.',
    },
    blurb: {
      de: 'Auf Bahnsteigen kurz vor Mitternacht sprechen Fremde offener als am helllichten Tag. In elf fein komponierten Kurzgeschichten fängt Richard Pastor jene Zwischenzeiten ein, in denen das alte Leben schon hinter einem liegt und das neue noch keinen Namen hat. Verdichtete Prosa zum Wiederlesen.',
      en: 'On train platforms just before midnight, strangers speak more candidly than in daylight. Across eleven finely composed short stories, Richard Pastor captures those liminal hours when one chapter has already closed and the next has not yet been named.',
    },
    backCoverQuote: {
      de: '„Elf kleine Meisterwerke über das Unterwegssein — fein beobachtet und musikalisch erzählt.“',
      en: '“Eleven miniature masterworks on being in motion — keenly observed and musically told.”',
    },
    tags: ['Kurzgeschichten', 'Reisen', 'Nachtzug', 'Erzählungen', 'Europa', 'Short Stories'],
    formats: [
      { type: 'hardcover', priceEur: 20.0, isbn: '978-3-982410-11-7', available: true },
      { type: 'ebook', priceEur: 9.99, isbn: '978-3-982410-17-9', available: true },
    ],
    sampleChapterTitle: {
      de: 'Erzählung I · Gleis 9, Innsbruck',
      en: 'Story I · Platform 9, Innsbruck',
    },
    sampleParagraphs: {
      de: [
        'Der Zug aus München hatte vierzehn Minuten Verspätung — genau genug Zeit für einen zu heißen Espresso aus dem Pappbecher und ein Gespräch mit einem Cellisten, der seinen Koffer auf den einzigen trockenen Platz unter dem Vordach gestellt hatte.',
        '„Man reist nachts nicht, um anzukommen“, sagte er, während der Regen schräg in die Bahnhofslampen fiel. „Man reist nachts, damit niemand erwartet, dass man erreichbar ist.“',
      ],
      en: [
        'The train from Munich was fourteen minutes late — just enough time for an overly hot paper-cup espresso and a conversation with a cellist who had set his case on the only dry square beneath the canopy.',
        '“You don’t take the night train just to arrive,” he remarked as rain slanted through the platform lamps. “You take it so nobody expects you to be reachable.”',
      ],
    },
    reviews: [
      {
        quote: {
          de: 'Jede Erzählung wirkt wie eine präzise belichtete Fotografie — nach wenigen Seiten ist man mitten in einem ganzen Leben.',
          en: 'Each story lands like a perfectly exposed photograph — within three pages you inhabit an entire life.',
        },
        author: 'Henrik Solberg',
        source: { de: 'Literaturblog Nordwärts', en: 'Northward Literary Journal' },
      },
    ],
    purchaseLinks: {
      direct: '#contact?book=zwischen-zwei-nachtzuegen',
      amazon: 'https://www.amazon.de/',
      thalia: 'https://www.thalia.de/',
    },
  },
  {
    id: 'book-6',
    slug: 'lektorat-als-handwerk',
    category: 'ratgeber',
    featured: false,
    popularityRank: 81,
    year: 2023,
    pages: 192,
    language: { de: 'Deutsch & Englisch', en: 'German & English' },
    publisher: 'Edition Werkbank, Berlin',
    coverImage: null, // Bespoke Swiss/European Linen Typographic Edition Cover
    spineColor: '#1F3A3D',
    spineTextColor: '#F3EFE6',
    accentColor: '#C5A059',
    title: {
      de: 'Lektorat als Handwerk',
      en: 'Editing as Craft',
    },
    subtitle: {
      de: 'Praxis-Leitfaden für präzise Textkritik, Stilgefühl und Zusammenarbeit',
      en: 'A practical handbook on textual critique, cadence, and collaboration',
    },
    shortHook: {
      de: 'Wie konstruktive Textarbeit gelingt: Für angehende Lektorinnen, Redaktionen und Autorinnen, die ihre Texte mit professionellem Blick lesen wollen.',
      en: 'How constructive textual work succeeds: for emerging editors, editorial teams, and authors learning to read their own drafts critically.',
    },
    blurb: {
      de: 'Gutes Lektorat ist unsichtbar — und dennoch in jeder Zeile spürbar. Dieser kompakte Leitfaden bündelt die wichtigsten Techniken aus der Verlags- und Freelance-Praxis: vom ersten diagnostischen Lesen über präzise Randkommentare bis zur souveränen Kundenkommunikation.',
      en: 'Great editing is invisible — yet felt in every single line. This compact manual distills core practices from trade publishing and freelance editorial work: from diagnostic first reads and margin commentary to clear client collaboration.',
    },
    backCoverQuote: {
      de: '„Kompakt, respektvoll und voller konkreter Textbeispiele aus der echten Praxis.“',
      en: '“Compact, respectful, and packed with real-world textual examples.”',
    },
    tags: ['Lektorat', 'Handwerk', 'Redaktion', 'Ratgeber', 'Publishing', 'Editing', 'Guide'],
    formats: [
      { type: 'paperback', priceEur: 17.5, isbn: '978-3-982410-02-5', available: true },
      { type: 'ebook', priceEur: 11.49, isbn: '978-3-982410-03-2', available: true },
    ],
    sampleChapterTitle: {
      de: 'Kapitel 1 · Zuhören vor dem Streichen',
      en: 'Chapter 1 · Listen Before You Cut',
    },
    sampleParagraphs: {
      de: [
        'Bevor der erste Korrekturstrich gesetzt wird, braucht ein Manuskript zwanzig Seiten ungestörte Aufmerksamkeit. Wer sofort verbessert, verpasst den eigentlichen Rhythmus des Autors.',
        'Lektorat bedeutet nicht, einen Text in die eigene Sprache zu übersetzen — sondern der Sprache des Autors zu ihrer schärfsten Form zu verhelfen.',
      ],
      en: [
        'Before marking a single deletion, a manuscript deserves twenty uninterrupted pages of attentive reading. Editors who correct from sentence one miss the author’s underlying cadence.',
        'Editing does not mean translating a manuscript into your own voice — it means helping the author’s voice reach its sharpest form.',
      ],
    },
    reviews: [
      {
        quote: {
          de: 'Ein wunderbar klares Kompendium, das ich jedem neuen Mitglied unserer Redaktion in die Hand drücke.',
          en: 'A remarkably clear handbook that I hand to every new editor joining our desk.',
        },
        author: 'Franziska Möller',
        source: { de: 'Cheflektorin, Meridian Medien', en: 'Managing Editor, Meridian Media' },
      },
    ],
    purchaseLinks: {
      direct: '#contact?book=lektorat-als-handwerk',
      amazon: 'https://www.amazon.de/',
      thalia: 'https://www.thalia.de/',
    },
  },
  {
    id: 'book-7',
    slug: 'waldspuren-und-zahlenzauber',
    category: 'malbuecher',
    featured: true,
    popularityRank: 96,
    year: 2025,
    pages: 88,
    language: { de: 'Deutsch & Englisch', en: 'German & English' },
    publisher: 'Edition Werkbank Kinder, Hamburg',
    coverImage: '/images/cover_malbuch_kinder.jpg',
    spineColor: '#365314',
    spineTextColor: '#F7FEE7',
    accentColor: '#CA8A04',
    title: {
      de: 'Waldspuren & Zahlenzauber',
      en: 'Forest Trails & Number Magic',
    },
    subtitle: {
      de: 'Pädagogisches Mal- und Entdeckerbuch für Kinder ab 4 Jahren',
      en: 'Educational woodland coloring and discovery book for ages 4+',
    },
    shortHook: {
      de: '42 ruhig gezeichnete Natur- und Tiermotive, die Feinmotorik, Zählen, Formenverständnis und achtsames Beobachten spielerisch fördern.',
      en: '42 calmly illustrated nature and woodland pages designed to nurture fine motor skills, counting, shape recognition, and mindful focus.',
    },
    blurb: {
      de: 'Entwickelt in enger Abstimmung mit Montessori-Pädagogen verbindet „Waldspuren & Zahlenzauber“ liebevolle botanische Ausmalmotive mit kurzen, kindgerechten Entdeckeraufgaben. Jedes Motiv ist einseitig auf extra starkes 120g-Papier gedruckt, damit Buntstifte und Aquarellfarben nicht durchschlagen — ideal für ruhige Nachmittage zu Hause, in der Kita oder Vorschule.',
      en: 'Developed in consultation with Montessori educators, “Forest Trails & Number Magic” pairs calm botanical woodland drawings with gentle counting and shape-finding prompts. Printed single-sided on sturdy 120gsm drawing paper to prevent bleed-through — crafted for unhurried creative afternoons at home or in early-years classrooms.',
    },
    backCoverQuote: {
      de: '„Endlich ein Kinder-Malbuch ohne Reizüberflutung — pädagogisch klug aufgebaut und ästhetisch ein Genuss.“ — Elternforum Nord',
      en: '“Finally a children’s coloring book free of visual noise — pedagogically thoughtful and genuinely lovely to hold.” — Northern Family Review',
    },
    tags: ['Malbuch', 'Kinder', 'Pädagogik', 'Montessori', 'Feinmotorik', 'Vorschule', 'Coloring Book', 'Kids'],
    formats: [
      { type: 'paperback', priceEur: 12.9, isbn: '978-3-982410-18-6', available: true },
      { type: 'hardcover', priceEur: 18.9, isbn: '978-3-982410-19-3', available: true },
    ],
    sampleChapterTitle: {
      de: 'Doppelseite 1 · Der kleine Fuchs und die fünf Eicheln',
      en: 'Spread 1 · The Woodland Fox and the Five Acorns',
    },
    sampleParagraphs: {
      de: [
        'Entdecker-Impuls (ab 4 Jahren): Suche die fünf Eicheln entlang der Eichenblätter und male sie zuerst in warmen Brauntönen aus. Welche Formen findest du zwischen den Beeren versteckt?',
        'Pädagogischer Hinweis für Eltern: Klare, geschlossene Konturen erleichtern Vorschulkindern die Stifthaltung und stärken ohne Leistungsdruck Konzentration, Farbwahrnehmung und erstes Mengenverständnis.',
      ],
      en: [
        'Discovery prompt (ages 4+): Spot all five acorns tucked among the oak leaves and shade them in warm autumn tones first. Which tiny geometric shapes are hiding near the berries?',
        'Educator note for parents: Clear, generous ink contours support comfortable pencil grip while gently strengthening concentration, color awareness, and early numeracy without screen time.',
      ],
    },
    reviews: [
      {
        quote: {
          de: 'Unsere Vorschulgruppe liebt die klaren Tiermotive — die Kinder vertiefen sich sofort in die kleinen Zähl- und Suchaufgaben.',
          en: 'Our preschool group adores the calm woodland drawings — the children settle straight into the counting and tracing prompts.',
        },
        author: 'Anja Reimann',
        source: { de: 'Leiterin Naturkindergarten Alstertal', en: 'Director, Alstertal Nature Preschool' },
      },
    ],
    purchaseLinks: {
      direct: '#contact?book=waldspuren-und-zahlenzauber',
      amazon: 'https://www.amazon.de/',
      thalia: 'https://www.thalia.de/',
    },
  },
  {
    id: 'book-8',
    slug: 'letzte-linie-quai-vier',
    category: 'comics',
    featured: true,
    popularityRank: 94,
    year: 2025,
    pages: 144,
    language: { de: 'Deutsch & Englisch', en: 'German & English' },
    publisher: 'Alster & Bogen Graphic, Hamburg',
    coverImage: '/images/cover_comic_erwachsene.jpg',
    spineColor: '#0F172A',
    spineTextColor: '#F8FAFC',
    accentColor: '#D97706',
    title: {
      de: 'Letzte Linie: Quai Vier',
      en: 'Last Line: Quai Four',
    },
    subtitle: {
      de: 'Graphic Novel für Erwachsene — ein europäischer Hafen-Noir in vier Akten',
      en: 'Adult Graphic Novel — a European harbor noir in four acts',
    },
    shortHook: {
      de: 'Regen auf Kopfsteinpflaster, eine verschwundene Archivarin und die letzte Straßenbahn über die Hafenbrücke: ein atmosphärischer Comic-Band im klassischen Ligne-Claire-Stil.',
      en: 'Rain on cobblestones, a missing archivist, and the final tram crossing the harbor bridge: an atmospheric adult graphic novel in classic European ligne claire.',
    },
    blurb: {
      de: 'In „Letzte Linie: Quai Vier“ verbindet Richard Pastor literarische Dialogkunst mit präzisem europäischem Comic-Storytelling für Erwachsene. Als der Hafenchronist Viktor im November 1989 eine anonyme Skizzenmappe an der Endhaltestelle Quai Vier findet, gerät er in ein Geflecht aus verschwiegenen Reedereigeschichten, alten Freundschaften und einem ungelösten Verschwinden. 144 vollfarbige Seiten auf mattem Kunstdruckpapier.',
      en: 'In “Last Line: Quai Four,” Richard Pastor blends literary dialogue with crisp European graphic storytelling for adult readers. When harbor archivist Viktor discovers an unsigned sketchbook at the Quai Four tram terminus in November 1989, he uncovers a web of buried shipping secrets, fractured loyalties, and an unsolved disappearance. 144 full-color pages on matte art stock.',
    },
    backCoverQuote: {
      de: '„Ein hinreißend gezeichneter Erwachsenen-Comic zwischen Simenon und moderner Ligne Claire — jedes Panel atmet Kino.“ — Comic-Feuilleton West',
      en: '“A gripping adult graphic novel bridging Simenon and modern ligne claire — every panel breathes cinema.” — European Comics Review',
    },
    tags: ['Comic', 'Graphic Novel', 'Erwachsene', 'Noir', 'Ligne Claire', 'Hafen', 'Adult Comics'],
    formats: [
      { type: 'hardcover', priceEur: 28.0, isbn: '978-3-982410-20-9', available: true },
      { type: 'ebook', priceEur: 14.99, isbn: '978-3-982410-21-6', available: true },
    ],
    sampleChapterTitle: {
      de: 'Akt I · Endhaltestelle Quai Vier, 23:14 Uhr',
      en: 'Act I · Quai Four Terminus, 23:14',
    },
    sampleParagraphs: {
      de: [
        '[Panel 1 — Totale im Regen]: Die stählerne Bogenbrücke spannt sich wie ein dunkles Gerippe über das Hafenbecken. Im warmen Licht des kleinen Eckcafés beschlagen die Scheiben.',
        '[Panel 2 — Nahaufnahme, Viktor unter dem Regenschirm]: „Die Linie Vier fährt seit vierzig Jahren dieselbe Schleife. Und doch fehlt seit Dienstag ein Fahrgast, den jeder hier kannte.“',
        '[Panel 3 — Detail]: Auf der nassen Holzbank liegt eine leinengebundene Mappe — auf dem Vorsatzblatt nur eine einzige Koordinate in Bleistift.',
      ],
      en: [
        '[Panel 1 — Wide rain shot]: The steel arch bridge spans the harbor basin like a dark ribcage. Inside the amber corner café, condensation clouds the glass.',
        '[Panel 2 — Close-up, Viktor beneath his umbrella]: “Line Four has traced the same loop for forty years. Yet since Tuesday, a passenger everyone here knew simply vanished.”',
        '[Panel 3 — Insert detail]: Resting on the damp wooden bench is a linen sketchbook — inside the flyleaf, a single coordinate written in graphite.',
      ],
    },
    reviews: [
      {
        quote: {
          de: 'Souveräne Dramaturgie, pointierte Dialoge und eine nächtliche Farbpalette, die sofort in den Bann zieht.',
          en: 'Assured pacing, razor-sharp dialogue, and a nocturnal color palette that pulls you straight into the rain.',
        },
        author: 'Stefan Krüger',
        source: { de: 'Magazin für Bildliteratur', en: 'Graphic Literature Quarterly' },
      },
    ],
    purchaseLinks: {
      direct: '#contact?book=letzte-linie-quai-vier',
      amazon: 'https://www.amazon.de/',
      thalia: 'https://www.thalia.de/',
    },
  },
];

export const BEFORE_AFTER_SAMPLES: BeforeAfterSample[] = [
  {
    id: 'fiction',
    genreLabel: { de: 'Belletristik / Roman', en: 'Literary Fiction / Novel' },
    before: {
      de: 'Sie ging sehr langsam durch den langen, dunklen Flur nach vorne zur schweren Haustür und fühlte dabei eine wirklich große Unsicherheit in sich aufsteigen, weil sie eigentlich überhaupt nicht wusste, wer da so spät am Abend noch geklingelt hatte.',
      en: 'She walked very slowly down the long, dark hallway toward the heavy front door and felt a really huge uncertainty rising up inside her, because she actually had no idea at all who could possibly be ringing the bell so late in the evening.',
    },
    after: {
      de: 'Zögernd durchquerte sie den dunklen Flur zur Haustür. Wer klingelte um diese Uhrzeit noch?',
      en: 'She moved hesitantly down the dark hall toward the door. Who would ring at this hour?',
    },
    redlineSegments: {
      de: [
        { type: 'removed', text: 'Sie ging sehr langsam durch den langen, ' },
        { type: 'added', text: 'Zögernd durchquerte sie den ' },
        { type: 'same', text: 'dunklen Flur ' },
        { type: 'removed', text: 'nach vorne zur schweren ' },
        { type: 'added', text: 'zur ' },
        { type: 'same', text: 'Haustür' },
        { type: 'removed', text: ' und fühlte dabei eine wirklich große Unsicherheit in sich aufsteigen, weil sie eigentlich überhaupt nicht wusste, wer da so spät am Abend noch geklingelt hatte.' },
        { type: 'added', text: '. Wer klingelte um diese Uhrzeit noch?' },
      ],
      en: [
        { type: 'same', text: 'She ' },
        { type: 'removed', text: 'walked very slowly ' },
        { type: 'added', text: 'moved hesitantly ' },
        { type: 'same', text: 'down the ' },
        { type: 'removed', text: 'long, ' },
        { type: 'same', text: 'dark ' },
        { type: 'removed', text: 'hallway toward the heavy front ' },
        { type: 'added', text: 'hall toward the ' },
        { type: 'same', text: 'door' },
        { type: 'removed', text: ' and felt a really huge uncertainty rising up inside her, because she actually had no idea at all who could possibly be ringing the bell so late in the evening.' },
        { type: 'added', text: '. Who would ring at this hour?' },
      ],
    },
    notes: {
      de: [
        'Füllwörter („sehr“, „wirklich“, „eigentlich“, „überhaupt“) gestrichen — das Tempo zieht unmittelbar an.',
        '„Show, don’t tell“: Statt Unsicherheit bloß zu behaupten, macht die erlebte Frage am Satzende die Anspannung direkt spürbar.',
        'Redundante Adjektivketten gekürzt, sodass jedes verbleibende Wort Gewicht trägt.',
      ],
      en: [
        'Trimmed weak intensifiers (“very”, “really”, “actually”, “at all”) to tighten narrative tension immediately.',
        'Replaced explanatory telling (“felt uncertainty”) with free indirect thought, placing the reader directly inside the character’s mind.',
        'Reduced stacked adjectives so the rhythm matches the suspense of the scene.',
      ],
    },
  },
  {
    id: 'nonfiction',
    genreLabel: { de: 'Sachbuch / Fachbuch', en: 'Non-Fiction / Business' },
    before: {
      de: 'In der heutigen, sich extrem schnell verändernden digitalen Arbeitswelt ist es für moderne Führungskräfte von absolut entscheidender Bedeutung, dass eine klare und transparente Durchführung der Kommunikation regelmäßig stattfindet.',
      en: 'In today’s extremely rapidly changing digital working world, it is of absolutely decisive importance for modern leaders that a clear and transparent execution of communication regularly takes place.',
    },
    after: {
      de: 'In einer digitalen Arbeitswelt müssen Führungskräfte klar und verlässlich kommunizieren.',
      en: 'In a digital workplace, leaders must communicate clearly and reliably.',
    },
    redlineSegments: {
      de: [
        { type: 'same', text: 'In ' },
        { type: 'removed', text: 'der heutigen, sich extrem schnell verändernden ' },
        { type: 'added', text: 'einer ' },
        { type: 'same', text: 'digitalen Arbeitswelt ' },
        { type: 'removed', text: 'ist es für moderne Führungskräfte von absolut entscheidender Bedeutung, dass eine klare und transparente Durchführung der Kommunikation regelmäßig stattfindet.' },
        { type: 'added', text: 'müssen Führungskräfte klar und verlässlich kommunizieren.' },
      ],
      en: [
        { type: 'same', text: 'In ' },
        { type: 'removed', text: 'today’s extremely rapidly changing ' },
        { type: 'added', text: 'a ' },
        { type: 'same', text: 'digital ' },
        { type: 'removed', text: 'working world, it is of absolutely decisive importance for modern leaders that a clear and transparent execution of communication regularly takes place.' },
        { type: 'added', text: 'workplace, leaders must communicate clearly and reliably.' },
      ],
    },
    notes: {
      de: [
        'Nominalstil („Durchführung der Kommunikation stattfindet“) in ein aktives, tragfähiges Verb („kommunizieren“) aufgelöst.',
        'Abgegriffene Einleitungsfloskeln („In der heutigen, sich extrem schnell verändernden…“) gestrichen — die Aussage gewinnt sofort Autorität.',
        'Um 60 % gekürzt bei 100 % identischem Informationsgehalt.',
      ],
      en: [
        'Dissolved heavy nominalizations (“execution of communication takes place”) into an active, direct verb (“communicate”).',
        'Removed throat-clearing clichés (“In today’s extremely rapidly changing…”) so the thesis lands with authority.',
        'Reduced word count by 60% while preserving 100% of the substantive meaning.',
      ],
    },
  },
  {
    id: 'guidebook',
    genreLabel: { de: 'Ratgeber / Selfpublishing', en: 'Craft Guide / Self-Publishing' },
    before: {
      de: 'Man sollte versuchen, jeden Tag wenigstens eine kleine Zeitspanne für das eigene Schreiben freizuhalten, denn sonst besteht häufig die Gefahr, dass man den roten Faden verliert und das Buchprojekt irgendwann komplett abbricht.',
      en: 'One should try to keep at least a small span of time free every day for one’s own writing, because otherwise there is frequently the danger that one loses the thread and eventually abandons the book project completely.',
    },
    after: {
      de: 'Reservieren Sie täglich dreißig feste Minuten zum Schreiben. So halten Sie den roten Faden — und bringen Ihr Buch sicher ins Ziel.',
      en: 'Reserve thirty dedicated minutes each day to write. You will hold the narrative thread — and carry your book to completion.',
    },
    redlineSegments: {
      de: [
        { type: 'removed', text: 'Man sollte versuchen, jeden Tag wenigstens eine kleine Zeitspanne für das eigene Schreiben freizuhalten, denn sonst besteht häufig die Gefahr, dass man den roten Faden verliert und das Buchprojekt irgendwann komplett abbricht.' },
        { type: 'added', text: 'Reservieren Sie täglich dreißig feste Minuten zum Schreiben. So halten Sie den roten Faden — und bringen Ihr Buch sicher ins Ziel.' },
      ],
      en: [
        { type: 'removed', text: 'One should try to keep at least a small span of time free every day for one’s own writing, because otherwise there is frequently the danger that one loses the thread and eventually abandons the book project completely.' },
        { type: 'added', text: 'Reserve thirty dedicated minutes each day to write. You will hold the narrative thread — and carry your book to completion.' },
      ],
    },
    notes: {
      de: [
        'Unpersönliches „Man sollte versuchen“ durch direkte, motivierende Leseransprache ersetzt.',
        'Vage Angabe („kleine Zeitspanne“) in eine konkrete, umsetzbare Empfehlung überführt.',
        'Positiver, handlungsorientierter Satzschluss statt drohender Verneinung.',
      ],
      en: [
        'Replaced distant “one should try” phrasing with direct, energizing second-person address.',
        'Turned vague advice (“a small span of time”) into a concrete, repeatable daily habit.',
        'Shifted the ending from fear of failure to clear forward momentum.',
      ],
    },
  },
];

export const TESTIMONIALS: ClientTestimonial[] = [
  {
    id: 't1',
    name: 'Dr. Philipp Kästner',
    role: { de: 'Sachbuchautor & Unternehmensberater, Zürich', en: 'Non-Fiction Author & Advisor, Zurich' },
    projectType: { de: 'Premium-Lektorat · 62.000 Wörter (DE)', en: 'Premium Edit · 62,000 words (DE)' },
    quote: {
      de: 'Mein Manuskript hatte fundierte Inhalte, aber zu viele akademische Umwege. Richard Pastor hat die Argumentation messerscharf herausgearbeitet, ohne meinen Ton zu verfremden.',
      en: 'My draft had solid research but far too many academic detours. Richard sharpened the argument to razor clarity without ever distorting my personal voice.',
    },
    outcome: {
      de: 'Ergebnis: Angenommen beim ersten Wirtschaftsverlag, 2. Auflage nach 4 Monaten.',
      en: 'Outcome: Accepted by first target business publisher; second print run within 4 months.',
    },
  },
  {
    id: 't2',
    name: 'Hannah-Marie Vogt',
    role: { de: 'Romanautorin, München', en: 'Novelist, Munich' },
    projectType: { de: 'Stil-Lektorat & Gutachten · 84.000 Wörter (DE)', en: 'Line Edit & Letter · 84,000 words (DE)' },
    quote: {
      de: 'Das achtseitige Gutachten war ein Wendepunkt für meinen Debütroman. Seine Hinweise zum Spannungsbogen im Mittelteil waren so präzise, dass ich sofort wusste, was zu tun ist.',
      en: 'The eight-page editorial letter transformed my debut novel. His structural notes on the middle act were so clear I knew immediately how to revise.',
    },
    outcome: {
      de: 'Ergebnis: Literaturagentur-Vertrag sechs Wochen nach Abschluss der Überarbeitung.',
      en: 'Outcome: Signed with a literary agency six weeks after completing revisions.',
    },
  },
  {
    id: 't3',
    name: 'David Mercer',
    role: { de: 'Founder & Author, London (via Fiverr Pro)', en: 'Founder & Author, London (via Fiverr)' },
    projectType: { de: 'Standard-Stillektorat · 38.000 Wörter (EN)', en: 'Standard Line Edit · 38,000 words (EN)' },
    quote: {
      de: 'Termintreu auf die Stunde, außergewöhnlich feines Sprachgefühl im Englischen wie im Deutschen und extrem hilfreiche Randkommentare in Word.',
      en: 'Delivered to the hour, extraordinary command of both English and German cadence, and deeply thoughtful margin commentary in Word.',
    },
    outcome: {
      de: 'Ergebnis: 4,9-Sterne-Leserbewertung bei über 140 Rezensionen nach Launch.',
      en: 'Outcome: 4.9-star reader average across 140+ verified launch reviews.',
    },
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-nda',
    question: {
      de: 'Bleibt mein unveröffentlichtes Manuskript absolut vertraulich?',
      en: 'Will my unpublished manuscript remain strictly confidential?',
    },
    answer: {
      de: 'Ja, ausnahmslos. Jede Datei wird lokal und verschlüsselt verarbeitet, niemals an Dritte weitergegeben und selbstverständlich nicht in externe KI-Systeme hochgeladen. Vor Projektbeginn unterzeichne ich auf Wunsch gerne eine schriftliche Vertraulichkeitsvereinbarung (NDA).',
      en: 'Yes, without exception. Every manuscript is handled locally and confidentially, never shared with third parties, and never uploaded to external AI training systems. I gladly sign a mutual NDA before you send any files.',
    },
  },
  {
    id: 'faq-formats',
    question: {
      de: 'In welchen Dateiformaten arbeiten wir zusammen?',
      en: 'Which file formats do you accept and deliver?',
    },
    answer: {
      de: 'Standardmäßig arbeite ich in Microsoft Word (.docx) im Modus „Änderungen nachverfolgen“ (Track Changes) mit erklärenden Randkommentaren. Auf Wunsch sind auch LibreOffice (.odt), Google Docs, Scrivener-Exporte oder PDF-Fahnenkorrekturen (für den Satz) möglich.',
      en: 'My standard workflow uses Microsoft Word (.docx) with Track Changes and clear margin comments so you remain in full control of every edit. LibreOffice (.odt), Google Docs, Scrivener exports, and typeset PDF galley proofs are also supported.',
    },
  },
  {
    id: 'faq-sample',
    question: {
      de: 'Gibt es vorab ein kostenloses Probelektorat?',
      en: 'Do you offer a sample edit before booking?',
    },
    answer: {
      de: 'Für Manuskripte ab 15.000 Wörtern biete ich ein unverbindliches Probelektorat von ca. 500 Wörtern (ca. 2 Normseiten) an. So können Sie meinen Stil und die Art meiner Rückmeldungen direkt an Ihrem eigenen Text prüfen, bevor Sie sich entscheiden.',
      en: 'For manuscripts over 15,000 words, I provide a complimentary ~500-word sample edit. This lets you inspect my editorial touch and margin notes on your own prose before committing to a full booking.',
    },
  },
  {
    id: 'faq-fiverr',
    question: {
      de: 'Worin liegt der Unterschied zwischen Direktbuchung und Fiverr?',
      en: 'What is the difference between booking directly vs. via Fiverr?',
    },
    answer: {
      de: 'Qualität, Sorgfalt und persönlicher Kontakt sind identisch. Über Fiverr profitieren internationale Kundinnen von automatischer Plattform-Abwicklung, Treuhandzahlung und schneller Paketbuchung. Bei Direktbuchung erhalten Sie eine reguläre Rechnung sowie bei längeren Buchprojekten eine flexible Ratenzahlung (z. B. 50 % Start, 50 % Abnahme).',
      en: 'Editorial rigor and personal communication are identical. Booking on Fiverr offers built-in escrow, multi-currency checkout, and quick standardized orders. Direct booking provides standard B2B/author invoicing and flexible milestone splits for full-length books.',
    },
  },
  {
    id: 'faq-revisions',
    question: {
      de: 'Sind Rückfragen oder Revisionen nach der Lieferung enthalten?',
      en: 'Are follow-up questions or revisions included after delivery?',
    },
    answer: {
      de: 'Im Standard- und Premium-Paket ist mindestens eine gezielte Rückfragerunde nach Ihrer Durchsicht inklusive. Im Premium-Lektorat erfolgt zudem ein vollständiger zweiter Durchgang nach Ihrer Überarbeitung sowie ein 30-minütiges Abschlussgespräch.',
      en: 'Standard and Premium tiers include at least one dedicated follow-up round after you review the markup. The Premium package also includes a complete second editorial pass after your revisions plus a 30-minute wrap-up call.',
    },
  },
  {
    id: 'faq-cover',
    question: {
      de: 'Welche Daten erhalte ich bei der Buchcover-Erstellung?',
      en: 'What deliverables are included in Book Cover Design?',
    },
    answer: {
      de: 'Sie erhalten hochauflösende E-Book-Dateien (JPG/PNG) sowie im Print-Paket einen exakt auf Ihre Seitenzahl und Papiersorte berechneten Komplettumschlag (Front, Buchrücken, Rückseite mit Klappentext und ISBN-Feld) als druckfertiges CMYK-PDF/X-4 für KDP, BoD, Tolino oder klassische Druckereien — inklusive voller kommerzieller Nutzungsrechte.',
      en: 'You receive high-resolution ebook files (JPG/PNG) plus, in the Print & E-Book package, a full wraparound jacket calculated to your exact page count and paper stock (front, spine, back with blurb and barcode space) as press-ready CMYK PDF/X-4 for KDP, IngramSpark, or offset printers — with full commercial publication rights.',
    },
  },
  {
    id: 'faq-courses-mentoring',
    question: {
      de: 'Wie funktionieren das Extra „Persönliche Betreuung“ und die Lehrgänge zum Lektorat?',
      en: 'How do the Personal 1:1 Accompaniment extra and Editing Courses work?',
    },
    answer: {
      de: 'Das Extra „Persönliche Betreuung“ (+€180) lässt sich zu jedem Lektorat hinzubuchen und umfasst ein Auftaktgespräch, zwei persönliche 45-Minuten-Video-Sessions sowie direkte E-Mail-Begleitung während Ihrer Überarbeitung. Die Lehrgänge zum Lektorat finden in kleinen Online-Gruppen oder im 1:1-Format mit realen Praxismanuskripten, Arbeitsheft und Abschlusszertifikat statt.',
      en: 'The Personal 1:1 Accompaniment extra (+€180) can be added to any editing tier and includes a kickoff call, two 45-minute live video sessions, and direct email guidance throughout your revision. Editing courses run online in small cohorts or 1:1 formats using real practice manuscripts, a workbook, and a completion certificate.',
    },
  },
  {
    id: 'faq-audiobook',
    question: {
      de: 'Werden die Audiobooks wirklich mit echter menschlicher Stimme produziert?',
      en: 'Are audiobooks genuinely recorded with a real professional human voice?',
    },
    answer: {
      de: 'Ja, zu 100 %. Jedes Hörbuch wird von einer echten, professionellen Sprecherstimme im akustisch optimierten Tonstudio eingelesen — niemals mit synthetischen KI-Stimmen. Vor Produktionsbeginn erhalten Sie eine kostenlose 3-Minuten-Stimmprobe anhand Ihres eigenen Manuskripts, und die fertigen Dateien werden vollständig ACX-/Audible- und Spotify-konform gemastert.',
      en: 'Yes — 100%. Every audiobook is performed by a real professional human voice inside an acoustically treated studio, never synthetic AI narration. You receive a complimentary 3-minute custom audition on your own manuscript beforehand, and final chapter files are delivered mastered to ACX/Audible and Spotify standards.',
    },
  },
];

export const GOOGLE_REVIEWS: GoogleReview[] = [
  {
    id: 'gr-1',
    author: 'Katrin S.',
    badge: { de: 'Local Guide · 14 Rezensionen', en: 'Local Guide · 14 reviews' },
    rating: 5,
    relativeDate: { de: 'vor 3 Wochen', en: '3 weeks ago' },
    serviceTag: { de: 'Stil-Lektorat & Buchcover', en: 'Line Editing & Cover Design' },
    text: {
      de: 'Herausragende Zusammenarbeit für mein Sachbuch! Sowohl das Lektorat mit persönlicher 1:1-Betreuung als auch das druckfertige Buchcover haben Verlagsniveau. Klare Empfehlung.',
      en: 'Outstanding collaboration on my non-fiction book! Both the line editing with personal 1:1 coaching and the press-ready book cover reached true publishing-house quality. Wholeheartedly recommended.',
    },
  },
  {
    id: 'gr-2',
    author: 'Markus Albrecht',
    badge: { de: 'Verifizierter Google-Nutzer', en: 'Verified Google Reviewer' },
    rating: 5,
    relativeDate: { de: 'vor 1 Monat', en: '1 month ago' },
    serviceTag: { de: 'Audiobook · Echte Stimme', en: 'Audiobook · Real Voice' },
    text: {
      de: 'Wir haben unseren Roman als Hörbuch mit echter Studio-Stimme produzieren lassen. Kein Vergleich zu KI-Stimmen — warme Betonung, glasklarer Schnitt und sofort bei Audible freigegeben.',
      en: 'We produced our novel as a real-voice studio audiobook here. No comparison to AI voices — warm phrasing, crisp studio editing, and approved on Audible on the very first upload.',
    },
  },
  {
    id: 'gr-3',
    author: 'Elena Morales',
    badge: { de: 'Local Guide · 9 Rezensionen', en: 'Local Guide · 9 reviews' },
    rating: 5,
    relativeDate: { de: 'vor 2 Monaten', en: '2 months ago' },
    serviceTag: { de: 'Lehrgang zum Lektorat', en: 'Book Editing Course' },
    text: {
      de: 'Der 8-wöchige Praxis-Lehrgang zum Lektorat war enorm strukturiert und praxisnah. Richard gibt unglaublich präzises, wertschätzendes Feedback an echten Texten.',
      en: 'The 8-week professional editing course was remarkably structured and hands-on. Richard gives extraordinarily sharp, respectful feedback on authentic manuscripts.',
    },
  },
];

export const YOUTUBE_VIDEOS: YouTubeVideoItem[] = [
  {
    id: 'yt-1',
    title: {
      de: 'Live-Lektorat: Wie ein Absatz 40 % klarer wird (Vorher / Nachher)',
      en: 'Live Line Edit: Making a Novel Paragraph 40% Sharper (Before & After)',
    },
    topic: { de: 'Lektorat-Werkstatt', en: 'Editing Workshop' },
    duration: '14:28',
    thumbnail: '/images/cover_architektur_sprache.jpg',
    url: EXTERNAL_LINKS.youtubeChannel,
  },
  {
    id: 'yt-2',
    title: {
      de: 'Autorenlesung: Kapitel 1 aus „Die Stille der Elbmündung“ (Studioaufnahme)',
      en: 'Author Reading: Chapter 1 of “The Silence of the Elbe Estuary” (Studio)',
    },
    topic: { de: 'Lesung & Buchvorstellung', en: 'Author Reading' },
    duration: '11:05',
    thumbnail: '/images/cover_elbmundung.jpg',
    url: EXTERNAL_LINKS.youtubeChannel,
  },
  {
    id: 'yt-3',
    title: {
      de: 'Echte Stimme vs. KI: Blick ins Hörbuch-Tonstudio & ACX-Mastering',
      en: 'Real Human Voice vs. AI: Inside the Audiobook Studio & ACX Mastering',
    },
    topic: { de: 'Hörbuch-Studio', en: 'Audiobook Studio' },
    duration: '09:42',
    thumbnail: '/images/author_portrait_richard.jpg',
    url: EXTERNAL_LINKS.youtubeChannel,
  },
];
