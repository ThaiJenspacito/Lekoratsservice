/**
 * ZENTRALE KONFIGURATION & KAUFMÄNNISCHE LOGIK (PRICING_CONFIG)
 * Vollautomatisches Buch-Lektorat: Angebots-, Guthaben- & Upload-Kalkulator
 */

export const PRICING_CONFIG = {
  /** Steuerstatus (Kleinunternehmerregelung nach § 19 UStG) */
  taxNotice:
    'Alle Preise sind Endpreise. Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.',
  /** Basiswert: 1,00 € = 10 Credits */
  creditsPerEuro: 10,
  /** Normseiten-Formel: 1 Normseite = 250 Wörter */
  wordsPerNormPage: 250,
  /** Mindestauftragswert pro gestarteter Analyse (Kaltstart-Schutz): 3,50 € (35 Credits) */
  minOrderEur: 3.5,
  minOrderCredits: 35,
  /** Startguthaben im Demo-Wallet: 120 Credits (12,00 €) */
  initialWalletCredits: 120,
  /** Schwellenwert für optionales automatisches Nachladen */
  autoReloadThresholdCredits: 50,
  /** Standard-Nachladepaket, wenn Auto-Reload aktiv ist */
  autoReloadDefaultPackageId: 'kapitel-pruefstand' as const,
  /** Wortanzahl-Grenzen für den Schieberegler */
  minSliderWords: 500,
  maxSliderWords: 120000,
  defaultWordCount: 4250,
} as const;

export type CreditPackageId =
  | 'kapitel-pruefstand'
  | 'roman-werkstatt'
  | 'rohbau-zur-buchreife';

export interface CreditPackageSpec {
  id: CreditPackageId;
  numberLabel: string;
  title: string;
  priceEur: number;
  credits: number;
  serviceValueEur: number;
  bonusCredits: number;
  badge?: string;
  highlighted?: boolean;
  targetAudience: string;
  ctaLabel: string;
}

export const CREDIT_PACKAGES: readonly CreditPackageSpec[] = [
  {
    id: 'kapitel-pruefstand',
    numberLabel: 'Paket 1',
    title: 'Kapitel-Prüfstand',
    priceEur: 29,
    credits: 290,
    serviceValueEur: 29.0,
    bonusCredits: 0,
    targetAudience:
      'Für Autoren, die erst ein bis zwei Kapitel testen und die Qualität am eigenen Text erleben wollen.',
    ctaLabel: '290 Credits aufladen (29 €)',
  },
  {
    id: 'roman-werkstatt',
    numberLabel: 'Paket 2',
    title: 'Roman-Werkstatt',
    priceEur: 79,
    credits: 850,
    serviceValueEur: 85.0,
    bonusCredits: 60,
    badge: 'Beliebteste Wahl · +7 % Bonus',
    highlighted: true,
    targetAudience:
      'Für Autoren, die ihr Manuskript kapitelweise überarbeiten, Perspektiven testen und Schlüsselszenen nachschärfen.',
    ctaLabel: '850 Credits aufladen (79 €)',
  },
  {
    id: 'rohbau-zur-buchreife',
    numberLabel: 'Paket 3',
    title: 'Vom Rohbau zur Buchreife',
    priceEur: 199,
    credits: 2300,
    serviceValueEur: 230.0,
    bonusCredits: 310,
    badge: 'Bester Seitenpreis · +15 % Bonus',
    targetAudience:
      'Für komplette Buchprojekte inklusive mehrstufigem Tiefen-Stilschliff, Dramaturgie-Durchläufen und Endkorrektur.',
    ctaLabel: '2.300 Credits aufladen (199 €)',
  },
] as const;

export interface QuickTestSample {
  id: 'leseprobe' | 'kapitel' | 'roman';
  label: string;
  wordCount: number;
  normPages: number;
  sampleFileName: string;
}

export const QUICK_TEST_SAMPLES: readonly QuickTestSample[] = [
  {
    id: 'leseprobe',
    label: 'Leseprobe testen (2.000 Wörter / 8 Seiten)',
    wordCount: 2000,
    normPages: 8,
    sampleFileName: 'Leseprobe_Kapitel_1.txt',
  },
  {
    id: 'kapitel',
    label: '1 Kapitel testen (4.250 Wörter / 17 Seiten)',
    wordCount: 4250,
    normPages: 17,
    sampleFileName: 'Schluesselkapitel_Entwurf.txt',
  },
  {
    id: 'roman',
    label: 'Ganzer Roman (75.000 Wörter / 300 Seiten)',
    wordCount: 75000,
    normPages: 300,
    sampleFileName: 'Roman_Gesamtmanuskript.docx',
  },
] as const;

