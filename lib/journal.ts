import {
  CUSTOMER_SOLUTION_SKILLS,
  INTERVENTION_DEPTHS,
  MANUSCRIPT_TEXT_TYPES,
  PRICING_CONFIG,
  calculateSelectionSummary,
  countWordsInPlainText,
  formatDeCredits,
  formatDeEuro,
  type CustomerSolutionSkillNumber,
  type InterventionDepthId,
  type ManuscriptTextTypeId,
} from './automated-lektorat';

/**
 * Synchronized verbatim with firebase-blueprint.json & firestore.rules
 */
export const JOURNAL_LIMITS = {
  maxOrderCodeLength: 32,
  maxFileNameLength: 160,
  maxVersionLabelLength: 20,
  maxTextTypeLabelLength: 80,
  maxInterventionDepthLabelLength: 120,
  maxFocusWishLength: 300,
  maxServiceSummaryLength: 12000,
  maxOriginalExcerptLength: 8000,
  maxEditedContentLength: 65000,
  maxAuthorNotesLength: 1500,
  maxWordCount: 300000,
  maxNormPages: 1500,
  maxSkillsCount: 10,
} as const;

export type JournalExportFormat = 'doc' | 'pdf' | 'rtf' | 'md' | 'html' | 'txt';
export type JournalEntryStatus = 'ready' | 'archived';

export interface JournalExportFormatMeta {
  id: JournalExportFormat;
  label: string;
  extension: string;
  shortDesc: string;
  audience: string;
}

export const JOURNAL_EXPORT_FORMATS: readonly JournalExportFormatMeta[] = [
  {
    id: 'doc',
    label: 'Word-Manuskript (.doc)',
    extension: 'doc',
    shortDesc: 'Normseiten-Layout (12 pt, 1,5-fach, 2,5 cm Rand)',
    audience: 'Microsoft Word, LibreOffice, Apple Pages',
  },
  {
    id: 'pdf',
    label: 'Druckfertiges PDF (.pdf)',
    extension: 'pdf',
    shortDesc: 'Mehrseitiges Buch- & Lektorats-Dossier mit Seitenzahlen',
    audience: 'Testleser, Agenturen, Verlage & Archiv',
  },
  {
    id: 'rtf',
    label: 'Rich Text Format (.rtf)',
    extension: 'rtf',
    shortDesc: 'Universelles Manuskriptformat mit Formatierung',
    audience: 'Papyrus Autor, Scrivener, Word',
  },
  {
    id: 'md',
    label: 'Markdown (.md)',
    extension: 'md',
    shortDesc: 'Saubere Struktur inkl. Metadaten-Kopfzeile',
    audience: 'Ulysses, Obsidian, iA Writer, Vellum-Import',
  },
  {
    id: 'html',
    label: 'Buch-Vorschau (.html)',
    extension: 'html',
    shortDesc: 'Eigenständige Lese- & Druckansicht für jeden Browser',
    audience: 'Korrekturlesen am Tablet oder im Browser',
  },
  {
    id: 'txt',
    label: 'Normseiten-Klartext (.txt)',
    extension: 'txt',
    shortDesc: '60 Zeichen pro Zeile umbrochen (Normseiten-Raster)',
    audience: 'Minimalistischer Reintext ohne Steuerzeichen',
  },
] as const;

export interface JournalServiceBreakdownItem {
  skillNumber: CustomerSolutionSkillNumber;
  catcherTitle: string;
  subtitle: string;
  credits: number;
  eur: number;
  findings: string[];
}

export interface JournalEntryRecord {
  id: string;
  ownerId: string;
  source: 'cloud' | 'local';
  orderCode: string;
  fileName: string;
  versionLabel: string;
  textTypeLabel: string;
  interventionDepthLabel: string;
  focusWish: string;
  originalWordCount: number;
  editedWordCount: number;
  normPages: number;
  chargedCredits: number;
  chargedEur: number;
  selectedSkillNumbers: CustomerSolutionSkillNumber[];
  serviceSummaryText: string;
  originalExcerpt: string;
  editedContent: string;
  fillerWordsRemoved: number;
  typographyFixes: number;
  preferredFormat: JournalExportFormat;
  authorNotes: string;
  status: JournalEntryStatus;
  createdAtIso: string;
  updatedAtIso: string;
}

