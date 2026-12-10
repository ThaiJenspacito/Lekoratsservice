import { formatDeCredits, formatDeEuro, PRICING_CONFIG } from './automated-lektorat';
import {
  formatJournalDateDe,
  parseServiceSummaryText,
  type JournalEntryRecord,
  type JournalExportFormat,
} from './journal';

export interface JournalExportOptions {
  includeReport: boolean;
}

export interface JournalExportPayload {
  downloadFileName: string;
  mimeType: string;
  data: Uint8Array | string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeBaseName(fileName: string, versionLabel: string): string {
  const withoutExt = fileName.replace(/\.[^.]+$/, '');
  const clean = withoutExt
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64);
  const safeVersion = versionLabel.replace(/[^a-zA-Z0-9._-]/g, '');
  return `${clean || 'Manuskript'}_${safeVersion}_bearbeitet`;
}

function splitParagraphs(text: string): string[] {
  return text
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/**
 * Wraps plain text into 60-character lines (classic German Normseiten standard).
 */
function wrapTextToLines(text: string, maxChars: number): string[] {
  const lines: string[] = [];
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }

    const words = trimmed.split(/\s+/);
    let current = '';
    for (const word of words) {
      if (!current) {
        current = word;
      } else if (current.length + 1 + word.length <= maxChars) {
        current += ` ${word}`;
      } else {
        lines.push(current);
        current = word;
      }
    }
    if (current) {
      lines.push(current);
    }
  }

  return lines;
}

/**
 * Generates a Word-compatible .doc document (Rich HTML with Word XML namespaces & Normseiten CSS).
 */
function buildWordDocExport(
  entry: JournalEntryRecord,
  options: JournalExportOptions
): string {
  const parsed = parseServiceSummaryText(entry.serviceSummaryText);
  const paragraphs = splitParagraphs(entry.editedContent);

  const reportHtml = options.includeReport
    ? `
    <div style="border: 1px solid #cbd5e1; padding: 14pt 16pt; margin-bottom: 24pt; background: #f8fafc;">
      <p style="font-size: 9pt; letter-spacing: 0.08em; text-transform: uppercase; color: #1B3B5A; margin: 0 0 6pt 0;">
        Lektorats-Dossier &amp; Leistungsnachweis
      </p>
      <h1 style="font-family: Georgia, serif; font-size: 18pt; margin: 0 0 8pt 0; color: #0f172a;">
        ${escapeHtml(entry.fileName)} (${escapeHtml(entry.versionLabel)})
      </h1>
      <p style="font-size: 10pt; color: #334155; margin: 0 0 10pt 0;">
        Auftrag: <strong>${escapeHtml(entry.orderCode)}</strong> · Erstellt: ${escapeHtml(formatJournalDateDe(entry.createdAtIso))}<br/>
        Umfang: ${entry.originalWordCount.toLocaleString('de-DE')} → ${entry.editedWordCount.toLocaleString('de-DE')} Wörter (ca. ${entry.normPages} Normseiten)<br/>
        Textart: ${escapeHtml(entry.textTypeLabel)} · Eingriffstiefe: ${escapeHtml(entry.interventionDepthLabel)}<br/>
        Gesamtkosten: <strong>${formatDeCredits(entry.chargedCredits)} Credits (${formatDeEuro(entry.chargedEur)})</strong>
      </p>
      <table style="width: 100%; border-collapse: collapse; font-size: 9.5pt; margin-top: 8pt;">
        <thead>
          <tr style="border-bottom: 1.5pt solid #1B3B5A; text-align: left;">
            <th style="padding: 5pt 4pt;">Angewandter Service</th>
            <th style="padding: 5pt 4pt; text-align: right;">Kosten</th>
          </tr>
        </thead>
        <tbody>
          ${parsed.items
            .map(
              (item) => `
            <tr style="border-bottom: 0.5pt solid #cbd5e1;">
              <td style="padding: 6pt 4pt; vertical-align: top;">
                <strong>#${item.skillNumber} ${escapeHtml(item.title)}</strong>
                ${
                  item.findings.length > 0
                    ? `<ul style="margin: 3pt 0 0 14pt; padding: 0; color: #475569;">${item.findings
                        .map((f) => `<li style="margin: 2pt 0;">${escapeHtml(f)}</li>`)
                        .join('')}</ul>`
                    : ''
                }
              </td>
              <td style="padding: 6pt 4pt; text-align: right; white-space: nowrap; vertical-align: top;">
                ${escapeHtml(item.creditsLabel)}<br/>
                <span style="color: #64748b;">${escapeHtml(item.eurLabel)}</span>
              </td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
      ${
        entry.authorNotes.trim()
          ? `<p style="margin: 10pt 0 0 0; font-size: 9.5pt; color: #334155;"><strong>Eigene Journal-Notiz:</strong> ${escapeHtml(entry.authorNotes.trim())}</p>`
          : ''
      }
      <p style="margin: 8pt 0 0 0; font-size: 8.5pt; color: #64748b;">${escapeHtml(PRICING_CONFIG.taxNotice)}</p>
    </div>
    <br clear="all" style="page-break-before: always;" />`
    : '';

  const bodyHtml = paragraphs
    .map((p, idx) => {
      const isHeading =
        p.length <= 72 &&
        (/^(kapitel|prolog|epilog|teil|abschnitt)\b/i.test(p) || !/[.!?…]$/.test(p));
      if (isHeading) {
        return `<h2 style="font-family: Georgia, serif; font-size: 14pt; margin: ${idx === 0 ? '0' : '22pt'} 0 10pt 0; color: #0f172a;">${escapeHtml(p)}</h2>`;
      }
      return `<p style="font-family: Georgia, 'Times New Roman', serif; font-size: 12pt; line-height: 1.6; text-align: justify; margin: 0 0 10pt 0; text-indent: ${idx === 0 ? '0' : '1.2em'};">${escapeHtml(p).replace(/\n/g, '<br/>')}</p>`;
    })
    .join('\n');

  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40" lang="de">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(entry.fileName)} — ${escapeHtml(entry.versionLabel)}</title>
<style>
  @page { size: A4; margin: 2.5cm; }
  body { font-family: Georgia, "Times New Roman", serif; color: #111827; margin: 0; padding: 0; }
</style>
</head>
<body>
${reportHtml}
${bodyHtml}
</body>
</html>`;
}