export type CustomerSolutionSkillNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export type SolutionCategoryId =
  | 'diagnose'
  | 'dramaturgie'
  | 'textschliff'
  | 'format';

export interface SolutionCategorySpec {
  id: SolutionCategoryId;
  stepNumber: number;
  title: string;
  subtitle: string;
}

export const SOLUTION_CATEGORIES: readonly SolutionCategorySpec[] = [
  {
    id: 'diagnose',
    stepNumber: 1,
    title: 'Kategorie 1: Gewissheit vor der Arbeit (Diagnose-Lösungen)',
    subtitle: 'Ehrliche Einschätzung, bevor du Wochen in die falsche Richtung investierst.',
  },
  {
    id: 'dramaturgie',
    stepNumber: 2,
    title: 'Kategorie 2: Spannung, Sog & lebendige Figuren (Dramaturgie-Lösungen)',
    subtitle: 'Spürbares Risiko, greifbare Figuren und Dialoge mit echtem Zündstoff.',
  },
  {
    id: 'textschliff',
    stepNumber: 3,
    title: 'Kategorie 3: Vom Rohstoff zum druckreifen Buch (Textschliff- & Umschreib-Lösungen)',
    subtitle: 'Souveräne Erzählprosa, mehrstufige Stil-Politur und verlässliche Endkontrolle.',
  },
  {
    id: 'format',
    stepNumber: 4,
    title: 'Kategorie 4: Sinnes-Beweis & Zweitverwertung (Format-Lösungen)',
    subtitle: 'Höre sofort, wo Sätze stolpern, und sichere dir direkt deine Studio-Audiodatei.',
  },
] as const;

export interface CustomerSolutionSkillSpec {
  number: CustomerSolutionSkillNumber;
  id: string;
  categoryId: SolutionCategoryId;
  catcherTitle: string;
  subtitle: string;
  fullTitle: string;
  benefit: string;
  formulaLabel: string;
  badge?: string;
}