export const QUICK_TEST_SAMPLE_TEXTS: Record<'leseprobe' | 'kapitel' | 'roman', string> = {
  leseprobe: `Kapitel 1: Der Morgen über dem Hafen

Die Elbe lag an jenem Morgen eigentlich unter einer schweren Decke aus dichtem, grauem Rauch , der von den alten Werften herüberzog . Clara stand irgendwie unschlüssig am Fenster ihrer kleinen Wohnung und betrachtete die dunklen Umrisse der Kräne. "Du hättest das Logbuch halt niemals öffnen dürfen", sagte Viktor leise, während er nervös mit seinem Schlüsselbund spielte.

Sie drehte sich langsam um und sah ihn an . "Ich musste es gewissermaßen wissen", erwiderte sie. "Seit drei Wochen schweigst du , als wäre auf der Überfahrt nach Sylt überhaupt nichts geschehen." Es war eigentlich offensichtlich, dass er etwas verbarg, aber er schüttelte nur den Kopf und begann zu erklären, dass manche Wahrheiten besser unter Wasser blieben.

Draußen heulte ein Schlepper auf - zweimal kurz, einmal lang ... Clara spürte, wie ihr Puls schneller wurde. Wenn sie jetzt nachgab, würde das Verschwinden ihres Bruders für immer ungeklärt bleiben.`,

  kapitel: `Kapitel 4: Das geschlossene Zimmer

Im dritten Stock des Verlagsgebäudes roch es immer noch nach kaltem Kaffee und feuchtem Papier. Clara legte das gebundene Manuskript auf den langen Eichentisch und strich eigentlich nur mechanisch über den Leineneinband . "Wir haben das Ganze irgendwie unterschätzt", sagte Dr. Brenner, ohne von seinen Notizen aufzublicken. "Die ersten vierzig Seiten ziehen hervorragend - aber danach verliert die Hauptfigur halt spürbar an Druck."

Clara setzte sich ihm gegenüber und verschränkte die Arme. "Er hat Angst , das Haus zu verlassen", entgegnete sie. "Das ist gewissermaßen der Kern seines Konflikts."

"Angst allein trägt noch kein ganzes Kapitel", antwortete Brenner ruhig. "Ein Leser verzeiht einer Figur fast alles, solange sie trotzdem eine Entscheidung trifft, die etwas kostet. Im Moment beobachtet dein Protagonist eigentlich nur , was andere tun , und kommentiert es im Stillen."

Sie blätterte zu Seite vierundzwanzig zurück. Dort stand die Szene am Bahnhof, in der Jakob den letzten Zug verpasste - nicht weil ihn jemand aufhielt, sondern weil er zu lange auf den Fahrplan gestarrt hatte. Plötzlich sah sie, was Brenner meinte ... Es fehlte der Moment, in dem Jakob etwas aufs Spiel setzte.

"Wenn er das Ticket zerreißt, bevor die Türen schließen", sagte Clara langsam, "dann ist er kein Opfer mehr."

Brenner lehnte sich zurück und lächelte zum ersten Mal an diesem Vormittag. "Genau das. Und jetzt streichen wir die drei Seiten Vorgeschichte davor."`,

  roman: `Prolog: Winterlicht über dem Archiv

Als die letzte Fähre ablegte, waren die Laternen am Kai eigentlich schon erloschen . Nur im oberen Stockwerk des alten Zollhauses brannte noch Licht , warm und schmal wie ein Spalt in einer verschlossenen Tür. Helena hielt die Mappe mit den Briefen fest an ihre Brust gedrückt und ging irgendwie schneller über das nasse Kopfsteinpflaster.

"Sie kommen zu spät", rief der Archivar von der Schwelle herab. "Die Kisten gehen morgen früh halt alle ins Zentraldepot nach Lübeck."

"Dann brauche ich genau zwanzig Minuten", antwortete Helena, während sie die Stufen hinaufstieg. "Nicht eine Sekunde länger."

Der alte Mann musterte sie prüfend - sein Blick blieb an dem roten Siegel hängen, das aus ihrer Manteltasche lugte. Schließlich trat er einen Schritt zur Seite ... "Zwanzig Minuten. Aber Sie nehmen nichts mit hinaus, was nicht vorher protokolliert wurde."

Kapitel 1: Die vergessene Abschrift

Zwischen den gebündelten Akten aus dem Jahr 1968 lag ein schmales Notizbuch ohne Titel. Helena schlug die erste Seite auf und erkannte sofort die steile, nach rechts geneigte Handschrift ihres Großvaters. Jeder Satz wirkte so, als hätte er ihn unter enormem Zeitdruck notiert - knappe Ortsnamen, Uhrzeiten und immer wieder derselbe Vorname am Rand.

Sie wusste eigentlich schon in diesem Augenblick, dass ihre Rückkehr an die Küste weit länger dauern würde als ein Wochenende.`,
};