/**
 * Generates a standalone print-ready editorial HTML book preview.
 */
function buildHtmlDossierExport(
  entry: JournalEntryRecord,
  options: JournalExportOptions
): string {
  const parsed = parseServiceSummaryText(entry.serviceSummaryText);
  const paragraphs = splitParagraphs(entry.editedContent);

  const reportBlock = options.includeReport
    ? `<section class="dossier-meta">
        <p class="kicker">Bearbeitete Manuskript-Version · Auftrag ${escapeHtml(entry.orderCode)}</p>
        <h1>${escapeHtml(entry.fileName)} <span class="version">${escapeHtml(entry.versionLabel)}</span></h1>
        <dl class="meta-grid">
          <div><dt>Erstellt</dt><dd>${escapeHtml(formatJournalDateDe(entry.createdAtIso))}</dd></div>
          <div><dt>Wortanzahl</dt><dd>${entry.originalWordCount.toLocaleString('de-DE')} → ${entry.editedWordCount.toLocaleString('de-DE')} Wörter (${entry.normPages} Normseiten)</dd></div>
          <div><dt>Textart &amp; Tiefe</dt><dd>${escapeHtml(entry.textTypeLabel)} · ${escapeHtml(entry.interventionDepthLabel)}</dd></div>
          <div><dt>Kosten</dt><dd>${formatDeCredits(entry.chargedCredits)} Credits (${formatDeEuro(entry.chargedEur)})</dd></div>
        </dl>
        <table class="service-table">
          <thead><tr><th>Service &amp; Befunde</th><th class="num">Kosten</th></tr></thead>
          <tbody>
            ${parsed.items
              .map(
                (item) => `<tr>
                  <td>
                    <strong>#${item.skillNumber} ${escapeHtml(item.title)}</strong>
                    <ul>${item.findings.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
                  </td>
                  <td class="num">${escapeHtml(item.creditsLabel)}<br/><span>${escapeHtml(item.eurLabel)}</span></td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </section>`
    : '';

  const manuscriptHtml = paragraphs
    .map((p, idx) => {
      const isHeading =
        p.length <= 72 &&
        (/^(kapitel|prolog|epilog|teil|abschnitt)\b/i.test(p) || !/[.!?…]$/.test(p));
      if (isHeading) {
        return `<h2>${escapeHtml(p)}</h2>`;
      }
      return `<p class="${idx === 0 ? 'lead' : ''}">${escapeHtml(p).replace(/\n/g, '<br/>')}</p>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(entry.fileName)} (${escapeHtml(entry.versionLabel)})</title>
<style>
  :root { color-scheme: light; }
  body { margin: 0; padding: 3rem 1.5rem; background: #f8fafc; color: #0f172a; font-family: Georgia, "Times New Roman", serif; }
  .sheet { max-width: 740px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 3rem 3.25rem; }
  .kicker { font-family: system-ui, sans-serif; font-size: 12px; color: #1B3B5A; font-weight: 600; margin: 0 0 8px; }
  h1 { font-size: 28px; margin: 0 0 18px; line-height: 1.25; }
  .version { font-family: ui-monospace, monospace; font-size: 16px; color: #1B3B5A; }
  .meta-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; padding: 14px 0; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; font-family: system-ui, sans-serif; font-size: 13px; }
  .meta-grid dt { color: #64748b; font-size: 11px; margin-bottom: 2px; }
  .meta-grid dd { margin: 0; font-weight: 600; }
  .service-table { width: 100%; border-collapse: collapse; margin: 18px 0 28px; font-family: system-ui, sans-serif; font-size: 13px; }
  .service-table th, .service-table td { text-align: left; padding: 10px 6px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
  .service-table .num { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
  .service-table ul { margin: 6px 0 0 18px; padding: 0; color: #475569; }
  .manuscript h2 { font-size: 20px; margin: 28px 0 12px; color: #1B3B5A; }
  .manuscript p { font-size: 16px; line-height: 1.75; margin: 0 0 14px; text-align: justify; }
  .footer { margin-top: 32px; padding-top: 14px; border-top: 1px solid #e2e8f0; font-family: system-ui, sans-serif; font-size: 11px; color: #64748b; }
  @media print {
    body { background: #ffffff; padding: 0; }
    .sheet { border: none; border-radius: 0; padding: 0; max-width: none; }
    .dossier-meta { page-break-after: always; }
  }
</style>
</head>
<body>
  <main class="sheet">
    ${reportBlock}
    <article class="manuscript">
      ${manuscriptHtml}
    </article>
    <footer class="footer">${escapeHtml(PRICING_CONFIG.taxNotice)}</footer>
  </main>
</body>
</html>`;
}

/**
 * Generates an authentic RTF file with German Unicode/Windows-1252 escapes.
 */
function encodeRtfText(text: string): string {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const code = text.charCodeAt(i);
    if (ch === '\\' || ch === '{' || ch === '}') {
      out += `\\${ch}`;
    } else if (ch === '\n') {
      out += '\\line ';
    } else if (code >= 32 && code <= 126) {
      out += ch;
    } else if (code <= 255) {
      out += `\\'${code.toString(16).padStart(2, '0')}`;
    } else {
      out += `\\u${code}?`;
    }
  }
  return out;
}

function buildRtfExport(
  entry: JournalEntryRecord,
  options: JournalExportOptions
): string {
  const parsed = parseServiceSummaryText(entry.serviceSummaryText);
  const paragraphs = splitParagraphs(entry.editedContent);

  const blocks: string[] = [
    '{\\rtf1\\ansi\\ansicpg1252\\deff0{\\fonttbl{\\f0\\froman\\fcharset0 Georgia;}{\\f1\\fswiss\\fcharset0 Arial;}}',
    '\\paperw11906\\paperh16838\\margl1417\\margr1417\\margt1417\\margb1417',
  ];

  if (options.includeReport) {
    blocks.push(
      `\\pard\\f1\\fs18\\b ${encodeRtfText(`Lektorats-Journal · Auftrag ${entry.orderCode}`)}\\b0\\par`
    );
    blocks.push(
      `\\pard\\sa160\\f0\\fs32\\b ${encodeRtfText(`${entry.fileName} (${entry.versionLabel})`)}\\b0\\par`
    );
    blocks.push(
      `\\pard\\sa120\\f1\\fs20 ${encodeRtfText(
        `Erstellt: ${formatJournalDateDe(entry.createdAtIso)} | Umfang: ${entry.originalWordCount.toLocaleString('de-DE')} -> ${entry.editedWordCount.toLocaleString('de-DE')} Wörter (${entry.normPages} Normseiten) | Kosten: ${formatDeCredits(entry.chargedCredits)} Credits (${formatDeEuro(entry.chargedEur)})`
      )}\\par`
    );

    for (const item of parsed.items) {
      blocks.push(
        `\\pard\\sa60\\f1\\fs20\\b ${encodeRtfText(`#${item.skillNumber} ${item.title} (${item.creditsLabel} / ${item.eurLabel})`)}\\b0\\par`
      );
      for (const finding of item.findings) {
        blocks.push(
          `\\pard\\li360\\sa40\\f1\\fs18 ${encodeRtfText(`• ${finding}`)}\\par`
        );
      }
    }

    blocks.push('\\page ');
  }

  for (const p of paragraphs) {
    const isHeading =
      p.length <= 72 &&
      (/^(kapitel|prolog|epilog|teil|abschnitt)\b/i.test(p) || !/[.!?…]$/.test(p));
    if (isHeading) {
      blocks.push(
        `\\pard\\sb240\\sa160\\f0\\fs28\\b ${encodeRtfText(p)}\\b0\\par`
      );
    } else {
      blocks.push(
        `\\pard\\qj\\sl360\\slmult1\\sa160\\f0\\fs24 ${encodeRtfText(p)}\\par`
      );
    }
  }

  blocks.push('}');
  return blocks.join('\n');
}

/**
 * Generates clean Markdown with YAML frontmatter.
 */
function buildMarkdownExport(
  entry: JournalEntryRecord,
  options: JournalExportOptions
): string {
  const parsed = parseServiceSummaryText(entry.serviceSummaryText);
  const sections: string[] = [];

  sections.push(
    `---
datei: "${entry.fileName.replace(/"/g, '\\"')}"
version: "${entry.versionLabel}"
auftrag: "${entry.orderCode}"
erstellt: "${entry.createdAtIso}"
woerter_original: ${entry.originalWordCount}
woerter_bearbeitet: ${entry.editedWordCount}
normseiten: ${entry.normPages}
kosten_credits: ${entry.chargedCredits}
kosten_eur: "${formatDeEuro(entry.chargedEur)}"
---`
  );

  if (options.includeReport) {
    const tableRows = parsed.items
      .map(
        (item) =>
          `| #${item.skillNumber} ${item.title.replace(/\|/g, '\\|')} | ${item.creditsLabel} (${item.eurLabel}) |`
      )
      .join('\n');

    const findingsList = parsed.items
      .map(
        (item) =>
          `### #${item.skillNumber} ${item.title}\n${item.findings.map((f) => `- ${f}`).join('\n')}`
      )
      .join('\n\n');

    sections.push(`# Lektorats-Bericht: ${entry.fileName} (${entry.versionLabel})

- **Textart:** ${entry.textTypeLabel}
- **Eingriffstiefe:** ${entry.interventionDepthLabel}
- **Gesamtkosten:** ${formatDeCredits(entry.chargedCredits)} Credits (${formatDeEuro(entry.chargedEur)})
- **Änderungen:** ${entry.fillerWordsRemoved} Füllwörter/Formulierungen gestrafft · ${entry.typographyFixes} Typografie-/Zeichensetzungs-Korrekturen

| Angewandter Service | Kosten |
| --- | ---: |
${tableRows}

${findingsList}

${entry.authorNotes.trim() ? `> **Eigene Notiz:** ${entry.authorNotes.trim()}\n` : ''}
---`);
  }

  sections.push(`## Bearbeitetes Manuskript (${entry.versionLabel})\n\n${entry.editedContent}`);
  return sections.join('\n\n');
}

/**
 * Generates classic 60-char wrapped Normseiten plain text (.txt).
 */
function buildPlainTextExport(
  entry: JournalEntryRecord,
  options: JournalExportOptions
): string {
  const parsed = parseServiceSummaryText(entry.serviceSummaryText);
  const parts: string[] = [];

  if (options.includeReport) {
    parts.push('============================================================');
    parts.push(`LEKTORATS-JOURNAL | ${entry.fileName} (${entry.versionLabel})`);
    parts.push(`Auftrag: ${entry.orderCode} | ${formatJournalDateDe(entry.createdAtIso)}`);
    parts.push(
      `Umfang: ${entry.originalWordCount.toLocaleString('de-DE')} -> ${entry.editedWordCount.toLocaleString('de-DE')} Wörter (${entry.normPages} Normseiten)`
    );
    parts.push(
      `Kosten: ${formatDeCredits(entry.chargedCredits)} Credits (${formatDeEuro(entry.chargedEur)})`
    );
    parts.push('------------------------------------------------------------');
    for (const item of parsed.items) {
      parts.push(`#${item.skillNumber} ${item.title} [${item.creditsLabel} / ${item.eurLabel}]`);
      for (const f of item.findings) {
        parts.push(...wrapTextToLines(`  - ${f}`, 60));
      }
    }
    parts.push('============================================================\n');
  }

  parts.push(...wrapTextToLines(entry.editedContent, 60));
  return parts.join('\n');
}

/**
 * WinAnsiEncoding (Windows-1252) byte mapping for PDF 1.4 Type1 standard fonts
 * so German umlauts, ß, typographic quotes „“, dashes – —, ellipsis …, and € render cleanly.
 */
const WIN_ANSI_EXTRAS: Record<number, number> = {
  0x20ac: 0x80, // €
  0x201a: 0x82, // ‚
  0x201e: 0x84, // „
  0x2026: 0x85, // …
  0x2018: 0x91, // ‘
  0x2019: 0x92, // ’
  0x201c: 0x93, // “
  0x201d: 0x94, // ”
  0x2022: 0x95, // •
  0x2013: 0x96, // –
  0x2014: 0x97, // —
};

function encodePdfWinAnsiLiteral(text: string): string {
  let result = '';
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    let byteVal = 0x20;
    if (code >= 0x20 && code <= 0x7e) {
      byteVal = code;
    } else if (code >= 0xa0 && code <= 0xff) {
      byteVal = code;
    } else if (code in WIN_ANSI_EXTRAS) {
      byteVal = WIN_ANSI_EXTRAS[code];
    } else if (code === 0x2192) {
      // → arrow fallback
      result += '->';
      continue;
    } else {
      byteVal = 0x20;
    }

    if (byteVal === 0x28 || byteVal === 0x29 || byteVal === 0x5c) {
      result += `\\${String.fromCharCode(byteVal)}`;
    } else if (byteVal >= 0x20 && byteVal <= 0x7e) {
      result += String.fromCharCode(byteVal);
    } else {
      result += `\\${byteVal.toString(8).padStart(3, '0')}`;
    }
  }
  return result;
}

interface PdfLineSpec {
  text: string;
  font: 'F1' | 'F2';
  size: number;
  leading: number;
}

/**
 * Pure TypeScript PDF 1.4 generator with A4 pagination, WinAnsi German typography,
 * running headers, and page numbers.
 */
function buildPdfExport(
  entry: JournalEntryRecord,
  options: JournalExportOptions
): Uint8Array {
  const parsed = parseServiceSummaryText(entry.serviceSummaryText);
  const allLines: PdfLineSpec[] = [];

  if (options.includeReport) {
    allLines.push({
      text: `LEKTORATS-DOSSIER · AUFTRAG ${entry.orderCode}`,
      font: 'F2',
      size: 9,
      leading: 14,
    });
    allLines.push({
      text: `${entry.fileName} (${entry.versionLabel})`,
      font: 'F2',
      size: 16,
      leading: 24,
    });
    allLines.push({
      text: `Erstellt: ${formatJournalDateDe(entry.createdAtIso)}  |  Textart: ${entry.textTypeLabel}`,
      font: 'F1',
      size: 10,
      leading: 15,
    });
    allLines.push({
      text: `Umfang: ${entry.originalWordCount.toLocaleString('de-DE')} -> ${entry.editedWordCount.toLocaleString('de-DE')} Wörter (ca. ${entry.normPages} Normseiten)`,
      font: 'F1',
      size: 10,
      leading: 15,
    });
    allLines.push({
      text: `Kosten gesamt: ${formatDeCredits(entry.chargedCredits)} Credits (${formatDeEuro(entry.chargedEur)})`,
      font: 'F2',
      size: 10.5,
      leading: 18,
    });
    allLines.push({ text: '', font: 'F1', size: 10, leading: 10 });
    allLines.push({
      text: 'Angewandte Services & Ergebnisse:',
      font: 'F2',
      size: 11.5,
      leading: 18,
    });

    for (const item of parsed.items) {
      const headerWrapped = wrapTextToLines(
        `#${item.skillNumber} ${item.title} — ${item.creditsLabel} (${item.eurLabel})`,
        76
      );
      for (const h of headerWrapped) {
        allLines.push({ text: h, font: 'F2', size: 10, leading: 14 });
      }
      for (const finding of item.findings) {
        const fWrapped = wrapTextToLines(`• ${finding}`, 78);
        for (const fl of fWrapped) {
          allLines.push({ text: fl, font: 'F1', size: 9.5, leading: 13.5 });
        }
      }
      allLines.push({ text: '', font: 'F1', size: 9, leading: 6 });
    }

    if (entry.authorNotes.trim()) {
      allLines.push({ text: 'Eigene Journal-Notiz:', font: 'F2', size: 10, leading: 14 });
      for (const nLine of wrapTextToLines(entry.authorNotes.trim(), 78)) {
        allLines.push({ text: nLine, font: 'F1', size: 9.5, leading: 14 });
      }
      allLines.push({ text: '', font: 'F1', size: 9, leading: 8 });
    }

    allLines.push({
      text: '________________________________________________________________________',
      font: 'F1',
      size: 10,
      leading: 20,
    });
    allLines.push({
      text: `Bearbeitete Manuskript-Version (${entry.versionLabel})`,
      font: 'F2',
      size: 13,
      leading: 22,
    });
  }

  for (const para of splitParagraphs(entry.editedContent)) {
    const isHeading =
      para.length <= 72 &&
      (/^(kapitel|prolog|epilog|teil|abschnitt)\b/i.test(para) || !/[.!?…]$/.test(para));
    if (isHeading) {
      allLines.push({ text: '', font: 'F1', size: 10, leading: 8 });
      for (const hLine of wrapTextToLines(para, 62)) {
        allLines.push({ text: hLine, font: 'F2', size: 13, leading: 20 });
      }
      allLines.push({ text: '', font: 'F1', size: 10, leading: 4 });
    } else {
      for (const line of wrapTextToLines(para, 76)) {
        allLines.push({ text: line, font: 'F1', size: 11, leading: 16.5 });
      }
      allLines.push({ text: '', font: 'F1', size: 11, leading: 9 });
    }
  }

  // Paginate lines onto A4 pages (595 x 842 pt)
  const pageTopY = 770;
  const pageBottomY = 68;
  const pages: PdfLineSpec[][] = [];
  let currentPage: PdfLineSpec[] = [];
  let cursorY = pageTopY;

  for (const line of allLines) {
    if (cursorY - line.leading < pageBottomY && currentPage.length > 0) {
      pages.push(currentPage);
      currentPage = [];
      cursorY = pageTopY;
    }
    currentPage.push(line);
    cursorY -= line.leading;
  }
  if (currentPage.length > 0 || pages.length === 0) {
    pages.push(currentPage);
  }

  // Build PDF objects:
  // 1: Catalog, 2: Pages, 3: Font F1 (Times-Roman), 4: Font F2 (Helvetica-Bold)
  // For each page i: Page object = 5 + i*2, Content stream = 6 + i*2
  const objects: string[] = [];
  const totalPages = pages.length;
  const pageObjNums: number[] = [];

  for (let i = 0; i < totalPages; i++) {
    pageObjNums.push(5 + i * 2);
  }

  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${totalPages} >>\nendobj\n`
  );
  objects.push(
    '3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >>\nendobj\n'
  );
  objects.push(
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n'
  );

  for (let i = 0; i < totalPages; i++) {
    const pageObjNum = 5 + i * 2;
    const contentObjNum = 6 + i * 2;
    const streamCmds: string[] = [];

    // Subtle running header
    const headerText = `${entry.fileName} (${entry.versionLabel}) · Auftrag ${entry.orderCode}`;
    streamCmds.push(
      `BT /F1 8.5 Tf 56 806 Td (${encodePdfWinAnsiLiteral(headerText)}) Tj ET`
    );

    // Body lines
    let y = pageTopY;
    for (const line of pages[i]) {
      if (line.text.length > 0) {
        streamCmds.push(
          `BT /${line.font} ${line.size} Tf 56 ${y.toFixed(1)} Td (${encodePdfWinAnsiLiteral(line.text)}) Tj ET`
        );
      }
      y -= line.leading;
    }

    // Running footer with page number
    const footerText = `Seite ${i + 1} von ${totalPages}  ·  ${PRICING_CONFIG.taxNotice}`;
    streamCmds.push(
      `BT /F1 8 Tf 56 38 Td (${encodePdfWinAnsiLiteral(footerText)}) Tj ET`
    );

    const streamBody = streamCmds.join('\n');
    objects.push(
      `${pageObjNum} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjNum} 0 R >>\nendobj\n`
    );
    objects.push(
      `${contentObjNum} 0 obj\n<< /Length ${streamBody.length} >>\nstream\n${streamBody}\nendstream\nendobj\n`
    );
  }

  // Assemble PDF with byte-accurate xref table (ASCII-only representation)
  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  const bytes = new Uint8Array(pdf.length);
  for (let i = 0; i < pdf.length; i++) {
    bytes[i] = pdf.charCodeAt(i) & 0xff;
  }
  return bytes;
}

export function buildJournalExport(
  entry: JournalEntryRecord,
  format: JournalExportFormat,
  options: JournalExportOptions = { includeReport: true }
): JournalExportPayload {
  const baseName = sanitizeBaseName(entry.fileName, entry.versionLabel);

  switch (format) {
    case 'doc':
      return {
        downloadFileName: `${baseName}.doc`,
        mimeType: 'application/msword;charset=utf-8',
        data: buildWordDocExport(entry, options),
      };
    case 'pdf':
      return {
        downloadFileName: `${baseName}.pdf`,
        mimeType: 'application/pdf',
        data: buildPdfExport(entry, options),
      };
    case 'rtf':
      return {
        downloadFileName: `${baseName}.rtf`,
        mimeType: 'application/rtf',
        data: buildRtfExport(entry, options),
      };
    case 'md':
      return {
        downloadFileName: `${baseName}.md`,
        mimeType: 'text/markdown;charset=utf-8',
        data: buildMarkdownExport(entry, options),
      };
    case 'html':
      return {
        downloadFileName: `${baseName}.html`,
        mimeType: 'text/html;charset=utf-8',
        data: buildHtmlDossierExport(entry, options),
      };
    case 'txt':
      return {
        downloadFileName: `${baseName}.txt`,
        mimeType: 'text/plain;charset=utf-8',
        data: buildPlainTextExport(entry, options),
      };
  }
}

export function triggerBrowserDownload(payload: JournalExportPayload): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const blobPart: BlobPart =
    payload.data instanceof Uint8Array
      ? new Uint8Array(payload.data)
      : payload.data;
  const blob = new Blob([blobPart], { type: payload.mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = payload.downloadFileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