export const CUSTOMER_SOLUTION_SKILLS: readonly CustomerSolutionSkillSpec[] = [
  {
    number: 1,
    id: 'skill-1-bauchklatscher-schutz',
    categoryId: 'diagnose',
    catcherTitle: '„Schutz vor dem Bauchklatscher“',
    subtitle: 'Ehrliche Marktreife- & Chancen-Diagnose',
    fullTitle:
      '„Schutz vor dem Bauchklatscher“ – Ehrliche Marktreife- & Chancen-Diagnose',
    benefit:
      'Beantwortet schonungslos, aber konstruktiv vorab: Trägt die Idee überhaupt – oder polierst du gerade eine Sackgasse? Zeigt Abbruchstellen und die wichtigsten Rettungs-Hebel.',
    formulaLabel:
      'Staffel nach Normseiten: bis 50 S. = 9,00 € (90 Cr.) · 51–200 S. = 19,00 € (190 Cr.) · über 200 S. = 29,00 € (290 Cr.)',
  },
  {
    number: 2,
    id: 'skill-2-seite-5-sogkraft',
    categoryId: 'diagnose',
    catcherTitle: '„Überlebt mein Buch Seite 5?“',
    subtitle: 'Der Leseproben-Sogkraft-Test',
    fullTitle: '„Überlebt mein Buch Seite 5?“ – Der Leseproben-Sogkraft-Test',
    benefit:
      'Prüft die ersten bis zu 10 Buchseiten mit den Augen eines ungeduldigen Käufers und markiert jeden Satz, der den Einstieg ausbremst, verwirrt oder Spannung kostet.',
    formulaLabel: '5,00 € (50 Cr.) pauschal',
    badge: 'Kurz-Vorschau für Neukunden gratis testbar',
  },
  {
    number: 3,
    id: 'skill-3-schluss-mit-geplaetscher',
    categoryId: 'dramaturgie',
    catcherTitle: '„Schluss mit Geplätscher“',
    subtitle: 'Fallhöhen- & Wendepunkt-Verstärker',
    fullTitle: '„Schluss mit Geplätscher“ – Fallhöhen- & Wendepunkt-Verstärker',
    benefit:
      'Findet folgenlose Alltagsszenen, in denen für die Hauptfigur zu wenig auf dem Spiel steht, und liefert konkrete Umbau-Vorschläge mit spürbarem Risiko und überraschenden Brüchen.',
    formulaLabel: '0,40 € pro Normseite (4 Credits / Seite)',
  },
  {
    number: 4,
    id: 'skill-4-welche-kamera-zieht',
    categoryId: 'dramaturgie',
    catcherTitle: '„Welche Kamera zieht stärker?“',
    subtitle: 'Der Erzählperspektiven-Umschreiber (A/B-Test)',
    fullTitle:
      '„Welche Kamera zieht stärker?“ – Der Erzählperspektiven-Umschreiber (A/B-Test)',
    benefit:
      'Schreibt dein hochgeladenes Kapitel zum direkten Vorher-Nachher-Vergleich in eine andere Zielperspektive um (z. B. vom engen Ich-Erzähler zum nahen personalen oder allwissenden Erzähler).',
    formulaLabel: '2,50 € je 1.000 Wörter',
  },
  {
    number: 5,
    id: 'skill-5-menschen-statt-sprechblasen',
    categoryId: 'dramaturgie',
    catcherTitle: '„Menschen statt Sprechblasen“',
    subtitle: 'Dialog-Zündstoff & Figuren-Sympathie',
    fullTitle:
      '„Menschen statt Sprechblasen“ – Dialog-Zündstoff & Figuren-Sympathie',
    benefit:
      'Befreit Texte vom „Vor-sich-hin-Erklären“. Verpasst flachen Figuren Reibung, Subtext, Selbstironie und eigene Sprachmuster.',
    formulaLabel: '2,00 € je 1.000 Wörter',
  },
  {
    number: 6,
    id: 'skill-6-blinder-fleck-hauptfigur',
    categoryId: 'dramaturgie',
    catcherTitle: '„Der blinde Fleck deiner Hauptfigur“',
    subtitle: 'Tiefenpsychologischer Glaubwürdigkeits-Check',
    fullTitle:
      '„Der blinde Fleck deiner Hauptfigur“ – Tiefenpsychologischer Glaubwürdigkeits-Check',
    benefit:
      'Deckt auf, wo Motiv, innerer Konflikt und Verhalten auseinanderklaffen, und liefert einen klaren Entwicklungsplan für stimmige Charakterreife.',
    formulaLabel: '7,00 € Grundgebühr + 0,50 € je 1.000 Wörter',
  },
  {
    number: 7,
    id: 'skill-7-raus-aus-dem-jammer-ton',
    categoryId: 'textschliff',
    catcherTitle: '„Raus aus dem Jammer-Ton“',
    subtitle: 'Aus rohen Erlebnissen echte Literatur formen',
    fullTitle:
      '„Raus aus dem Jammer-Ton“ – Aus rohen Erlebnissen echte Literatur formen',
    benefit:
      'Speziell für Biografien, persönliche Geschichten und diktierte Rohentwürfe: Nimmt Selbstmitleid, Abschweifungen und Tagebuch-Stil aus dem Text und formt souveräne, fesselnde Erzählprosa.',
    formulaLabel: '0,80 € pro Normseite (8 Credits / Seite)',
  },
  {
    number: 8,
    id: 'skill-8-mehrstufiger-diamantenschliff',
    categoryId: 'textschliff',
    catcherTitle: '„Der mehrstufige Diamantenschliff“',
    subtitle: 'Stil-Politur ohne Verlust deiner Stimme',
    fullTitle:
      '„Der mehrstufige Diamantenschliff“ – Stil-Politur ohne Verlust deiner Stimme',
    benefit:
      'Fünf aufeinander abgestimmte Veredelungsdurchläufe glätten hölzerne Satzbauten, tilgen Füllwörter und Wortwiederholungen und schärfen Sprachbilder – ohne sterilen Einheitsbrei.',
    formulaLabel: '0,60 € pro Normseite (6 Credits / Seite)',
  },
  {
    number: 9,
    id: 'skill-9-amazon-fertig-endkontrolle',
    categoryId: 'textschliff',
    catcherTitle: '„Amazon-fertig ohne Peinlichkeiten“',
    subtitle: 'Komma-, Grammatik- & Konsistenz-Endkontrolle',
    fullTitle:
      '„Amazon-fertig ohne Peinlichkeiten“ – Komma-, Grammatik- & Konsistenz-Endkontrolle',
    benefit:
      'Systematische Endprüfung auf Zeichensetzung, Rechtschreibung und einheitliche Schreibweisen von Namen und Begriffen im gesamten Manuskript.',
    formulaLabel: '0,60 € je 1.000 Wörter',
  },
  {
    number: 10,
    id: 'skill-10-studio-vorlesetest-hoerbuch',
    categoryId: 'format',
    catcherTitle: '„Hör sofort, wo dein Text stolpert“',
    subtitle: 'Studio-Vorlesetest & Hörbuch-Verwandlung',
    fullTitle:
      '„Hör sofort, wo dein Text stolpert“ – Studio-Vorlesetest & Hörbuch-Verwandlung',
    benefit:
      'Macht holprige Sätze durch eine ausdrucksstarke Sprecherstimme sofort hörbar und liefert die fertige Audiodatei direkt mit (erste 500 Wörter als Gratis-Hörprobe im Browser).',
    formulaLabel: '3,00 € je 1.000 Wörter',
  },
] as const;