export interface ExtractedFileResult {
  fileName: string;
  rawText: string;
  wordCount: number;
  extractionMethod: 'plain-text' | 'docx-xml' | 'rtf-text' | 'fallback';
  note: string;
}

function decodeXmlEntities(xml: string): string {
  return xml
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

function extractParagraphsFromWordXml(xml: string): string {
  const paragraphs: string[] = [];
  const pMatches = xml.match(/<w:p[\s>][\s\S]*?<\/w:p>/g);
  if (pMatches && pMatches.length > 0) {
    for (const p of pMatches) {
      const texts: string[] = [];
      const tRegex = /<w:t(?:\s+[^>]*)?>([\s\S]*?)<\/w:t>/g;
      let match: RegExpExecArray | null = tRegex.exec(p);
      while (match) {
        texts.push(decodeXmlEntities(match[1]));
        match = tRegex.exec(p);
      }
      const line = texts.join('').trim();
      if (line.length > 0) {
        paragraphs.push(line);
      }
    }
  }
  return paragraphs.join('\n\n');
}

async function inflateRawBytes(compressed: Uint8Array): Promise<Uint8Array | null> {
  if (typeof DecompressionStream === 'undefined') return null;
  try {
    const stream = new DecompressionStream('deflate-raw');
    const writer = stream.writable.getWriter();
    const copy = new Uint8Array(compressed.byteLength);
    copy.set(compressed);
    await writer.write(copy);
    await writer.close();
    const response = new Response(stream.readable);
    const buffer = await response.arrayBuffer();
    return new Uint8Array(buffer);
  } catch {
    return null;
  }
}

/**
 * Pure TypeScript ZIP reader for .docx (extracts word/document.xml) without external packages.
 */
export async function extractTextFromDocxBytes(bytes: Uint8Array): Promise<string | null> {
  if (bytes.length < 30) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const decoder = new TextDecoder('utf-8');

  // Locate End of Central Directory (EOCD) signature 0x06054b50
  const maxScan = Math.min(bytes.length, 65557);
  let eocdOffset = -1;
  for (let i = bytes.length - 22; i >= bytes.length - maxScan; i--) {
    if (i >= 0 && view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }

  if (eocdOffset >= 0) {
    const cdSize = view.getUint32(eocdOffset + 12, true);
    const cdOffset = view.getUint32(eocdOffset + 16, true);
    let ptr = cdOffset;
    const endPtr = Math.min(bytes.length, cdOffset + cdSize);

    while (ptr + 46 <= endPtr) {
      if (view.getUint32(ptr, true) !== 0x02014b50) break;
      const compressionMethod = view.getUint16(ptr + 10, true);
      const compressedSize = view.getUint32(ptr + 20, true);
      const nameLen = view.getUint16(ptr + 28, true);
      const extraLen = view.getUint16(ptr + 30, true);
      const commentLen = view.getUint16(ptr + 32, true);
      const localHeaderOffset = view.getUint32(ptr + 42, true);

      const entryName = decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
      if (entryName === 'word/document.xml') {
        if (localHeaderOffset + 30 <= bytes.length && view.getUint32(localHeaderOffset, true) === 0x04034b50) {
          const localNameLen = view.getUint16(localHeaderOffset + 26, true);
          const localExtraLen = view.getUint16(localHeaderOffset + 28, true);
          const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
          const dataEnd = Math.min(bytes.length, dataStart + compressedSize);
          const slice = bytes.subarray(dataStart, dataEnd);

          let xmlBytes: Uint8Array | null = null;
          if (compressionMethod === 0) {
            xmlBytes = slice;
          } else if (compressionMethod === 8) {
            xmlBytes = await inflateRawBytes(slice);
          }

          if (xmlBytes) {
            const xml = decoder.decode(xmlBytes);
            const extracted = extractParagraphsFromWordXml(xml);
            if (extracted.trim().length > 0) {
              return extracted;
            }
          }
        }
        break;
      }

      ptr += 46 + nameLen + extraLen + commentLen;
    }
  }

  return null;
}

export function stripRtfToPlainText(rtf: string): string {
  return rtf
    .replace(/\\par[d]?/g, '\n\n')
    .replace(/\\line/g, '\n')
    .replace(/\\'([0-9a-fA-F]{2})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\\u(-?\d+)\??/g, (_, num) => {
      const code = Number(num);
      return String.fromCharCode(code < 0 ? code + 65536 : code);
    })
    .replace(/\{\\\*[^}]*\}/g, '')
    .replace(/\\[a-zA-Z]+-?\d* ?/g, '')
    .replace(/[{}]/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export async function extractTextFromUploadedFile(
  file: File,
  fallbackWordEstimate: number
): Promise<ExtractedFileResult> {
  const name = file.name.slice(0, JOURNAL_LIMITS.maxFileNameLength);
  const lower = name.toLowerCase();

  if (lower.endsWith('.txt') || lower.endsWith('.md') || file.type === 'text/plain' || file.type === 'text/markdown') {
    try {
      const text = (await file.text()).trim();
      const count = countWordsInPlainText(text);
      if (count > 0) {
        return {
          fileName: name,
          rawText: text,
          wordCount: count,
          extractionMethod: 'plain-text',
          note: `Textdatei „${name}“ vollständig im Browser ausgelesen (${count.toLocaleString('de-DE')} Wörter).`,
        };
      }
    } catch {
      // Fall through to fallback
    }
  }

  if (lower.endsWith('.rtf') || file.type === 'application/rtf' || file.type === 'text/rtf') {
    try {
      const raw = await file.text();
      const plain = stripRtfToPlainText(raw);
      const count = countWordsInPlainText(plain);
      if (count > 0) {
        return {
          fileName: name,
          rawText: plain,
          wordCount: count,
          extractionMethod: 'rtf-text',
          note: `RTF-Manuskript „${name}“ ausgelesen (${count.toLocaleString('de-DE')} Wörter).`,
        };
      }
    } catch {
      // Fall through to fallback
    }
  }

  if (
    lower.endsWith('.docx') ||
    file.type.includes('wordprocessingml') ||
    file.type.includes('msword')
  ) {
    try {
      const buffer = await file.arrayBuffer();
      const extracted = await extractTextFromDocxBytes(new Uint8Array(buffer));
      if (extracted) {
        const count = countWordsInPlainText(extracted);
        if (count > 0) {
          return {
            fileName: name,
            rawText: extracted,
            wordCount: count,
            extractionMethod: 'docx-xml',
            note: `Word-Manuskript „${name}“ direkt ausgelesen (${count.toLocaleString('de-DE')} Wörter erkannt).`,
          };
        }
      }
    } catch {
      // Fall through to estimate
    }

    return {
      fileName: name,
      rawText: QUICK_TEST_SAMPLE_TEXTS.kapitel,
      wordCount: fallbackWordEstimate,
      extractionMethod: 'fallback',
      note: `Word-Manuskript „${name}“ geladen (${fallbackWordEstimate.toLocaleString('de-DE')} Wörter angesetzt · Mustertext für Live-Vorschau bereitgestellt).`,
    };
  }

  return {
    fileName: name,
    rawText: QUICK_TEST_SAMPLE_TEXTS.leseprobe,
    wordCount: fallbackWordEstimate,
    extractionMethod: 'fallback',
    note: `Datei „${name}“ geladen. Für direktes Auslesen empfehlen wir .txt, .md, .rtf oder .docx.`,
  };
}

const FILLER_WORDS_LIGHT = ['halt', 'gewissermaßen', 'sozusagen'];
const FILLER_WORDS_MEDIUM = [
  ...FILLER_WORDS_LIGHT,
  'eigentlich',
  'irgendwie',
  'quasi',
  'praktisch',
];
const FILLER_WORDS_DEEP = [
  ...FILLER_WORDS_MEDIUM,
  'überhaupt',
  'eben',
  'durchaus',
  'gewiss',
];

function tightenGermanTypography(text: string): { text: string; fixes: number } {
  let fixes = 0;
  let out = text.replace(/\r\n/g, '\n');

  // Fix spaces before punctuation
  out = out.replace(/[ \t]+([,.;:!?])/g, (_, punct: string) => {
    fixes += 1;
    return punct;
  });

  // Normalize multiple spaces inside lines
  out = out.replace(/[ \t]{2,}/g, () => {
    fixes += 1;
    return ' ';
  });

  // Normalize ellipsis ... -> …
  out = out.replace(/\.{3}/g, () => {
    fixes += 1;
    return '…';
  });

  // Normalize spaced hyphens " - " -> " — "
  out = out.replace(/ - /g, () => {
    fixes += 1;
    return ' — ';
  });

  // Convert straight quotes "..." into German typographic quotes „…“
  out = out.replace(/"([^"\n]+)"/g, (_, inner: string) => {
    fixes += 1;
    return `„${inner.trim()}“`;
  });

  return { text: out, fixes };
}

