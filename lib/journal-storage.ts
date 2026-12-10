'use client';

import type { JournalEntryRecord, JournalExportFormat } from './journal';

const LOCAL_JOURNAL_STORAGE_KEY = 'richard-pastor-lektorat-journal-v1';
const MAX_LOCAL_ENTRIES = 30;
const EMPTY_ENTRIES: JournalEntryRecord[] = [];

let cachedEntries: JournalEntryRecord[] = EMPTY_ENTRIES;
let hydrated = false;
const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((fn) => fn());
}

function sanitizeStoredEntries(raw: unknown): JournalEntryRecord[] {
  if (!Array.isArray(raw)) return [];
  const valid: JournalEntryRecord[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Partial<JournalEntryRecord>;
    if (
      typeof obj.id === 'string' &&
      typeof obj.fileName === 'string' &&
      typeof obj.versionLabel === 'string' &&
      typeof obj.editedContent === 'string' &&
      Array.isArray(obj.selectedSkillNumbers)
    ) {
      valid.push({
        id: obj.id,
        ownerId: typeof obj.ownerId === 'string' ? obj.ownerId : 'local-guest',
        source: obj.source === 'cloud' ? 'cloud' : 'local',
        orderCode: typeof obj.orderCode === 'string' ? obj.orderCode : 'LK-LOCAL',
        fileName: obj.fileName,
        versionLabel: obj.versionLabel,
        textTypeLabel:
          typeof obj.textTypeLabel === 'string' ? obj.textTypeLabel : 'Roman / Genre',
        interventionDepthLabel:
          typeof obj.interventionDepthLabel === 'string'
            ? obj.interventionDepthLabel
            : 'Spürbar nachschärfen',
        focusWish: typeof obj.focusWish === 'string' ? obj.focusWish : '',
        originalWordCount: Number(obj.originalWordCount) || 1,
        editedWordCount: Number(obj.editedWordCount) || 1,
        normPages: Number(obj.normPages) || 1,
        chargedCredits: Number(obj.chargedCredits) || 35,
        chargedEur: Number(obj.chargedEur) || 3.5,
        selectedSkillNumbers: obj.selectedSkillNumbers.filter(
          (n): n is JournalEntryRecord['selectedSkillNumbers'][number] =>
            Number.isInteger(n) && n >= 1 && n <= 10
        ),
        serviceSummaryText:
          typeof obj.serviceSummaryText === 'string' ? obj.serviceSummaryText : '',
        originalExcerpt:
          typeof obj.originalExcerpt === 'string' ? obj.originalExcerpt : '',
        editedContent: obj.editedContent,
        fillerWordsRemoved: Number(obj.fillerWordsRemoved) || 0,
        typographyFixes: Number(obj.typographyFixes) || 0,
        preferredFormat:
          obj.preferredFormat &&
          ['doc', 'pdf', 'rtf', 'md', 'html', 'txt'].includes(obj.preferredFormat)
            ? obj.preferredFormat
            : 'doc',
        authorNotes: typeof obj.authorNotes === 'string' ? obj.authorNotes : '',
        status: obj.status === 'archived' ? 'archived' : 'ready',
        createdAtIso:
          typeof obj.createdAtIso === 'string'
            ? obj.createdAtIso
            : new Date().toISOString(),
        updatedAtIso:
          typeof obj.updatedAtIso === 'string'
            ? obj.updatedAtIso
            : new Date().toISOString(),
      });
    }
  }
  return valid.slice(0, MAX_LOCAL_ENTRIES);
}

export function hydrateLocalJournal(): void {
  if (hydrated || typeof window === 'undefined') return;
  hydrated = true;
  try {
    const raw = window.localStorage.getItem(LOCAL_JOURNAL_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as unknown;
    cachedEntries = sanitizeStoredEntries(parsed);
    emitChange();
  } catch {
    // Ignore storage read errors
  }
}

function persistLocalEntries(next: JournalEntryRecord[]): void {
  cachedEntries = next.slice(0, MAX_LOCAL_ENTRIES);
  hydrated = true;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        LOCAL_JOURNAL_STORAGE_KEY,
        JSON.stringify(cachedEntries)
      );
    } catch {
      // Ignore quota errors
    }
  }
  emitChange();
}

export function getLocalJournalSnapshot(): JournalEntryRecord[] {
  return cachedEntries;
}

export function getLocalJournalServerSnapshot(): JournalEntryRecord[] {
  return EMPTY_ENTRIES;
}

export function subscribeLocalJournal(listener: () => void): () => void {
  listeners.add(listener);
  const handleStorage = (e: StorageEvent) => {
    if (e.key === LOCAL_JOURNAL_STORAGE_KEY) {
      hydrated = false;
      cachedEntries = EMPTY_ENTRIES;
      hydrateLocalJournal();
      emitChange();
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
  };
}

export function saveLocalJournalEntry(entry: JournalEntryRecord): void {
  hydrateLocalJournal();
  const filtered = cachedEntries.filter((item) => item.id !== entry.id);
  persistLocalEntries([entry, ...filtered]);
}

export function updateLocalJournalEntry(
  entryId: string,
  patch: Partial<Pick<JournalEntryRecord, 'authorNotes' | 'preferredFormat' | 'status'>>
): void {
  hydrateLocalJournal();
  const next = cachedEntries.map((item) =>
    item.id === entryId
      ? { ...item, ...patch, updatedAtIso: new Date().toISOString() }
      : item
  );
  persistLocalEntries(next);
}

export function removeLocalJournalEntry(entryId: string): void {
  hydrateLocalJournal();
  persistLocalEntries(cachedEntries.filter((item) => item.id !== entryId));
}

export function updateLocalPreferredFormat(
  entryId: string,
  format: JournalExportFormat
): void {
  updateLocalJournalEntry(entryId, { preferredFormat: format });
}