export type OneClickRecipeId =
  | 'weiter-schreiben'
  | 'kapitel-packender'
  | 'buch-veroeffentlichung';

export interface OneClickRecipeSpec {
  id: OneClickRecipeId;
  title: string;
  description: string;
  skills: readonly CustomerSolutionSkillNumber[];
}

export const ONE_CLICK_RECIPES: readonly OneClickRecipeSpec[] = [
  {
    id: 'weiter-schreiben',
    title: '„Lohnt sich das Weiterschreiben?“',
    description: 'Aktiviert Skill 1 (Marktreife-Diagnose) + Skill 2 (Seite-5-Sogkraft-Test)',
    skills: [1, 2],
  },
  {
    id: 'kapitel-packender',
    title: '„Mach dieses Kapitel spürbar packender“',
    description:
      'Aktiviert Skill 3 (Fallhöhe) + Skill 5 (Dialog-Zündstoff) + Skill 8 (Diamantenschliff)',
    skills: [3, 5, 8],
  },
  {
    id: 'buch-veroeffentlichung',
    title: '„Mach mein Buch bereit für die Veröffentlichung“',
    description: 'Aktiviert Skill 8 (5-stufiger Diamantenschliff) + Skill 9 (Endkontrolle)',
    skills: [8, 9],
  },
] as const;

export type ManuscriptTextTypeId =
  | 'roman_genre'
  | 'biografie_memoiren'
  | 'sachbuch_ratgeber'
  | 'sonstiges';

export type InterventionDepthId = 'behutsam' | 'spuerbar' | 'schonungslos';

export const MANUSCRIPT_TEXT_TYPES: readonly {
  id: ManuscriptTextTypeId;
  label: string;
}[] = [
  { id: 'roman_genre', label: 'Roman / Genre' },
  { id: 'biografie_memoiren', label: 'Biografie / Memoiren' },
  { id: 'sachbuch_ratgeber', label: 'Sachbuch / Ratgeber' },
  { id: 'sonstiges', label: 'Sonstiges' },
] as const;

export const INTERVENTION_DEPTHS: readonly {
  id: InterventionDepthId;
  label: string;
}[] = [
  {
    id: 'behutsam',
    label: 'Behutsam glätten & Fehler bereinigen (nah am Original bleiben)',
  },
  {
    id: 'spuerbar',
    label: 'Spürbar nachschärfen (Rhythmus, Dialoge & Ausdruck aktiv verbessern)',
  },
  {
    id: 'schonungslos',
    label:
      'Schonungslos umbauen (maximale Sogkraft, auch wenn Absätze neu geformt werden)',
  },
] as const;

export const PROCESS_STAGES: readonly {
  step: number;
  label: string;
  detail: string;
}[] = [
  {
    step: 1,
    label: 'Stufe 1/5: Manuskript-Struktur & Wortwiederholungen werden kartiert …',
    detail: 'Szenenübergänge, Tempo-Kurve und Wortdichte im Gesamttext vermessen.',
  },
  {
    step: 2,
    label: 'Stufe 2/5: Szenen-Fallhöhe & Wendepunkte werden geprüft …',
    detail: 'Spannungsabfall, Konfliktdichte und Fallhöhe pro Abschnitt analysieren.',
  },
  {
    step: 3,
    label: 'Stufe 3/5: Figuren-Subtext & Erzählstimme werden abgeglichen …',
    detail: 'Figurenmotive, Dialog-Eigenheiten und Perspektivtreue abgleichen.',
  },
  {
    step: 4,
    label: 'Stufe 4/5: Mehrstufiger Stil- & Rhythmus-Schliff läuft …',
    detail: 'Füllwörter tilgen, Satzmelodie glätten und Sprachbilder schärfen.',
  },
  {
    step: 5,
    label: 'Stufe 5/5: Regelbasierte Konsistenzkontrolle & Versandfertigung per E-Mail.',
    detail: 'Schreibweisen von Namen/Orten prüfen & Dossier für den E-Mail-Versand bündeln.',
  },
] as const;

export type PackageWorldId = 'world-a' | 'world-b' | 'world-c';