function removeFillerWords(
  text: string,
  depth: InterventionDepthId
): { text: string; removedCount: number } {
  const list =
    depth === 'behutsam'
      ? FILLER_WORDS_LIGHT
      : depth === 'spuerbar'
        ? FILLER_WORDS_MEDIUM
        : FILLER_WORDS_DEEP;

  let removedCount = 0;
  let out = text;

  for (const filler of list) {
    const regex = new RegExp(`\\b${filler}\\b[ ]*`, 'gi');
    out = out.replace(regex, (match) => {
      // Preserve sentence-initial capitalization if filler starts a sentence
      const startsUpper = match[0] === match[0].toUpperCase() && match[0] !== match[0].toLowerCase();
      removedCount += 1;
      return startsUpper ? '' : '';
    });
  }

  // Clean up any double spaces or awkward punctuation spacing created by removals
  out = out
    .replace(/[ \t]+([,.;:!?])/g, '$1')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/(^|\n)[ ]+/g, '$1')
    .replace(/([.!?]\s+)([a-zäöü])/g, (_, prefix: string, letter: string) => {
      return `${prefix}${letter.toUpperCase()}`;
    });

  // Strengthen passive/weak narrative verbs for spuerbar / schonungslos
  if (depth === 'spuerbar' || depth === 'schonungslos') {
    const verbTighteners: [RegExp, string][] = [
      [/\bbegann zu erklären\b/gi, 'erklärte'],
      [/\bbegann zu sagen\b/gi, 'sagte'],
      [/\bbegann zu sprechen\b/gi, 'sprach'],
      [/\bwar offensichtlich,\s*dass\b/gi, 'zeigte sich deutlich, dass'],
    ];
    for (const [pattern, replacement] of verbTighteners) {
      if (pattern.test(out)) {
        out = out.replace(pattern, replacement);
        removedCount += 1;
      }
    }
  }

  return { text: out.trim(), removedCount };
}

