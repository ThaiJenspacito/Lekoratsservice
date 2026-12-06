import { SUPPORTED_LOCALES } from './config';
import { dashboardTranslations } from './dashboard';
import { audiobookTranslations, mediaTranslations } from './extensions';
import { asianDictionaries } from './locales/asian';
import { europeanDictionaries } from './locales/european';
import { newsletterTranslations } from './newsletter';
import { platformSkillsTranslations } from './skills';
import { shopTranslations } from './shop';
import { stripeTranslations } from './stripe';
import type { BaseDictionary, Dictionary, Locale } from './types';

export { SUPPORTED_LOCALES };

const coreDictionaries: Record<'de' | 'en', BaseDictionary> = {
  de: {
    meta: {
      siteName: 'Richard Pastor',
      title: 'Richard Pastor — Autor, Buchgestaltung & Professionelles Lektorat',
      description:
        'Eigene Bücher aus Belletristik, Sachbuch, Ratgeber, pädagogischen Malbüchern für Kinder und Comics für Erwachsene sowie Lektorat und Buchcover-Erstellung (DE/EN).',
    },
    nav: {
      books: 'Bücher',
      shop: 'Shop',
      allBooks: 'Alle Bücher ansehen',
      editing: 'Lektorat',
      about: 'Über mich',
      references: 'Referenzen',
      requestEditing: 'Lektorat anfragen',
      menuOpen: 'Navigation öffnen',
      menuClose: 'Navigation schließen',
      switchThemeToDark: 'Zum dunklen Erscheinungsbild wechseln',
      switchThemeToLight: 'Zum hellen Erscheinungsbild wechseln',
      languageLabel: 'Sprache wählen',
    },
    categories: {
      belletristik: {
        label: 'Belletristik',
        description: 'Literarische Romane über Erinnerung, Landschaft und menschliche Übergänge.',
      },
      sachbuch: {
        label: 'Sachbuch',
        description: 'Präzise Essays und Analysen zu Sprache, Ästhetik und Denkstrukturen.',
      },
      ratgeber: {
        label: 'Ratgeber',
        description: 'Praxisnahe Handbücher für Schreiben, Strukturierung und Buchveröffentlichung.',
      },
      kurzgeschichten: {
        label: 'Kurzgeschichten',
        description: 'Verdichtete Erzählungen über Begegnungen zwischen Städten und Jahreszeiten.',
      },
      malbuecher: {
        label: 'Malbücher für Kinder',
        description: 'Pädagogisch durchdachte Mal- und Lernbücher zur Förderung von Feinmotorik, Naturwissen und Kreativität.',
      },
      comics: {
        label: 'Comics für Erwachsene',
        description: 'Atmosphärische Graphic Novels und illustrierte Erzählbände mit literarischem Anspruch.',
      },
    },
    hero: {
      kicker: 'Autor, Buchgestalter & Freier Lektor · Deutsch & Englisch · Hamburg',
      headline: 'Bücher, die bleiben. Lektorat, das Ihre Stimme trägt.',
      subheadline:
        'Veröffentlichte Literatur, pädagogische Kindermalbücher und Comics für Erwachsene — ergänzt durch präzises Lektorat und professionelle Buchcover-Erstellung direkt oder über Fiverr.',
      primaryCta: 'Lektorat anfragen',
      secondaryCta: 'Bücher entdecken',
      featuredBookCaption: 'Neuerscheinung · Belletristik',
      inspectBook: 'Details & Leseprobe',
      viewAngles: {
        front: 'Cover',
        spine: 'Buchrücken',
        back: 'Rückseite',
      },
      metrics: [
        { value: '180+', label: 'Lektorierte Manuskripte (DE & EN)' },
        { value: '4,98 / 5,0', label: 'Bewertung aus 94 Fiverr- & Direktprojekten' },
        { value: '8 Bücher', label: 'Eigene Veröffentlichungen im Buchhandel' },
        { value: '100 % NDA', label: 'Vertraulicher Umgang mit jedem Text' },
      ],
    },
    catalog: {
      kicker: 'Eigene Veröffentlichungen',
      title: 'Bücher & Editionen',
      subtitle:
        'Sorgfältig gestaltete Ausgaben aus Belletristik, Sachbuch, Ratgeber, pädagogischen Malbüchern für Kinder und Comics für Erwachsene. Direkt filtern, Leseproben öffnen oder bestellen.',
      allCategories: 'Alle Kategorien',
      searchPlaceholder: 'Titel, Thema oder ISBN suchen…',
      searchLabel: 'Buchkatalog durchsuchen',
      sortLabel: 'Sortierung',
      sortOptions: {
        newest: 'Neuerscheinungen zuerst',
        popular: 'Beliebtheit',
        title: 'Titel A–Z',
      },
      resultCountSingular: '1 Buch gefunden',
      resultCountPlural: '{count} Bücher gefunden',
      quickSample: 'Leseprobe',
      viewDetails: 'Details ansehen',
      fromPrice: 'ab',
      pagesUnit: 'Seiten',
      emptyTitle: 'Keine Bücher für diese Auswahl',
      emptyBody: 'Setzen Sie die Kategorie oder den Suchbegriff zurück, um alle verfügbaren Ausgaben anzuzeigen.',
      resetFilters: 'Filter zurücksetzen',
      viewAllLink: 'Zum vollständigen Katalog',
    },
    bookDetail: {
      home: 'Start',
      books: 'Bücher',
      blurbHeading: 'Über das Buch',
      formatsHeading: 'Ausgabe wählen',
      openSample: 'Leseprobe öffnen',
      buyDirect: 'Direkt bestellen (Signiert)',
      buyAmazon: 'Bei Amazon ansehen',
      buyThalia: 'Bei Thalia bestellen',
      checkoutNote: 'Sichere Direktbestellung über Stripe Checkout (Karte, Apple Pay, SEPA) — verschlüsselt und ohne Kontopflicht.',
      metadataHeading: 'Bibliografische Angaben',
      metaFields: {
        pages: 'Umfang',
        language: 'Sprache',
        isbn: 'ISBN-13',
        year: 'Erscheinungsjahr',
        publisher: 'Verlag / Imprint',
        format: 'Gewählte Ausgabe',
      },
      reviewsHeading: 'Pressestimmen & Leserurteile',
      relatedHeading: 'Weitere Bücher in dieser Kategorie',
      backToCatalog: 'Zurück zum Buchkatalog',
      formatLabels: {
        hardcover: 'Gebundene Ausgabe',
        paperback: 'Taschenbuch',
        ebook: 'E-Book (EPUB)',
      },
    },
    sampleModal: {
      eyebrow: 'Leseprobe · Auszug aus Kapitel 1',
      close: 'Leseprobe schließen',
      fontSizeSmaller: 'Schrift verkleinern',
      fontSizeLarger: 'Schrift vergrößern',
      continueReading: 'Vollständige Ausgabe auf der Buchseite',
      orderNow: 'Zur Buchdetailseite',
    },
    services: {
      kicker: 'Lektorat, Buchgestaltung & Lehrgänge',
      title: 'Präzision im Text, starke Buchcover — und fundierte Lehrgänge zum Lektorat',
      subtitle:
        'Drei klar abgegrenzte Lektorats-Pakete (optional mit persönlicher 1:1-Betreuung als Extra), maßgeschneiderte Buchcover-Erstellung sowie praxisnahe Lehrgänge für angehende Lektoren und Selfpublisher.',
      recommendedLabel: 'Meistgebucht',
      deliveryLabel: 'Lieferzeit',
      perThousandWords: 'pro 1.000 Wörter',
      selectPackageCta: 'Paket anfragen',
      fiverrCta: 'Über Fiverr buchen',
      fiverrNote: 'Kostenloses Probelektorat (ca. 500 Wörter) bei Manuskripten ab 15.000 Wörtern inklusive.',
      tiers: {
        basic: {
          index: '01',
          name: 'Basic — Korrektorat',
          tagline: 'Für druckreife Texte, die den letzten fehlerfreien Schliff benötigen.',
          delivery: 'ab 2 Werktagen',
          idealFor: 'Abgeschlossene Manuskripte, Artikel, Webtexte',
          features: [
            'Orthografie, Grammatik und Zeichensetzung nach aktuellem Duden / Oxford-Standard',
            'Prüfung auf Wortdopplungen, Tippfehler und einheitliche Schreibweisen',
            'Saubere Typografie (Anführungszeichen, Gedankenstriche, Zahlenformate)',
            'Lieferung als Word-Datei im Modus „Änderungen nachverfolgen“ + Reinversion',
          ],
        },
        standard: {
          index: '02',
          name: 'Standard — Stil- & Sprachlektorat',
          tagline: 'Für flüssige, ausdrucksstarke Prosa mit klarem Rhythmus und sauberem Ton.',
          delivery: 'ab 4 Werktagen',
          idealFor: 'Romane, Sachbücher, Ratgeber, anspruchsvolle Selfpublisher',
          features: [
            'Alle Leistungen aus dem Basic-Korrektorat vollständig enthalten',
            'Optimierung von Satzmelodie, Lesefluss, Wortwahl und Präzision',
            'Eliminierung von Füllwörtern, Schachtelsätzen und Perspektivbrüchen',
            'Kommentierte Randnotizen für bewusste stilistische Entscheidungen',
            'Eine kostenfreie Rückfragerunde nach Ihrer Durchsicht',
          ],
        },
        premium: {
          index: '03',
          name: 'Premium — Voll-Lektorat & Gutachten',
          tagline: 'Ganzheitliche Verlagsbetreuung von der Dramaturgie bis zur Druckreife.',
          delivery: 'ab 7 Werktagen',
          idealFor: 'Verlagsbewerbungen, Buchdebüts, komplexe Sach- & Romanprojekte',
          features: [
            'Vollständiges Stil- und Sprachlektorat in zwei aufeinanderfolgenden Durchgängen',
            'Schriftliches Manuskript-Gutachten (5–8 Seiten) zu Aufbau, Figuren & Spannungsbogen',
            'Plausibilitäts-, Logik- und Zielgruppenprüfung kapitelweise dokumentiert',
            '30-minütiges Abschlussgespräch zur Umsetzung der Empfehlungen',
            'Priorisierte Terminvergabe und umfassende Vertraulichkeitsvereinbarung (NDA)',
          ],
        },
      },
      coverDesign: {
        index: '04',
        eyebrow: 'Buchgestaltung & Cover-Design',
        name: 'Buchcover-Erstellung',
        tagline:
          'Verlagsreife Cover-Gestaltung für Belletristik, Sachbuch und Ratgeber — typografisch präzise, zielgruppengerecht und druckfertig für KDP, BoD, Tolino & Buchhandel.',
        delivery: 'ab 5 Werktagen',
        fixedPriceNote: 'Festpreis inkl. Nutzungsrechten',
        selectScopeLabel: 'Cover-Umfang wählen',
        requestCta: 'Buchcover anfragen',
        fiverrCta: 'Cover über Fiverr buchen',
        bundleHint:
          'Kombi-Vorteil: In Verbindung mit einem Lektorat erhalten Sie das Print- & E-Book-Cover zum Vorzugspreis von €290.',
        showcaseCaption: 'Beispiel-Umschläge aus der eigenen Editions- & Gestaltungsarbeit',
        scopes: {
          ebook: {
            label: 'E-Book Cover',
            summary: 'Hochauflösendes Titelcover (JPG/PNG) für Kindle, Tolino & Apple Books',
          },
          printBundle: {
            label: 'Print & E-Book',
            summary: 'E-Book + kompletter Druckumschlag (Front, exakter Buchrücken & Rückseite als PDF/X-4)',
          },
          fullEdition: {
            label: 'Komplett-Edition',
            summary: 'Print & E-Book, offene Quelldateien, 3D-Buch-Mockups & Social-Media-Grafiken',
          },
        },
        features: [
          'Zwei eigenständige Erstentwürfe auf Basis von Genre, Klappentext & Zielgruppe',
          'Exakte Berechnung der Buchrückenbreite sowie druckfertige PDF/X-4-Daten (CMYK, Beschnitt)',
          'Zwei Korrekturschleifen für Typografie, Farbstimmung und Bildkomposition inklusive',
          'Rechtssichere Bildlizenzen & volle kommerzielle Nutzungsrechte für Print und Digital',
        ],
      },
      personalMentoring: {
        eyebrow: 'Optionales Extra zu jedem Lektorat',
        name: 'Lektorat mit persönlicher Betreuung',
        priceLabel: '+€180 pauschal als Extra',
        description:
          'Für alle, die ihr Manuskript nicht nur kommentiert zurückerhalten, sondern aktiv im Dialog weiterentwickeln möchten — persönlich begleitet von der ersten Fassung bis zur Abnahme.',
        highlights: [
          '30-minütiges Auftaktgespräch zu Zielgruppe, Tonlage und dramaturgischen Prioritäten',
          'Zwei persönliche 45-Minuten-Video-Sessions während und nach dem Lektorat',
          'Direkter Rückfragen-Support per E-Mail während Ihrer gesamten Überarbeitungsphase',
        ],
        cta: 'Lektorat mit persönlicher Betreuung anfragen',
      },
      courses: {
        index: '05',
        eyebrow: 'Aus- & Weiterbildung',
        name: 'Lehrgänge zum Lektorat',
        tagline:
          'Praxisnahe Online- und Kompaktlehrgänge aus echter Verlags- und Freelance-Praxis: Lernen Sie systematisches Textlektorat, Stilsicherheit, Korrektorat-Standards und professionelle Autorenkommunikation.',
        durationUnit: 'Wochen',
        selectFormatLabel: 'Lehrgangsformat wählen',
        fixedPriceNote: 'inkl. Arbeitsheft & Praxisübungen',
        requestCta: 'Lehrgang anfragen',
        certificateNote: 'Abschlusszertifikat nach praxisnaher Projektarbeit inklusive.',
        formats: {
          selfEdit: {
            label: 'Selbstlektorat kompakt',
            summary: 'Für Autorinnen & Autoren: Systematische Überarbeitung des eigenen Manuskripts in 3 Ebenen',
            formatDetail: '4 Module · Live-Q&A · Checklisten & Textvorlagen',
          },
          proCourse: {
            label: 'Praxis-Lehrgang Lektorat',
            summary: 'Berufsorientierter Lehrgang zu Korrektorat, Stil-Lektorat, Gutachten & Honorarkalkulation',
            formatDetail: '8 Wochen · Wöchentliche Live-Werkstatt · Reale Übungsmanuskripte',
          },
          mentoredCohort: {
            label: 'Intensiv inkl. 1:1-Mentoring',
            summary: 'Vollständiger Lektorats-Lehrgang plus 4 persönliche 1:1-Feedback-Sessions an eigenen Projekten',
            formatDetail: '12 Wochen · Persönliches Mentoring · Praxis-Zertifikat',
          },
        },
        curriculumHeading: 'Was Sie im Lehrgang konkret beherrschen',
        features: [
          'Sichere Trennung von Korrektorat, Stil-Lektorat und strukturellem Manuskript-Gutachten',
          'Arbeiten mit echten Textauszügen aus Belletristik, Sachbuch, Ratgeber und Kinderbuch',
          'Wertschätzende Randkommentare formulieren, die Autorinnen weiterbringen statt bevormunden',
          'Praxis-Einblick in Verlagsstandards, Normseiten-Kalkulation und Kundenakquise (inkl. Fiverr)',
        ],
      },
    },
    calculator: {
      kicker: 'Transparenter Kalkulator',
      title: 'Wortzahl- & Preisrechner',
      subtitle:
        'Schätzen Sie Budget und Bearbeitungszeit für Ihr Manuskript in Sekunden ein. Ab 30.000 Wörtern greift automatisch ein gestaffelter Mengenrabatt.',
      wordCountLabel: 'Wortzahl Ihres Manuskripts',
      wordsUnit: 'Wörter',
      normPagesLabel: 'Entspricht ca.',
      tierLabel: 'Gewünschte Lektorats-Stufe',
      languageLabel: 'Manuskriptsprache',
      languages: {
        de: 'Deutsch (Duden-Standard)',
        en: 'Englisch (UK / US)',
      },
      expressLabel: 'Express-Bearbeitung (ca. 35 % schneller)',
      expressHint: '+30 % Prioritätszuschlag',
      coverAddonLabel: 'Buchcover-Erstellung hinzufügen (Print & E-Book)',
      coverAddonHint: '+€290 Kombi-Preis statt €340',
      coverAddonApplied: 'Inkl. Buchcover-Erstellung (Print & E-Book Kombi: +€290)',
      mentoringAddonLabel: 'Persönliche 1:1-Betreuung als Extra',
      mentoringAddonHint: '+€180 (Auftakt-Call, 2× Coaching & E-Mail-Begleitung)',
      mentoringAddonApplied: 'Inkl. persönlicher 1:1-Betreuung als Extra (+€180)',
      estimateHeading: 'Unverbindliche Kostenschätzung',
      priceRangeLabel: 'Geschätztes Honorar (netto)',
      deliveryTimeLabel: 'Voraussichtliche Lieferzeit',
      daysUnit: 'Werktage',
      volumeDiscountApplied: 'Mengenrabatt berücksichtigt (-{percent} %)',
      disclaimer: 'Richtwert zur Orientierung. Das verbindliche Festpreisangebot erhalten Sie nach kurzem Blick in eine Textprobe.',
      transferCta: 'Kalkulation in Anfrage übernehmen',
      transferredFeedback: 'Daten ins Anfrageformular übernommen',
    },
    comparison: {
      kicker: 'Einblick in die Praxis',
      title: 'Vorher / Nachher: Wie Lektorat wirkt',
      subtitle:
        'Vergleichen Sie Rohfassungen mit der lektorierten Endfassung. Jede Änderung stärkt Rhythmus und Präzision, während der eigene Ton erhalten bleibt.',
      modes: {
        split: 'Gegenüberstellung',
        redline: 'Änderungsmarkierung',
        polished: 'Finaler Text',
      },
      beforeLabel: 'Rohfassung (vor Lektorat)',
      afterLabel: 'Lektorierte Fassung',
      notesHeading: 'Lektorats-Kommentare zu diesem Auszug',
    },
    about: {
      kicker: 'Über Autor & Lektor',
      title: 'Zwischen eigenem Schreiben, Gestaltung und präzisem Zuhören',
      bioLead:
        'Seit über zehn Jahren verbinde ich literarisches Schreiben, Buchgestaltung und freies Lektorat für Verlage, Selfpublisher und internationale Fachautoren.',
      bioBody:
        'Nach meinem Studium der Germanistik und Komparatistik in Hamburg und Prag arbeitete ich sechs Jahre im Publikumsverlag, bevor ich mich als Autor, Buchgestalter und freier Lektor selbstständig machte. Neben Romanen, Sachbüchern und Ratgebern entwickle ich pädagogische Malbücher für Kinder sowie Graphic Novels für Erwachsene — und begleite fremde Manuskripte respektvoll, transparent und auf Augenhöhe.',
      credentials: [
        { label: 'Ausbildung', value: 'M.A. Literaturwissenschaft & Verlagspraxis' },
        { label: 'Mitgliedschaft', value: 'Verband der Freien Lektorinnen und Lektoren (VFLL)' },
        { label: 'Arbeitssprachen', value: 'Deutsch (Muttersprache) & Englisch (C2)' },
        { label: 'Standort', value: 'Hamburg — Zusammenarbeit weltweit digital' },
      ],
      ndaHeading: 'Vertraulichkeit & Urheberrecht',
      ndaBody:
        'Alle eingesandten Manuskripte bleiben zu 100 % Ihr geistiges Eigentum. Auf Wunsch unterzeichne ich vorab eine schriftliche Verschwiegenheitserklärung (NDA) — ohne KI-Training oder Weitergabe an Dritte.',
      testimonialsKicker: 'Stimmen aus der Zusammenarbeit',
      testimonialsTitle: 'Was Autorinnen, Autoren und Auftraggeber berichten',
    },
    faq: {
      kicker: 'Häufige Fragen',
      title: 'Ablauf, Formate & Vertraulichkeit',
    },
    contact: {
      kicker: 'Projekt anfragen',
      title: 'Sprechen wir über Ihr Manuskript',
      subtitle:
        'Schildern Sie kurz Thema, Umfang und Wunschtermin — Sie erhalten innerhalb von 24 Stunden eine persönliche Rückmeldung inklusive Terminvorschlag.',
      fiverrCardTitle: 'International über Fiverr buchen',
      fiverrCardBody:
        'Für standardisierte Buchungen mit Käuferschutz, direkter Währungsumrechnung und sofortiger Paketauswahl steht mein verifiziertes Fiverr-Profil bereit.',
      fiverrButton: 'Zum Fiverr-Profil',
      directCardNote: 'Direktanfragen beinhalten auf Wunsch eine ordentliche Rechnung mit ausgewiesener USt. sowie individuelle Meilenstein-Zahlung.',
      form: {
        nameLabel: 'Ihr Name',
        namePlaceholder: 'z. B. Dr. Miriam Weber',
        emailLabel: 'E-Mail-Adresse',
        emailPlaceholder: 'name@beispiel.de',
        tierLabel: 'Gewünschtes Paket',
        wordCountLabel: 'Ungefähre Wortzahl',
        wordCountOptionalHint: 'Optional bei Cover oder Lehrgang',
        languageLabel: 'Textsprache',
        messageLabel: 'Kurzbeschreibung Ihres Projekts',
        messagePlaceholder: 'Genre, Thema, gewünschter Zeitraum und ob ein kurzes Probelektorat gewünscht ist…',
        ndaCheckbox: 'Ich wünsche vor der Manuskript-Zusendung eine schriftliche Vertraulichkeitsvereinbarung (NDA).',
        submitButton: 'Unverbindliche Anfrage senden',
        resetButton: 'Weitere Anfrage verfassen',
        errors: {
          nameRequired: 'Bitte geben Sie Ihren Namen ein (mindestens 2 Zeichen).',
          emailInvalid: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.',
          wordCountInvalid: 'Bitte geben Sie eine Wortzahl zwischen 250 und 300.000 an.',
          messageTooShort: 'Bitte beschreiben Sie Ihr Projekt in mindestens 15 Zeichen.',
        },
        successTitle: 'Vielen Dank — Ihre Anfrage ist eingegangen',
        successBody:
          'Ich melde mich innerhalb eines Werktags persönlich mit einer Einschätzung und freien Kapazitäten bei Ihnen.',
        summaryReference: 'Ihre übermittelten Eckdaten',
      },
    },
    footer: {
      tagline: 'Literatur, Buchgestaltung & präzises Lektorat in Deutsch und Englisch.',
      navigationHeading: 'Navigation',
      categoriesHeading: 'Buchkategorien',
      contactHeading: 'Kontakt & Plattformen',
      imprint: 'Impressum',
      privacy: 'Datenschutz',
      copyright: '© 2026 Richard Pastor. Alle Rechte vorbehalten.',
    },
  },
  en: {
    meta: {
      siteName: 'Richard Pastor',
      title: 'Richard Pastor — Author, Book Cover Design & Editorial Studio',
      description:
        'Original literary fiction, non-fiction, educational children’s coloring books, and adult graphic novels alongside precision editing and book cover design in German and English.',
    },
    nav: {
      books: 'Books',
      shop: 'Shop',
      allBooks: 'Browse all books',
      editing: 'Editing',
      about: 'About',
      references: 'Reviews',
      requestEditing: 'Request Editing',
      menuOpen: 'Open navigation menu',
      menuClose: 'Close navigation menu',
      switchThemeToDark: 'Switch to dark appearance',
      switchThemeToLight: 'Switch to light appearance',
      languageLabel: 'Select language',
    },
    categories: {
      belletristik: {
        label: 'Literary Fiction',
        description: 'Novels exploring memory, northern landscapes, and quiet turning points.',
      },
      sachbuch: {
        label: 'Non-Fiction',
        description: 'Measured essays and studies on language, architecture, and clear thought.',
      },
      ratgeber: {
        label: 'Craft Guides',
        description: 'Practical handbooks on manuscript architecture, revision, and publishing.',
      },
      kurzgeschichten: {
        label: 'Short Stories',
        description: 'Distilled narratives set between European rail corridors and changing seasons.',
      },
      malbuecher: {
        label: 'Children’s Coloring Books',
        description: 'Educational coloring and discovery books supporting fine motor skills, nature literacy, and calm focus.',
      },
      comics: {
        label: 'Adult Comics',
        description: 'Atmospheric European graphic novels and illustrated narratives crafted for discerning adult readers.',
      },
    },
    hero: {
      kicker: 'Author, Book Designer & Independent Editor · German & English · Hamburg',
      headline: 'Books that endure. Editing that honors your voice.',
      subheadline:
        'Published fiction, educational children’s coloring books, and adult graphic novels — paired with meticulous editing and bespoke book cover design directly or via Fiverr.',
      primaryCta: 'Request Editing',
      secondaryCta: 'Explore Books',
      featuredBookCaption: 'New Release · Literary Fiction',
      inspectBook: 'Details & sample',
      viewAngles: {
        front: 'Cover',
        spine: 'Spine',
        back: 'Back',
      },
      metrics: [
        { value: '180+', label: 'Manuscripts edited (DE & EN)' },
        { value: '4.98 / 5.0', label: 'Rating across 94 Fiverr & direct clients' },
        { value: '8 Books', label: 'Published titles across print & ebook' },
        { value: '100% NDA', label: 'Strict confidentiality on every draft' },
      ],
    },
    catalog: {
      kicker: 'Published Works',
      title: 'Books & Editions',
      subtitle:
        'Thoughtfully produced editions across literary fiction, non-fiction, craft guides, educational children’s coloring books, and adult graphic novels. Filter by category, preview excerpts, or order directly.',
      allCategories: 'All Categories',
      searchPlaceholder: 'Search by title, keyword, or ISBN…',
      searchLabel: 'Search book catalog',
      sortLabel: 'Sort by',
      sortOptions: {
        newest: 'Newest first',
        popular: 'Most popular',
        title: 'Title A–Z',
      },
      resultCountSingular: '1 book found',
      resultCountPlural: '{count} books found',
      quickSample: 'Read sample',
      viewDetails: 'View details',
      fromPrice: 'from',
      pagesUnit: 'pages',
      emptyTitle: 'No books match your selection',
      emptyBody: 'Reset the active category or search term to view all published editions.',
      resetFilters: 'Reset filters',
      viewAllLink: 'Open full catalog',
    },
    bookDetail: {
      home: 'Home',
      books: 'Books',
      blurbHeading: 'About the Book',
      formatsHeading: 'Select edition',
      openSample: 'Open reading sample',
      buyDirect: 'Order direct (Signed)',
      buyAmazon: 'View on Amazon',
      buyThalia: 'Order via Thalia',
      checkoutNote: 'Secure direct checkout powered by Stripe (Card, Apple Pay, SEPA) — encrypted and no account required.',
      metadataHeading: 'Bibliographic Details',
      metaFields: {
        pages: 'Length',
        language: 'Language',
        isbn: 'ISBN-13',
        year: 'Publication year',
        publisher: 'Imprint / Publisher',
        format: 'Selected edition',
      },
      reviewsHeading: 'Press & Reader Reviews',
      relatedHeading: 'More books in this category',
      backToCatalog: 'Back to book catalog',
      formatLabels: {
        hardcover: 'Hardcover',
        paperback: 'Paperback',
        ebook: 'E-Book (EPUB)',
      },
    },
    sampleModal: {
      eyebrow: 'Reading Sample · Excerpt from Chapter 1',
      close: 'Close reading sample',
      fontSizeSmaller: 'Decrease text size',
      fontSizeLarger: 'Increase text size',
      continueReading: 'Explore full edition details',
      orderNow: 'Go to book page',
    },
    services: {
      kicker: 'Editing, Book Covers & Training Courses',
      title: 'Line-by-line precision, bespoke covers — and practical editing courses',
      subtitle:
        'Three clearly scoped editorial tiers (optionally paired with 1:1 personal editorial coaching), bespoke book cover design, and structured training courses for editors and authors.',
      recommendedLabel: 'Most Popular',
      deliveryLabel: 'Turnaround',
      perThousandWords: 'per 1,000 words',
      selectPackageCta: 'Inquire for tier',
      fiverrCta: 'Book on Fiverr',
      fiverrNote: 'Complimentary 500-word sample edit included for manuscripts over 15,000 words.',
      tiers: {
        basic: {
          index: '01',
          name: 'Proofreading',
          tagline: 'Final pre-press polish for clean, error-free publication.',
          delivery: 'from 2 business days',
          idealFor: 'Completed drafts, articles, web copy, dissertations',
          features: [
            'Spelling, grammar, and punctuation to Duden or Oxford / Chicago standard',
            'Elimination of typos, repeated words, and inconsistent capitalization',
            'Clean editorial typography (quotation marks, dashes, numeral conventions)',
            'Delivered with Track Changes markup plus a clean print-ready file',
          ],
        },
        standard: {
          index: '02',
          name: 'Copy Editing',
          tagline: 'Sharpens flow, cadence, and clarity while preserving authorial tone.',
          delivery: 'from 4 business days',
          idealFor: 'Novels, non-fiction books, guides, serious indie authors',
          features: [
            'Includes everything from Proofreading in full',
            'Refinement of sentence rhythm, pacing, lexical precision, and clarity',
            'Removal of filler phrasing, awkward syntax, and subtle perspective slips',
            'Thoughtful margin notes explaining stylistic alternatives',
            'One complimentary follow-up Q&A round after your review',
          ],
        },
        premium: {
          index: '03',
          name: 'Developmental Editing',
          tagline: 'Publishing-house level guidance from structure to final polish.',
          delivery: 'from 7 business days',
          idealFor: 'Publisher submissions, debut novels, flagship non-fiction',
          features: [
            'Comprehensive structural & line editing across two editorial passes',
            'Detailed 5–8 page editorial assessment covering structure, arc, and pacing',
            'Chapter-level logic, continuity, and reader-alignment audit',
            '30-minute wrap-up consultation to map your revision priorities',
            'Priority scheduling and signed mutual confidentiality agreement (NDA)',
          ],
        },
      },
      coverDesign: {
        index: '04',
        eyebrow: 'Book Art Direction & Packaging',
        name: 'Book Cover Design',
        tagline:
          'Publishing-house cover design for literary fiction, non-fiction, and craft guides — typographically sharp, market-aware, and press-ready for KDP, IngramSpark, and print retail.',
        delivery: 'from 5 business days',
        fixedPriceNote: 'Fixed fee incl. commercial rights',
        selectScopeLabel: 'Choose cover scope',
        requestCta: 'Request Cover Design',
        fiverrCta: 'Book cover on Fiverr',
        bundleHint:
          'Bundle savings: Pair Print & E-Book Cover Design with any editing tier for €290 instead of €340.',
        showcaseCaption: 'Selected cover jackets from our editorial and edition portfolio',
        scopes: {
          ebook: {
            label: 'E-Book Cover',
            summary: 'High-resolution front cover (JPG/PNG) optimized for Kindle, Apple Books & thumbnails',
          },
          printBundle: {
            label: 'Print & E-Book',
            summary: 'E-Book + full print wraparound jacket (front, exact spine width & back as PDF/X-4)',
          },
          fullEdition: {
            label: 'Full Edition Kit',
            summary: 'Print & E-Book, editable source files, 3D hardcover mockups & launch graphics',
          },
        },
        features: [
          'Two distinct initial art-direction concepts tailored to genre, blurb, and target readers',
          'Exact spine-width calculation and press-ready PDF/X-4 print files (CMYK + bleed)',
          'Two dedicated revision rounds for typography, color grading, and layout refinement',
          'Cleared commercial licensing with full print and digital publication rights',
        ],
      },
      personalMentoring: {
        eyebrow: 'Optional Extra for Any Editing Tier',
        name: 'Editing with Personal 1:1 Accompaniment',
        priceLabel: '+€180 flat add-on',
        description:
          'Designed for authors who want more than margin markup — work directly with Richard Pastor in live editorial conversations from kickoff through final revision.',
        highlights: [
          '30-minute kickoff call aligning readership, tone, and structural priorities',
          'Two dedicated 45-minute live video sessions during and after the edit',
          'Direct email Q&A accompaniment throughout your entire revision phase',
        ],
        cta: 'Request editing with personal coaching',
      },
      courses: {
        index: '05',
        eyebrow: 'Editorial Training & Workshops',
        name: 'Book Editing Courses',
        tagline:
          'Hands-on online courses grounded in real publishing-house and freelance practice: master systematic proofreading, line editing, constructive margin commentary, and editorial workflow.',
        durationUnit: 'weeks',
        selectFormatLabel: 'Choose course format',
        fixedPriceNote: 'incl. workbook & real exercises',
        requestCta: 'Inquire for Course',
        certificateNote: 'Completion certificate awarded upon practical capstone review.',
        formats: {
          selfEdit: {
            label: 'Self-Editing Essentials',
            summary: 'For authors: revise your own manuscript systematically across structure, voice, and surface',
            formatDetail: '4 modules · Live Q&A · Revision checklists & templates',
          },
          proCourse: {
            label: 'Professional Editing Course',
            summary: 'Career-focused training in proofreading, line editing, editorial letters & project quoting',
            formatDetail: '8 weeks · Weekly live studio · Real practice manuscripts',
          },
          mentoredCohort: {
            label: 'Intensive + 1:1 Mentoring',
            summary: 'Complete editing curriculum plus 4 private 1:1 feedback sessions on your live projects',
            formatDetail: '12 weeks · Personal mentoring · Practical certificate',
          },
        },
        curriculumHeading: 'What you will master in practice',
        features: [
          'Clear separation of proofreading, line editing, and structural manuscript assessment',
          'Hands-on drills with authentic excerpts across fiction, non-fiction, and illustrated books',
          'Writing constructive margin notes that elevate an author’s voice instead of rewriting it',
          'Publishing standards, per-page fee calculation, and freelance client workflow (incl. Fiverr)',
        ],
      },
    },
    calculator: {
      kicker: 'Transparent Estimator',
      title: 'Word Count & Fee Calculator',
      subtitle:
        'Estimate investment and turnaround for your manuscript immediately. Tiered volume discounts apply automatically above 30,000 words.',
      wordCountLabel: 'Manuscript word count',
      wordsUnit: 'words',
      normPagesLabel: 'Approx. length:',
      tierLabel: 'Editorial level',
      languageLabel: 'Manuscript language',
      languages: {
        de: 'German (Duden Standard)',
        en: 'English (UK / US)',
      },
      expressLabel: 'Express turnaround (approx. 35% faster)',
      expressHint: '+30% priority fee',
      coverAddonLabel: 'Add Book Cover Design (Print & E-Book)',
      coverAddonHint: '+€290 bundle rate (save €50)',
      coverAddonApplied: 'Includes Book Cover Design (Print & E-Book bundle: +€290)',
      mentoringAddonLabel: 'Personal 1:1 Editorial Coaching Extra',
      mentoringAddonHint: '+€180 (kickoff call, 2× live sessions & email support)',
      mentoringAddonApplied: 'Includes Personal 1:1 Editorial Coaching Extra (+€180)',
      estimateHeading: 'Non-binding Project Estimate',
      priceRangeLabel: 'Estimated fee (net)',
      deliveryTimeLabel: 'Estimated turnaround',
      daysUnit: 'business days',
      volumeDiscountApplied: 'Volume discount applied (-{percent}%)',
      disclaimer: 'Indicative range for planning. You will receive a fixed written quote after a brief look at a sample page.',
      transferCta: 'Book Now',
      transferredFeedback: 'Selection applied to booking inquiry',
    },
    comparison: {
      kicker: 'Editorial Craft in Action',
      title: 'Before & After: See the Difference',
      subtitle:
        'Inspect how a raw draft transforms through line editing. Every revision earns its keep — tightening cadence and clarity without imposing a generic voice.',
      modes: {
        split: 'Side-by-Side',
        redline: 'Redline Diff',
        polished: 'Final Copy',
      },
      beforeLabel: 'Raw Draft (Before)',
      afterLabel: 'Edited Copy (After)',
      notesHeading: 'Editorial rationale for this excerpt',
    },
    about: {
      kicker: 'About the Author & Editor',
      title: 'Crafted from both sides of the editorial desk',
      bioLead:
        'For over a decade, I have paired literary authorship with independent manuscript editing for European trade publishers, self-publishers, and international experts.',
      bioBody:
        'After studying German Literature and Comparative Studies in Hamburg and Prague, I spent six years inside a literary publishing house before establishing my independent studio. Writing books myself reminds me daily how personal a draft is — so every editorial note is candid, constructive, and grounded in respect for your voice.',
      credentials: [
        { label: 'Education', value: 'M.A. Comparative Literature & Publishing Practice' },
        { label: 'Association', value: 'German Association of Freelance Editors (VFLL)' },
        { label: 'Working Languages', value: 'German (Native) & English (C2 Fluent)' },
        { label: 'Location', value: 'Hamburg — collaborating globally online' },
      ],
      ndaHeading: 'Confidentiality & Rights',
      ndaBody:
        'Your manuscript remains 100% your intellectual property. I gladly sign a written NDA prior to receiving files — never shared with third parties or external AI training systems.',
      testimonialsKicker: 'Client Voices',
      testimonialsTitle: 'What authors and commissioning editors say',
    },
    faq: {
      kicker: 'Frequently Asked Questions',
      title: 'Process, File Formats & Confidentiality',
    },
    contact: {
      kicker: 'Start a Project',
      title: 'Tell me about your manuscript',
      subtitle:
        'Share your genre, word count, and target timeline — I respond personally within one business day with availability and a tailored quote.',
      fiverrCardTitle: 'Book internationally via Fiverr',
      fiverrCardBody:
        'Prefer platform-managed escrow, multi-currency checkout, and instant package ordering? Book directly through my verified Fiverr profile.',
      fiverrButton: 'Visit Fiverr Profile',
      directCardNote: 'Direct bookings include formal EU/international invoicing and flexible milestone payments for book-length projects.',
      form: {
        nameLabel: 'Your name',
        namePlaceholder: 'e.g. Dr. Miriam Weber',
        emailLabel: 'Email address',
        emailPlaceholder: 'name@example.com',
        tierLabel: 'Selected package',
        wordCountLabel: 'Approximate word count',
        wordCountOptionalHint: 'Optional for cover or course inquiries',
        languageLabel: 'Manuscript language',
        messageLabel: 'Brief project overview',
        messagePlaceholder: 'Genre, topic, desired deadline, and whether you would like a 500-word sample edit…',
        ndaCheckbox: 'Please send a signed Non-Disclosure Agreement (NDA) before I share my manuscript.',
        submitButton: 'Send non-binding inquiry',
        resetButton: 'Send another inquiry',
        errors: {
          nameRequired: 'Please enter your name (at least 2 characters).',
          emailInvalid: 'Please enter a valid email address.',
          wordCountInvalid: 'Please enter a word count between 250 and 300,000.',
          messageTooShort: 'Please describe your project in at least 15 characters.',
        },
        successTitle: 'Thank you — your inquiry has been received',
        successBody:
          'I will reply personally within one business day with an initial assessment and available editorial slots.',
        summaryReference: 'Submitted project details',
      },
    },
    footer: {
      tagline: 'Published literature, book cover design & precision manuscript editing in German and English.',
      navigationHeading: 'Navigation',
      categoriesHeading: 'Book Categories',
      contactHeading: 'Contact & Profiles',
      imprint: 'Imprint',
      privacy: 'Privacy Policy',
      copyright: '© 2026 Richard Pastor. All rights reserved.',
    },
  },
};

const baseDictionaries: Record<Locale, BaseDictionary> = {
  ...coreDictionaries,
  ...europeanDictionaries,
  ...asianDictionaries,
};

function mergeLocaleDictionary(locale: Locale): Dictionary {
  const base = baseDictionaries[locale];
  return {
    ...base,
    services: {
      ...base.services,
      audiobooks: audiobookTranslations[locale],
      platformSkills: platformSkillsTranslations[locale],
    },
    media: mediaTranslations[locale],
    newsletter: newsletterTranslations[locale],
    dashboard: dashboardTranslations[locale],
    stripe: stripeTranslations[locale],
    shop: shopTranslations[locale],
  };
}

export const dictionaries: Record<Locale, Dictionary> = Object.fromEntries(
  SUPPORTED_LOCALES.map((loc) => [loc, mergeLocaleDictionary(loc)])
) as Record<Locale, Dictionary>;