export interface FixedPriceOfferSpec {
  id: string;
  worldId: PackageWorldId;
  title: string;
  priceEur: number;
  creditsEquivalent: number;
  scopeLabel: string;
  description: string;
  turnaroundLabel: string;
  ctaLabel: string;
}

export interface PackageWorldSpec {
  id: PackageWorldId;
  tabLabel: string;
  worldBadge: string;
  headline: string;
  subheadline: string;
  pronounStyle: 'Du' | 'Sie';
  offers: readonly FixedPriceOfferSpec[];
}

export const PACKAGE_WORLDS: readonly PackageWorldSpec[] = [
  {
    id: 'world-a',
    tabLabel: 'Einstieg & Schnelltest',
    worldBadge: '24h–48h Express · Direktes „Du“',
    headline: 'Welt A: „Der 24h-Rettungsring“',
    subheadline:
      'Du steckst mitten im Entwurf und brauchst innerhalb von 24 bis 48 Stunden glasklare Rückmeldung, ob dein Einstieg packt.',
    pronounStyle: 'Du',
    offers: [
      {
        id: 'world-a-sogkraft-test',
        worldId: 'world-a',
        title: 'Sogkraft-Test',
        priceEur: 15,
        creditsEquivalent: 150,
        scopeLabel: 'Bis 2.500 Wörter (ca. 10 S.)',
        description:
          'Ehrlicher Leseproben-Check mit Satz-Markierungen & 3 Sofort-Hebeln.',
        turnaroundLabel: 'Lieferung in 24h',
        ctaLabel: 'Sogkraft-Test direkt buchen (15 €)',
      },
      {
        id: 'world-a-kapitel-politur-audio',
        worldId: 'world-a',
        title: 'Kapitel-Politur + Audio',
        priceEur: 25,
        creditsEquivalent: 250,
        scopeLabel: 'Bis 3.500 Wörter (ca. 14 S.)',
        description:
          'Komma-, Grammatik- & Rhythmus-Schliff + 1 Buchseite als Studio-Hörprobe.',
        turnaroundLabel: 'Lieferung in 48h',
        ctaLabel: 'Kapitel-Politur + Audio buchen (25 €)',
      },
      {
        id: 'world-a-3-kapitel-startpaket',
        worldId: 'world-a',
        title: '3-Kapitel-Startpaket',
        priceEur: 45,
        creditsEquivalent: 450,
        scopeLabel: 'Bis 7.500 Wörter (ca. 30 S.)',
        description:
          'Kombination aus Einstiegs-Diagnose, Sprachpolitur, Korrektorat & 2 Seiten Audio-Hörprobe.',
        turnaroundLabel: 'Lieferung in 48h',
        ctaLabel: '3-Kapitel-Startpaket buchen (45 €)',
      },
    ],
  },
  {
    id: 'world-b',
    tabLabel: 'Roman-Handwerk',
    worldBadge: 'Editorial Craft · Fachkundiges „Du“',
    headline: 'Welt B: „Die Handwerks-Werkstatt“',
    subheadline:
      'Für Genre-Autoren, die Fallhöhe, Perspektive und Dialog-Subtext ihrer Schlüsselszenen mit handwerklicher Präzision schärfen wollen.',
    pronounStyle: 'Du',
    offers: [
      {
        id: 'world-b-szenen-zuendstoff',
        worldId: 'world-b',
        title: 'Szenen-Zündstoff & Kamera-Wechsel',
        priceEur: 59,
        creditsEquivalent: 590,
        scopeLabel: 'Bis 5.000 Wörter',
        description:
          'Nachschärfung von Fallhöhe, Wendepunkten & Dialog-Subtext inkl. Perspektiven-A/B-Vergleichsszene.',
        turnaroundLabel: 'Lieferung in 2 Tagen',
        ctaLabel: 'Szenen-Zündstoff buchen (59 €)',
      },
      {
        id: 'world-b-roman-roentgendiagnose',
        worldId: 'world-b',
        title: 'Roman-Röntgendiagnose + Referenzkapitel',
        priceEur: 95,
        creditsEquivalent: 950,
        scopeLabel: 'Diagnose bis 60.000 W. + Kap. 1 bis 3.000 W.',
        description:
          'Struktur-, Logik- & Figuren-Diagnose bis 60.000 Wörter + kompletter 5-Stufen-Stilschliff für Kapitel 1 (bis 3.000 W.).',
        turnaroundLabel: 'Lieferung in 3 Tagen',
        ctaLabel: 'Röntgendiagnose + Kapitel 1 buchen (95 €)',
      },
      {
        id: 'world-b-akt-umbau-tiefenschliff',
        worldId: 'world-b',
        title: 'Akt-Umbau Tiefenschliff',
        priceEur: 169,
        creditsEquivalent: 1690,
        scopeLabel: 'Bis 15.000 Wörter (ca. 60 S.)',
        description:
          'Mehrstufige Dramaturgie-, Dialog- & Stil-Überarbeitung für 3–5 Schlüsselkapitel.',
        turnaroundLabel: 'Lieferung in 4 Tagen',
        ctaLabel: 'Akt-Umbau Tiefenschliff buchen (169 €)',
      },
    ],
  },
  {
    id: 'world-c',
    tabLabel: 'Exklusives Buch-Atelier',
    worldBadge: 'Schwarzes Gold-Atelier · Souveränes „Sie“',
    headline: 'Welt C: „Das Boutique-Atelier“',
    subheadline:
      'Diskrete Gesamtveredelung für anspruchsvolle Biografien, Sachbücher und Romane – unter Wahrung Ihrer unverwechselbaren Autorenstimme.',
    pronounStyle: 'Sie',
    offers: [
      {
        id: 'world-c-diamantenschliff-komplett',
        worldId: 'world-c',
        title: 'Der 5-stufige Diamantenschliff',
        priceEur: 290,
        creditsEquivalent: 2900,
        scopeLabel: 'Komplettmanuskript bis 50.000 Wörter (ca. 200 S.)',
        description:
          '5-stufige Stil-Politur ohne Verlust Ihrer Autorenstimme + systematische Schlusskorrektur.',
        turnaroundLabel: 'Lieferung in 5 Tagen',
        ctaLabel: 'Diamantenschliff beauftragen (290 €)',
      },
      {
        id: 'world-c-rohstoff-zum-referenzbuch',
        worldId: 'world-c',
        title: 'Vom Rohstoff zum Referenzbuch',
        priceEur: 590,
        creditsEquivalent: 5900,
        scopeLabel: 'Komplettmanuskript bis 75.000 Wörter (ca. 300 S.)',
        description:
          'Tiefen-Umbau (Befreiung von Tagebuch-/Rechtfertigungston), Dramaturgie, 5-stufiger Stilschliff, Endkorrektorat + 10.000 Wörter Audio-Vertonung.',
        turnaroundLabel: 'Lieferung in 7 Tagen',
        ctaLabel: 'Referenzbuch-Edition beauftragen (590 €)',
      },
      {
        id: 'world-c-grosswerk-edition',
        worldId: 'world-c',
        title: 'Großwerk-Edition Komplett',
        priceEur: 890,
        creditsEquivalent: 8900,
        scopeLabel: 'Komplettmanuskript bis 115.000 Wörter (ca. 450 S.)',
        description:
          'Vollständige Struktur-, Tonfall- und Stilveredelung inkl. Konsistenzprüfung & 15.000 Wörter Audio-Master.',
        turnaroundLabel: 'Lieferung in 10 Tagen',
        ctaLabel: 'Großwerk-Edition beauftragen (890 €)',
      },
    ],
  },
] as const;