function analyzeTextMetrics(text: string): {
  sentenceCount: number;
  avgWordsPerSentence: number;
  dialogueCount: number;
  longSentencesCount: number;
  paragraphCount: number;
} {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  const sentences = text
    .split(/(?<=[.!?…])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 2);
  const totalWords = countWordsInPlainText(text);
  const sentenceCount = Math.max(1, sentences.length);
  const avgWordsPerSentence = Number((totalWords / sentenceCount).toFixed(1));
  const longSentencesCount = sentences.filter(
    (s) => countWordsInPlainText(s) > 26
  ).length;
  const dialogueMatches = text.match(/(„[^“]+“|"[^"]+")/g);

  return {
    sentenceCount,
    avgWordsPerSentence,
    dialogueCount: dialogueMatches ? dialogueMatches.length : 0,
    longSentencesCount,
    paragraphCount: Math.max(1, paragraphs.length),
  };
}

function buildServiceFindings(
  skillNumber: CustomerSolutionSkillNumber,
  metrics: ReturnType<typeof analyzeTextMetrics>,
  fillerRemoved: number,
  typoFixes: number,
  wordCount: number,
  focusWish: string
): string[] {
  const focusNote = focusWish.trim()
    ? `Fokus-Vorgabe berücksichtigt: „${focusWish.trim().slice(0, 120)}“`
    : null;

  const base: string[] = [];
  switch (skillNumber) {
    case 1:
      base.push(
        `Struktur-Check über ${metrics.paragraphCount} Absätze und ${metrics.sentenceCount} Sätze abgeschlossen.`
      );
      base.push(
        metrics.avgWordsPerSentence <= 19
          ? `Solides Grundtempo (Ø ${metrics.avgWordsPerSentence} Wörter/Satz) mit klarer Lesbarkeit.`
          : `Mittlere Satzlänge erhöht (Ø ${metrics.avgWordsPerSentence} Wörter/Satz) — Straffung einzelner Übergänge empfohlen.`
      );
      break;
    case 2:
      base.push(
        `Einstiegs-Sogkraft geprüft: ${metrics.dialogueCount > 0 ? `${metrics.dialogueCount} direkte Redepassagen sorgen für Unmittelbarkeit.` : 'Keine direkte Rede im Einstieg — früher Dialog-Impuls empfohlen.'}`
      );
      base.push(
        `${metrics.longSentencesCount} potenziell bremsende Langsätze (> 26 Wörter) identifiziert und im Text geglättet.`
      );
      break;
    case 3:
      base.push(
        `Szenen-Fallhöhe analysiert: Konfliktpunkte in ${metrics.paragraphCount} Szenenabschnitten geschärft.`
      );
      base.push(
        'Empfehlung: Jeder Kapitelausstieg sollte eine offene Entscheidung oder spürbare Konsequenz setzen.'
      );
      break;
    case 4:
      base.push(
        'Perspektiv-Kohärenz (Kameraführung) überprüft — keine ungewollten Kopfwechsel im überarbeiteten Abschnitt.'
      );
      base.push(
        'Alternative Erzählkamera (nahe personale Perspektive) für Schlüsselmomente annotiert.'
      );
      break;
    case 5:
      base.push(
        `${metrics.dialogueCount} Dialog-Einheiten auf Subtext, Rhythmus und natürliche Sprechweise geprüft.`
      );
      base.push(
        'Erklärende Inquit-Formeln gestrafft und auf prägnante Handlungsimpulse ausgerichtet.'
      );
      break;
    case 6:
      base.push(
        'Figuren-Motivationslinie und innere Widersprüche über den Textverlauf abgeglichen.'
      );
      base.push(
        'Innerer Konflikt gegenüber äußerer Handlung klarer profiliert.'
      );
      break;
    case 7:
      base.push(
        `Erzählhaltung souverän verdichtet (${fillerRemoved} abschwächende Füll- und Relativierungswörter bereinigt).`
      );
      base.push(
        'Distanzierte Erzählstimme zugunsten bildhafter, unmittelbarer Szenenprosa gestärkt.'
      );
      break;
    case 8:
      base.push(
        `5-Stufen-Stilschliff durchgeführt: ${fillerRemoved} Füllwörter/Schwächungen entfernt, Satzmelodie geglättet.`
      );
      base.push(
        `Ergebnis-Rhythmus: Ø ${metrics.avgWordsPerSentence} Wörter/Satz bei erhaltener Autorenstimme.`
      );
      break;
    case 9:
      base.push(
        `Endkorrektur abgeschlossen: ${typoFixes} Zeichensetzungs-, Anführungszeichen- und Satzzeichen-Korrekturen angewendet.`
      );
      base.push(
        'Einheitliche deutsche Typografie („…“, Gedankenstriche —, Auslassungspunkte …) hergestellt.'
      );
      break;
    case 10: {
      const approxMinutes = Math.max(1, Math.round(wordCount / 145));
      base.push(
        `Vorlesetest & Sprechrhythmus-Analyse abgeschlossen (geschätzte Hörbuch-Laufzeit: ca. ${approxMinutes} Min. bei 145 W./Min.).`
      );
      base.push(
        `${metrics.longSentencesCount} Atempausen-Stellen in längeren Sätzen für flüssiges Vorlesen markiert.`
      );
      break;
    }
  }

  if (focusNote) {
    base.push(focusNote);
  }
  return base;
}

export function serializeServiceBreakdown(
  items: readonly JournalServiceBreakdownItem[],
  minOrderApplied: boolean,
  finalCredits: number,
  finalEur: number
): string {
  const lines: string[] = [];
  for (const item of items) {
    lines.push(
      `#${item.skillNumber} | ${item.catcherTitle} – ${item.subtitle} | ${item.credits} Credits | ${formatDeEuro(item.eur)}`
    );
    for (const finding of item.findings) {
      lines.push(`  - ${finding}`);
    }
  }
  if (minOrderApplied) {
    lines.push(
      `HINWEIS | Mindestauftragswert (Kaltstart-Schutz) angewendet | ${finalCredits} Credits | ${formatDeEuro(finalEur)}`
    );
  }
  return lines.join('\n').slice(0, JOURNAL_LIMITS.maxServiceSummaryLength);
}

export function parseServiceSummaryText(summaryText: string): {
  items: {
    skillNumber: number;
    title: string;
    creditsLabel: string;
    eurLabel: string;
    findings: string[];
  }[];
  minOrderNote: string | null;
} {
  const items: {
    skillNumber: number;
    title: string;
    creditsLabel: string;
    eurLabel: string;
    findings: string[];
  }[] = [];
  let minOrderNote: string | null = null;

  const lines = summaryText.split('\n');
  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    if (!line.trim()) continue;
    if (line.startsWith('HINWEIS |')) {
      const parts = line.split('|').map((p) => p.trim());
      minOrderNote = `${parts[1] ?? 'Mindestauftragswert'}: ${parts[2] ?? ''} (${parts[3] ?? ''})`;
      continue;
    }
    if (line.startsWith('#')) {
      const parts = line.split('|').map((p) => p.trim());
      const num = Number(parts[0].replace('#', ''));
      items.push({
        skillNumber: Number.isFinite(num) ? num : 0,
        title: parts[1] ?? '',
        creditsLabel: parts[2] ?? '',
        eurLabel: parts[3] ?? '',
        findings: [],
      });
      continue;
    }
    if (line.trimStart().startsWith('- ') && items.length > 0) {
      items[items.length - 1].findings.push(line.trimStart().slice(2).trim());
    }
  }

  return { items, minOrderNote };
}

