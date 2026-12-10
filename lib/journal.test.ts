import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  JOURNAL_EXPORT_FORMATS,
  QUICK_TEST_SAMPLE_TEXTS,
  buildFirestoreJournalPayload,
  computeNextVersionLabel,
  parseServiceSummaryText,
  processManuscriptForJournal,
  stripRtfToPlainText,
} from './journal';
import { buildJournalExport } from './journal-export';

describe('Journal Manuscript Processing & Formatted Exports', () => {
  it('processes an uploaded manuscript for selected services and calculates exact costs & changes', () => {
    const entry = processManuscriptForJournal({
      id: 'jrn-test-1',
      ownerId: 'user-123',
      source: 'local',
      orderCode: 'LK-104200',
      fileName: 'Mein_Kapitel.txt',
      rawText: QUICK_TEST_SAMPLE_TEXTS.leseprobe,
      wordCount: 2000,
      selectedSkills: [2, 8, 9],
      textTypeId: 'roman_genre',
      interventionDepthId: 'spuerbar',
      focusWish: 'Einstieg straffen und Füllwörter tilgen',
      existingEntries: [],
      preferredFormat: 'pdf',
    });

    assert.equal(entry.versionLabel, 'v1.0');
    assert.equal(entry.normPages, 8);
    // Skill 2 (50 Cr.) + Skill 8 (8 * 6 = 48 Cr.) + Skill 9 (2 * 6 = 12 Cr.) = 110 Credits (11,00 €)
    assert.equal(entry.chargedCredits, 110);
    assert.equal(entry.chargedEur, 11.0);
    assert.ok(entry.fillerWordsRemoved > 0, 'Expected filler words to be removed');
    assert.ok(entry.typographyFixes > 0, 'Expected German typography fixes');
    assert.ok(
      entry.editedContent.includes('„') && entry.editedContent.includes('“'),
      'Expected German typographic quotation marks'
    );

    const parsed = parseServiceSummaryText(entry.serviceSummaryText);
    assert.equal(parsed.items.length, 3);
    assert.equal(parsed.items[0].skillNumber, 2);
    assert.equal(parsed.items[1].skillNumber, 8);
    assert.equal(parsed.items[2].skillNumber, 9);
  });

  it('auto-increments versionLabel sequentially for the same uploaded filename', () => {
    const first = processManuscriptForJournal({
      id: 'jrn-1',
      ownerId: 'u1',
      source: 'local',
      orderCode: 'LK-100001',
      fileName: 'Kapitel_1.docx',
      rawText: QUICK_TEST_SAMPLE_TEXTS.kapitel,
      wordCount: 4250,
      selectedSkills: [3, 5],
      textTypeId: 'roman_genre',
      interventionDepthId: 'behutsam',
      focusWish: '',
      existingEntries: [],
    });
    assert.equal(first.versionLabel, 'v1.0');

    const secondLabel = computeNextVersionLabel([first], 'kapitel_1.docx');
    assert.equal(secondLabel, 'v1.1');
  });

  it('produces valid formatted downloads in all 6 export formats (.doc, .pdf, .rtf, .md, .html, .txt)', () => {
    const entry = processManuscriptForJournal({
      id: 'jrn-export-1',
      ownerId: 'u1',
      source: 'cloud',
      orderCode: 'LK-200456',
      fileName: 'Hafenmorgen.txt',
      rawText: QUICK_TEST_SAMPLE_TEXTS.leseprobe,
      wordCount: 2000,
      selectedSkills: [3, 8, 9],
      textTypeId: 'roman_genre',
      interventionDepthId: 'spuerbar',
      focusWish: '',
      existingEntries: [],
    });

    for (const fmt of JOURNAL_EXPORT_FORMATS) {
      const exported = buildJournalExport(entry, fmt.id, { includeReport: true });
      assert.ok(
        exported.downloadFileName.endsWith(`.${fmt.extension}`),
        `Expected .${fmt.extension} filename`
      );

      if (fmt.id === 'pdf') {
        assert.ok(exported.data instanceof Uint8Array);
        const asLatin1 = Buffer.from(exported.data).toString('latin1');
        assert.ok(asLatin1.startsWith('%PDF-1.4\n'), 'PDF must start with %PDF-1.4');
        assert.ok(asLatin1.includes('%%EOF'), 'PDF must end with %%EOF');
        assert.ok(asLatin1.includes('/WinAnsiEncoding'), 'PDF must use WinAnsiEncoding');
      } else {
        assert.equal(typeof exported.data, 'string');
        const text = String(exported.data);
        assert.ok(text.length > 200, `Expected non-empty ${fmt.id} payload`);
        if (fmt.id === 'rtf') {
          assert.ok(text.startsWith('{\\rtf1'));
        }
        if (fmt.id === 'doc') {
          assert.ok(text.includes('urn:schemas-microsoft-com:office:word'));
        }
        if (fmt.id === 'md') {
          assert.ok(text.startsWith('---\n') && text.includes('## Bearbeitetes Manuskript'));
        }
        if (fmt.id === 'html') {
          assert.ok(text.includes('<!DOCTYPE html>') && text.includes('Hafenmorgen.txt'));
        }
      }
    }
  });

  it('strips basic RTF formatting into clean readable plain text', () => {
    const sampleRtf =
      "{\\rtf1\\ansi{\\fonttbl\\f0 Georgia;}\\pard Hallo \\b Welt\\b0 , gr\\'fc\\'dfe aus Hamburg.\\par Zweiter Absatz.}";
    const plain = stripRtfToPlainText(sampleRtf);
    assert.ok(plain.includes('Hallo Welt'));
    assert.ok(plain.includes('grüße'));
    assert.ok(plain.includes('Zweiter Absatz.'));
  });

  it('builds a Firestore payload strictly conforming to firebase-blueprint.json bounds', () => {
    const entry = processManuscriptForJournal({
      id: 'jrn-fs-1',
      ownerId: 'uid_abc123',
      source: 'cloud',
      orderCode: 'LK-778899',
      fileName: 'Roman.docx',
      rawText: QUICK_TEST_SAMPLE_TEXTS.roman,
      wordCount: 75000,
      selectedSkills: [1, 8, 9],
      textTypeId: 'roman_genre',
      interventionDepthId: 'schonungslos',
      focusWish: 'Mehr Spannung im Prolog',
    });

    const payload = buildFirestoreJournalPayload(entry, 'uid_abc123');
    assert.equal(payload.ownerId, 'uid_abc123');
    assert.equal(payload.status, 'ready');
    assert.ok(Array.isArray(payload.selectedSkillNumbers));
    assert.equal((payload.selectedSkillNumbers as number[]).length, 3);
  });
});