/**
 * Berechnet Normseiten gemäß PRICING_CONFIG:
 * normPages = Math.max(1, Math.ceil(wordCount / 250))
 */
export function calculateNormPagesForWords(wordCount: number): number {
  const safeWords = Number.isFinite(wordCount) ? Math.max(1, Math.round(wordCount)) : 1;
  return Math.max(1, Math.ceil(safeWords / PRICING_CONFIG.wordsPerNormPage));
}

export function clampAutomatedWordCount(wordCount: number): number {
  if (!Number.isFinite(wordCount)) return PRICING_CONFIG.defaultWordCount;
  return Math.min(
    PRICING_CONFIG.maxSliderWords,
    Math.max(1, Math.round(wordCount))
  );
}

/**
 * Formatiert Euro-Beträge nach de-DE mit exakt zwei Nachkommastellen (z. B. "14,80 €")
 */
export function formatDeEuro(amountEur: number): string {
  const safe = Number.isFinite(amountEur) ? amountEur : 0;
  return `${safe.toLocaleString('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} €`;
}

/**
 * Formatiert ganze Credits nach de-DE (z. B. "2.300 Credits")
 */
export function formatDeCredits(credits: number): string {
  const safe = Number.isFinite(credits) ? Math.ceil(credits) : 0;
  return safe.toLocaleString('de-DE');
}

export function creditsToEuro(credits: number): number {
  return Number((Math.ceil(credits) / PRICING_CONFIG.creditsPerEuro).toFixed(2));
}