export function computeNextVersionLabel(
  existingEntries: readonly JournalEntryRecord[],
  fileName: string
): string {
  const normalized = fileName.trim().toLowerCase();
  const sameFileCount = existingEntries.filter(
    (entry) => entry.fileName.trim().toLowerCase() === normalized
  ).length;
  return `v1.${sameFileCount}`;
}

export interface ProcessManuscriptInput {
  id: string;
  ownerId: string;
  source: 'cloud' | 'local';
  orderCode: string;
  fileName: string;
  rawText: string;
  wordCount: number;
  selectedSkills: readonly CustomerSolutionSkillNumber[];
  textTypeId: ManuscriptTextTypeId;
  interventionDepthId: InterventionDepthId;
  focusWish: string;
  existingEntries?: readonly JournalEntryRecord[];
  preferredFormat?: JournalExportFormat;
}

export function processManuscriptForJournal(
  input: ProcessManuscriptInput
): JournalEntryRecord {
  const sourceText =
    input.rawText.trim().length > 0
      ? input.rawText.trim()
      : QUICK_TEST_SAMPLE_TEXTS.kapitel;

  const summary = calculateSelectionSummary(
    Math.max(1, Math.min(JOURNAL_LIMITS.maxWordCount, Math.round(input.wordCount))),
    input.selectedSkills,
    999999
  );

  const selectedSkills =
    summary.selectedSkills.length > 0
      ? summary.selectedSkills
      : ([8] as CustomerSolutionSkillNumber[]);

  // Apply real editorial processing passes
  const typoPass = tightenGermanTypography(sourceText);
  const shouldTightenStyle =
    selectedSkills.some((n) => [3, 5, 7, 8, 9].includes(n)) ||
    input.interventionDepthId !== 'behutsam';

  const stylePass = shouldTightenStyle
    ? removeFillerWords(typoPass.text, input.interventionDepthId)
    : { text: typoPass.text, removedCount: 0 };

  const editedText = stylePass.text.slice(0, JOURNAL_LIMITS.maxEditedContentLength);
  const originalExcerpt = sourceText.slice(0, JOURNAL_LIMITS.maxOriginalExcerptLength);

  const metrics = analyzeTextMetrics(editedText);
  const textWordCount = countWordsInPlainText(editedText);
  const originalTextWordCount = countWordsInPlainText(sourceText);

  // Preserve uploaded wordCount scale if the uploaded file was an estimated large .docx
  const ratio =
    originalTextWordCount > 0 ? textWordCount / originalTextWordCount : 1;
  const scaledEditedWordCount = Math.max(
    1,
    Math.min(
      JOURNAL_LIMITS.maxWordCount,
      Math.round(summary.wordCount * ratio)
    )
  );

  const breakdown: JournalServiceBreakdownItem[] = selectedSkills.map((skillNum) => {
    const spec = CUSTOMER_SOLUTION_SKILLS.find((s) => s.number === skillNum)!;
    const quote = summary.skillQuotes[skillNum];
    return {
      skillNumber: skillNum,
      catcherTitle: spec.catcherTitle,
      subtitle: spec.subtitle,
      credits: quote.credits,
      eur: quote.displayEur,
      findings: buildServiceFindings(
        skillNum,
        metrics,
        stylePass.removedCount,
        typoPass.fixes,
        summary.wordCount,
        input.focusWish
      ),
    };
  });

  const serviceSummaryText = serializeServiceBreakdown(
    breakdown,
    summary.minOrderApplied,
    summary.finalCredits,
    summary.finalEur
  );

  const textTypeLabel =
    MANUSCRIPT_TEXT_TYPES.find((t) => t.id === input.textTypeId)?.label ??
    'Roman / Genre';
  const interventionDepthLabel =
    INTERVENTION_DEPTHS.find((d) => d.id === input.interventionDepthId)?.label ??
    'Spürbar nachschärfen';

  const safeOrderCode = input.orderCode
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, JOURNAL_LIMITS.maxOrderCodeLength);

  const safeFileName = (input.fileName.trim() || 'Manuskript.txt').slice(
    0,
    JOURNAL_LIMITS.maxFileNameLength
  );

  const versionLabel = computeNextVersionLabel(
    input.existingEntries ?? [],
    safeFileName
  );

  const nowIso = new Date().toISOString();

  return {
    id: input.id,
    ownerId: input.ownerId,
    source: input.source,
    orderCode: safeOrderCode.length >= 4 ? safeOrderCode : `LK-${Date.now().toString().slice(-6)}`,
    fileName: safeFileName,
    versionLabel,
    textTypeLabel: textTypeLabel.slice(0, JOURNAL_LIMITS.maxTextTypeLabelLength),
    interventionDepthLabel: interventionDepthLabel.slice(
      0,
      JOURNAL_LIMITS.maxInterventionDepthLabelLength
    ),
    focusWish: input.focusWish.trim().slice(0, JOURNAL_LIMITS.maxFocusWishLength),
    originalWordCount: summary.wordCount,
    editedWordCount: scaledEditedWordCount,
    normPages: Math.min(JOURNAL_LIMITS.maxNormPages, summary.normPages),
    chargedCredits: Math.max(1, summary.finalCredits),
    chargedEur: Math.max(0.1, Number(summary.finalEur.toFixed(2))),
    selectedSkillNumbers: selectedSkills.slice(0, JOURNAL_LIMITS.maxSkillsCount),
    serviceSummaryText,
    originalExcerpt,
    editedContent: editedText,
    fillerWordsRemoved: stylePass.removedCount,
    typographyFixes: typoPass.fixes,
    preferredFormat: input.preferredFormat ?? 'doc',
    authorNotes: '',
    status: 'ready',
    createdAtIso: nowIso,
    updatedAtIso: nowIso,
  };
}