export interface SkillCostQuote {
  skillNumber: CustomerSolutionSkillNumber;
  rawEur: number;
  credits: number;
  displayEur: number;
}

/**
 * Exakte Live-Preisberechnung für alle 10 Kundenlösungen (Skills).
 * Credits werden auf ganze Zahlen aufgerundet (Math.ceil), Euro-Beträge auf 2 Nachkommastellen.
 */
export function calculateCustomerSkillCost(
  skillNumber: CustomerSolutionSkillNumber,
  wordCount: number
): SkillCostQuote {
  const safeWords = Math.max(1, Math.round(wordCount));
  const normPages = calculateNormPagesForWords(safeWords);
  let rawEur = 0;

  switch (skillNumber) {
    case 1: {
      // Staffel nach Normseiten: bis 50 S. = 9,00 € (90 Cr.) | 51–200 S. = 19,00 € (190 Cr.) | über 200 S. = 29,00 € (290 Cr.)
      if (normPages <= 50) {
        rawEur = 9.0;
      } else if (normPages <= 200) {
        rawEur = 19.0;
      } else {
        rawEur = 29.0;
      }
      break;
    }
    case 2: {
      // 5,00 € (50 Cr.) pauschal
      rawEur = 5.0;
      break;
    }
    case 3: {
      // 0,40 € pro Normseite (normPages * 0.40 € / normPages * 4 Credits)
      rawEur = normPages * 0.4;
      break;
    }
    case 4: {
      // 2,50 € je 1.000 Wörter ((wordCount / 1000) * 2.50 €)
      rawEur = (safeWords / 1000) * 2.5;
      break;
    }
    case 5: {
      // 2,00 € je 1.000 Wörter ((wordCount / 1000) * 2.00 €)
      rawEur = (safeWords / 1000) * 2.0;
      break;
    }
    case 6: {
      // 7,00 € Grundgebühr + 0,50 € je 1.000 Wörter
      rawEur = 7.0 + (safeWords / 1000) * 0.5;
      break;
    }
    case 7: {
      // 0,80 € pro Normseite
      rawEur = normPages * 0.8;
      break;
    }
    case 8: {
      // 0,60 € pro Normseite
      rawEur = normPages * 0.6;
      break;
    }
    case 9: {
      // 0,60 € je 1.000 Wörter
      rawEur = (safeWords / 1000) * 0.6;
      break;
    }
    case 10: {
      // 3,00 € je 1.000 Wörter
      rawEur = (safeWords / 1000) * 3.0;
      break;
    }
  }

  // Round floating point noise at 6 decimal places before Math.ceil on credits
  const rawCredits = Number((rawEur * PRICING_CONFIG.creditsPerEuro).toFixed(6));
  const credits = Math.max(1, Math.ceil(rawCredits));
  const displayEur = Number((credits / PRICING_CONFIG.creditsPerEuro).toFixed(2));

  return {
    skillNumber,
    rawEur: Number(rawEur.toFixed(2)),
    credits,
    displayEur,
  };
}

export interface SelectionCalculationSummary {
  wordCount: number;
  normPages: number;
  selectedSkills: CustomerSolutionSkillNumber[];
  skillQuotes: Record<CustomerSolutionSkillNumber, SkillCostQuote>;
  rawSubtotalCredits: number;
  rawSubtotalEur: number;
  minOrderApplied: boolean;
  finalCredits: number;
  finalEur: number;
  walletCredits: number;
  walletEur: number;
  hasSufficientCredits: boolean;
  missingCredits: number;
  missingEur: number;
  remainingCreditsAfterRun: number;
}