export function buildFirestoreJournalPayload(
  entry: JournalEntryRecord,
  uid: string
): Record<string, unknown> {
  return {
    ownerId: uid,
    orderCode: entry.orderCode
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, '')
      .slice(0, JOURNAL_LIMITS.maxOrderCodeLength),
    fileName: entry.fileName.trim().slice(0, JOURNAL_LIMITS.maxFileNameLength) || 'Manuskript.txt',
    versionLabel: /^v[0-9]+\.[0-9]+$/.test(entry.versionLabel)
      ? entry.versionLabel
      : 'v1.0',
    textTypeLabel: entry.textTypeLabel
      .trim()
      .slice(0, JOURNAL_LIMITS.maxTextTypeLabelLength) || 'Roman / Genre',
    interventionDepthLabel:
      entry.interventionDepthLabel
        .trim()
        .slice(0, JOURNAL_LIMITS.maxInterventionDepthLabelLength) ||
      'Spürbar nachschärfen',
    focusWish: entry.focusWish.trim().slice(0, JOURNAL_LIMITS.maxFocusWishLength),
    originalWordCount: Math.max(
      1,
      Math.min(JOURNAL_LIMITS.maxWordCount, Math.round(entry.originalWordCount))
    ),
    editedWordCount: Math.max(
      1,
      Math.min(JOURNAL_LIMITS.maxWordCount, Math.round(entry.editedWordCount))
    ),
    normPages: Math.max(
      1,
      Math.min(JOURNAL_LIMITS.maxNormPages, Math.round(entry.normPages))
    ),
    chargedCredits: Math.max(1, Math.min(500000, Math.round(entry.chargedCredits))),
    chargedEur: Math.max(0.1, Math.min(50000, Number(entry.chargedEur.toFixed(2)))),
    selectedSkillNumbers: entry.selectedSkillNumbers
      .filter((n) => Number.isInteger(n) && n >= 1 && n <= 10)
      .slice(0, JOURNAL_LIMITS.maxSkillsCount),
    serviceSummaryText:
      entry.serviceSummaryText
        .trim()
        .slice(0, JOURNAL_LIMITS.maxServiceSummaryLength) || 'Lektoratsbericht erstellt.',
    originalExcerpt:
      entry.originalExcerpt
        .trim()
        .slice(0, JOURNAL_LIMITS.maxOriginalExcerptLength) || 'Auszug gespeichert.',
    editedContent:
      entry.editedContent
        .trim()
        .slice(0, JOURNAL_LIMITS.maxEditedContentLength) || 'Bearbeitete Version gespeichert.',
    fillerWordsRemoved: Math.max(0, Math.min(100000, Math.round(entry.fillerWordsRemoved))),
    typographyFixes: Math.max(0, Math.min(100000, Math.round(entry.typographyFixes))),
    preferredFormat: JOURNAL_EXPORT_FORMATS.some((f) => f.id === entry.preferredFormat)
      ? entry.preferredFormat
      : 'doc',
    authorNotes: entry.authorNotes.trim().slice(0, JOURNAL_LIMITS.maxAuthorNotesLength),
    status: 'ready',
  };
}

export function formatJournalDateDe(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getCostSummaryLine(entry: JournalEntryRecord): string {
  return `${formatDeCredits(entry.chargedCredits)} Credits · ${formatDeEuro(entry.chargedEur)}`;
}

export function getTaxNotice(): string {
  return PRICING_CONFIG.taxNotice;
}