export function calculateSelectionSummary(
  wordCount: number,
  selectedSkills: readonly CustomerSolutionSkillNumber[],
  walletCredits: number
): SelectionCalculationSummary {
  const safeWords = Math.max(1, Math.round(wordCount));
  const normPages = calculateNormPagesForWords(safeWords);

  const uniqueSkills = Array.from(new Set(selectedSkills)).sort((a, b) => a - b);

  const skillQuotes = {} as Record<CustomerSolutionSkillNumber, SkillCostQuote>;
  for (const s of CUSTOMER_SOLUTION_SKILLS) {
    skillQuotes[s.number] = calculateCustomerSkillCost(s.number, safeWords);
  }

  const rawSubtotalCredits = uniqueSkills.reduce(
    (sum, num) => sum + skillQuotes[num].credits,
    0
  );
  const rawSubtotalEur = Number(
    (rawSubtotalCredits / PRICING_CONFIG.creditsPerEuro).toFixed(2)
  );

  const hasSelection = uniqueSkills.length > 0;
  const minOrderApplied =
    hasSelection && rawSubtotalCredits < PRICING_CONFIG.minOrderCredits;
  const finalCredits = !hasSelection
    ? 0
    : minOrderApplied
      ? PRICING_CONFIG.minOrderCredits
      : rawSubtotalCredits;
  const finalEur = Number((finalCredits / PRICING_CONFIG.creditsPerEuro).toFixed(2));

  const safeWalletCredits = Math.max(0, Math.floor(walletCredits));
  const walletEur = creditsToEuro(safeWalletCredits);
  const hasSufficientCredits = safeWalletCredits >= finalCredits;
  const missingCredits = hasSufficientCredits
    ? 0
    : Math.max(0, finalCredits - safeWalletCredits);
  const missingEur = creditsToEuro(missingCredits);
  const remainingCreditsAfterRun = hasSufficientCredits
    ? safeWalletCredits - finalCredits
    : 0;

  return {
    wordCount: safeWords,
    normPages,
    selectedSkills: uniqueSkills,
    skillQuotes,
    rawSubtotalCredits,
    rawSubtotalEur,
    minOrderApplied,
    finalCredits,
    finalEur,
    walletCredits: safeWalletCredits,
    walletEur,
    hasSufficientCredits,
    missingCredits,
    missingEur,
    remainingCreditsAfterRun,
  };
}

/**
 * Empfiehlt das passende Auflade-Paket für fehlende Credits
 */
export function recommendCreditPackageForDeficit(
  missingCredits: number
): CreditPackageSpec {
  for (const pkg of CREDIT_PACKAGES) {
    if (pkg.credits >= missingCredits) {
      return pkg;
    }
  }
  return CREDIT_PACKAGES[CREDIT_PACKAGES.length - 1];
}

export function getCreditPackageById(
  packageId: string
): CreditPackageSpec | undefined {
  return CREDIT_PACKAGES.find((p) => p.id === packageId);
}

export function getFixedPriceOfferById(
  offerId: string
): { world: PackageWorldSpec; offer: FixedPriceOfferSpec } | undefined {
  for (const world of PACKAGE_WORLDS) {
    const offer = world.offers.find((o) => o.id === offerId);
    if (offer) {
      return { world, offer };
    }
  }
  return undefined;
}

/**
 * Zählt Wörter aus einem Klartext-String (.txt) im Browser.
 */
export function countWordsInPlainText(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

/**
 * Deterministische Wortanzahl-Schätzung für .docx-Dateien anhand der Dateigröße,
 * falls kein binärer XML-Entpacker verwendet wird.
 */
export function estimateDocxWordsFromByteSize(
  byteSize: number,
  fileName = ''
): number {
  const lower = fileName.toLowerCase();
  if (lower.includes('leseprobe')) return 2000;
  if (lower.includes('kapitel')) return 4250;
  if (lower.includes('roman')) return 75000;
  if (!Number.isFinite(byteSize) || byteSize <= 0) return 4250;
  // Ein .docx hat ca. 8–12 KB Basis-ZIP-Overhead + ca. 350 Wörter pro KB Komprimierung
  const effectiveKb = Math.max(2, (byteSize - 6144) / 1024);
  const estimated = Math.round(effectiveKb * 320);
  return Math.min(
    PRICING_CONFIG.maxSliderWords,
    Math.max(PRICING_CONFIG.minSliderWords, estimated)
  );
}

export interface StartConfigValidationInput {
  textType: string;
  interventionDepth: string;
  focusWish: string;
  email: string;
}

export function validateStartConfiguration(input: StartConfigValidationInput): {
  valid: boolean;
  errors: Partial<Record<'textType' | 'interventionDepth' | 'focusWish' | 'email', string>>;
} {
  const errors: Partial<
    Record<'textType' | 'interventionDepth' | 'focusWish' | 'email', string>
  > = {};

  if (!MANUSCRIPT_TEXT_TYPES.some((t) => t.id === input.textType)) {
    errors.textType = 'Bitte wähle eine Textart aus.';
  }
  if (!INTERVENTION_DEPTHS.some((d) => d.id === input.interventionDepth)) {
    errors.interventionDepth = 'Bitte wähle die gewünschte Eingriffstiefe.';
  }
  if (input.focusWish.trim().length > 300) {
    errors.focusWish = 'Der optionale Fokus-Wunsch darf maximal 300 Zeichen lang sein.';
  }
  const emailTrimmed = input.email.trim();
  if (!emailTrimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailTrimmed)) {
    errors.email =
      'Bitte gib eine gültige E-Mail-Adresse für die Ergebnis-Zustellung ein.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
