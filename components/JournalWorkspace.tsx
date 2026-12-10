'use client';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Archive,
  BookMarked,
  BookOpen,
  Check,
  CheckCircle2,
  Cloud,
  Columns2,
  Download,
  FileText,
  ListChecks,
  LogIn,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import {
  CUSTOMER_SOLUTION_SKILLS,
  PRICING_CONFIG,
  formatDeCredits,
  formatDeEuro,
} from '@/lib/automated-lektorat';
import {
  db,
  handleFirestoreError,
  OperationType,
} from '@/lib/firebase';
import {
  JOURNAL_EXPORT_FORMATS,
  JOURNAL_LIMITS,
  buildFirestoreJournalPayload,
  formatJournalDateDe,
  parseServiceSummaryText,
  type JournalEntryRecord,
  type JournalEntryStatus,
  type JournalExportFormat,
} from '@/lib/journal';
import {
  buildJournalExport,
  triggerBrowserDownload,
} from '@/lib/journal-export';
import {
  getLocalJournalServerSnapshot,
  getLocalJournalSnapshot,
  hydrateLocalJournal,
  removeLocalJournalEntry,
  subscribeLocalJournal,
  updateLocalJournalEntry,
} from '@/lib/journal-storage';
import { useFirebase } from './FirebaseProvider';
import { useApp } from './Providers';

type ReaderTab = 'edited' | 'diff' | 'report';
type FilterMode = 'all' | 'ready' | 'archived';

function timestampToIso(val: unknown): string {
  if (val && typeof val === 'object') {
    const maybeTs = val as Partial<Timestamp>;
    if (typeof maybeTs.toDate === 'function') {
      return maybeTs.toDate().toISOString();
    }
  }
  return new Date().toISOString();
}

export function JournalWorkspace({ embedded = false }: { embedded?: boolean }) {
  const { locale } = useApp();
  const { user, authReady, signingIn, signInWithGoogle, ensureUserProfile } =
    useFirebase();
  const searchParams = useSearchParams();
  const initialEntryParam = searchParams?.get('entry') ?? null;

  const localEntries = useSyncExternalStore(
    subscribeLocalJournal,
    getLocalJournalSnapshot,
    getLocalJournalServerSnapshot
  );

  const [cloudEntries, setCloudEntries] = useState<JournalEntryRecord[]>([]);
  const [cloudLoading, setCloudLoading] = useState<boolean>(false);
  const [syncingLocal, setSyncingLocal] = useState<boolean>(false);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [selectedId, setSelectedId] = useState<string | null>(initialEntryParam);
  const [readerTab, setReaderTab] = useState<ReaderTab>('edited');
  const [selectedFormat, setSelectedFormat] =
    useState<JournalExportFormat>('doc');
  const [includeReport, setIncludeReport] = useState<boolean>(true);
  const [notesDraft, setNotesDraft] = useState<string>('');
  const [savingNotes, setSavingNotes] = useState<boolean>(false);
  const [busyActionId, setBusyActionId] = useState<string | null>(null);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  useEffect(() => {
    hydrateLocalJournal();
  }, []);

  const uid = user?.uid ?? null;
  const isCloudVerified = Boolean(authReady && uid && user?.emailVerified);

  useEffect(() => {
    if (!isCloudVerified || !uid) {
      setCloudEntries([]);
      setCloudLoading(false);
      return;
    }

    let cancelled = false;
    setCloudLoading(true);

    ensureUserProfile(locale).catch((err) => {
      if (!cancelled) {
        setFatalError(err instanceof Error ? err : new Error(String(err)));
      }
    });

    const entriesPath = `users/${uid}/journalEntries`;
    const entriesQuery = query(
      collection(db, 'users', uid, 'journalEntries'),
      where('ownerId', '==', uid),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      entriesQuery,
      (snapshot) => {
        if (cancelled) return;
        const rows: JournalEntryRecord[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const skillNums = Array.isArray(data.selectedSkillNumbers)
            ? data.selectedSkillNumbers.filter(
                (n): n is JournalEntryRecord['selectedSkillNumbers'][number] =>
                  Number.isInteger(n) && n >= 1 && n <= 10
              )
            : ([8] as JournalEntryRecord['selectedSkillNumbers']);

          const pref = String(data.preferredFormat ?? 'doc');
          const safeFormat: JournalExportFormat = JOURNAL_EXPORT_FORMATS.some(
            (f) => f.id === pref
          )
            ? (pref as JournalExportFormat)
            : 'doc';

          return {
            id: docSnap.id,
            ownerId: String(data.ownerId ?? uid),
            source: 'cloud',
            orderCode: String(data.orderCode ?? ''),
            fileName: String(data.fileName ?? 'Manuskript.txt'),
            versionLabel: String(data.versionLabel ?? 'v1.0'),
            textTypeLabel: String(data.textTypeLabel ?? 'Roman / Genre'),
            interventionDepthLabel: String(
              data.interventionDepthLabel ?? 'Spürbar nachschärfen'
            ),
            focusWish: String(data.focusWish ?? ''),
            originalWordCount: Number(data.originalWordCount ?? 1),
            editedWordCount: Number(data.editedWordCount ?? 1),
            normPages: Number(data.normPages ?? 1),
            chargedCredits: Number(data.chargedCredits ?? 35),
            chargedEur: Number(data.chargedEur ?? 3.5),
            selectedSkillNumbers: skillNums,
            serviceSummaryText: String(data.serviceSummaryText ?? ''),
            originalExcerpt: String(data.originalExcerpt ?? ''),
            editedContent: String(data.editedContent ?? ''),
            fillerWordsRemoved: Number(data.fillerWordsRemoved ?? 0),
            typographyFixes: Number(data.typographyFixes ?? 0),
            preferredFormat: safeFormat,
            authorNotes: String(data.authorNotes ?? ''),
            status:
              data.status === 'archived'
                ? ('archived' as JournalEntryStatus)
                : ('ready' as JournalEntryStatus),
            createdAtIso: timestampToIso(data.createdAt),
            updatedAtIso: timestampToIso(data.updatedAt),
          };
        });

        rows.sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
        setCloudEntries(rows);
        setCloudLoading(false);
      },
      (error) => {
        if (!cancelled) {
          setCloudLoading(false);
          try {
            handleFirestoreError(error, OperationType.LIST, entriesPath);
          } catch (wrapped) {
            setFatalError(
              wrapped instanceof Error ? wrapped : new Error(String(wrapped))
            );
          }
        }
      }
    );

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [isCloudVerified, uid, locale, ensureUserProfile]);

  // Merge cloud entries (authoritative) with unsynced local entries
  const allEntries = useMemo(() => {
    const byId = new Map<string, JournalEntryRecord>();
    for (const entry of cloudEntries) {
      byId.set(entry.id, entry);
    }
    for (const local of localEntries) {
      if (!byId.has(local.id)) {
        byId.set(local.id, local);
      }
    }
    return Array.from(byId.values()).sort((a, b) =>
      b.createdAtIso.localeCompare(a.createdAtIso)
    );
  }, [cloudEntries, localEntries]);

  const unsyncedLocalEntries = useMemo(() => {
    if (!isCloudVerified) return [];
    const cloudIds = new Set(cloudEntries.map((e) => e.id));
    return localEntries.filter((e) => !cloudIds.has(e.id));
  }, [isCloudVerified, cloudEntries, localEntries]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allEntries.filter((entry) => {
      if (filterMode === 'ready' && entry.status !== 'ready') return false;
      if (filterMode === 'archived' && entry.status !== 'archived') return false;
      if (!q) return true;
      return (
        entry.fileName.toLowerCase().includes(q) ||
        entry.orderCode.toLowerCase().includes(q) ||
        entry.versionLabel.toLowerCase().includes(q) ||
        entry.serviceSummaryText.toLowerCase().includes(q)
      );
    });
  }, [allEntries, filterMode, searchQuery]);

  const activeEntry = useMemo(() => {
    if (filteredEntries.length === 0) return null;
    if (selectedId) {
      const exact = filteredEntries.find((e) => e.id === selectedId);
      if (exact) return exact;
    }
    return filteredEntries[0];
  }, [filteredEntries, selectedId]);

  useEffect(() => {
    if (activeEntry) {
      setSelectedFormat(activeEntry.preferredFormat);
      setNotesDraft(activeEntry.authorNotes);
    }
  }, [activeEntry]);

  const kpis = useMemo(() => {
    const uniqueFiles = new Set(
      allEntries.map((e) => e.fileName.trim().toLowerCase())
    );
    const totalWords = allEntries.reduce((s, e) => s + e.editedWordCount, 0);
    const totalCredits = allEntries.reduce((s, e) => s + e.chargedCredits, 0);
    const totalEur = allEntries.reduce((s, e) => s + e.chargedEur, 0);
    return {
      versionCount: allEntries.length,
      fileCount: uniqueFiles.size,
      totalWords,
      totalCredits,
      totalEur,
    };
  }, [allEntries]);

  const parsedActiveReport = useMemo(() => {
    if (!activeEntry) return { items: [], minOrderNote: null };
    return parseServiceSummaryText(activeEntry.serviceSummaryText);
  }, [activeEntry]);

  const handleSyncLocalToCloud = useCallback(async () => {
    if (!isCloudVerified || !uid || unsyncedLocalEntries.length === 0) return;
    setSyncingLocal(true);
    try {
      await ensureUserProfile(locale);
      for (const entry of unsyncedLocalEntries) {
        const payload = buildFirestoreJournalPayload(entry, uid);
        await setDoc(doc(db, 'users', uid, 'journalEntries', entry.id), {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setStatusFeedback(
        `${unsyncedLocalEntries.length} lokale Version(en) erfolgreich in dein Cloud-Journal übertragen.`
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${uid}/journalEntries`);
    } finally {
      setSyncingLocal(false);
    }
  }, [isCloudVerified, uid, unsyncedLocalEntries, ensureUserProfile, locale]);

  async function handleSaveNotesAndFormat() {
    if (!activeEntry || activeEntry.status === 'archived') return;
    const cleanNotes = notesDraft
      .trim()
      .slice(0, JOURNAL_LIMITS.maxAuthorNotesLength);

    setSavingNotes(true);
    setStatusFeedback(null);
    try {
      updateLocalJournalEntry(activeEntry.id, {
        authorNotes: cleanNotes,
        preferredFormat: selectedFormat,
      });

      if (activeEntry.source === 'cloud' && isCloudVerified && uid) {
        await updateDoc(doc(db, 'users', uid, 'journalEntries', activeEntry.id), {
          authorNotes: cleanNotes,
          preferredFormat: selectedFormat,
          updatedAt: serverTimestamp(),
        });
      }
      setStatusFeedback('Journal-Notiz und Standardformat wurden gespeichert.');
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.UPDATE,
        `users/${uid}/journalEntries/${activeEntry.id}`
      );
    } finally {
      setSavingNotes(false);
    }
  }

  async function handleArchiveEntry(entry: JournalEntryRecord) {
    if (entry.status === 'archived') return;
    setBusyActionId(entry.id);
    setStatusFeedback(null);
    try {
      updateLocalJournalEntry(entry.id, { status: 'archived' });
      if (entry.source === 'cloud' && isCloudVerified && uid) {
        await updateDoc(doc(db, 'users', uid, 'journalEntries', entry.id), {
          status: 'archived',
          updatedAt: serverTimestamp(),
        });
      }
      setStatusFeedback(`Version ${entry.versionLabel} von „${entry.fileName}“ archiviert.`);
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.UPDATE,
        `users/${uid}/journalEntries/${entry.id}`
      );
    } finally {
      setBusyActionId(null);
    }
  }

  async function handleDeleteEntry(entry: JournalEntryRecord) {
    setBusyActionId(entry.id);
    setStatusFeedback(null);
    try {
      removeLocalJournalEntry(entry.id);
      if (entry.source === 'cloud' && isCloudVerified && uid) {
        await deleteDoc(doc(db, 'users', uid, 'journalEntries', entry.id));
      }
      if (selectedId === entry.id) {
        setSelectedId(null);
      }
      setStatusFeedback(`Version ${entry.versionLabel} wurde aus dem Journal entfernt.`);
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.DELETE,
        `users/${uid}/journalEntries/${entry.id}`
      );
    } finally {
      setBusyActionId(null);
    }
  }

  function handleDownload(entry: JournalEntryRecord, format: JournalExportFormat) {
    const exported = buildJournalExport(entry, format, { includeReport });
    triggerBrowserDownload(exported);
    setStatusFeedback(
      `Download gestartet: ${exported.downloadFileName} (${includeReport ? 'inkl. Lektorats-Bericht & Kosten' : 'nur bereinigtes Manuskript'}).`
    );
  }

  const activeFormatMeta =
    JOURNAL_EXPORT_FORMATS.find((f) => f.id === selectedFormat) ??
    JOURNAL_EXPORT_FORMATS[0];

  return (
    <div
      data-testid="journal-workspace"
      className={embedded ? 'space-y-6' : 'mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 sm:py-14'}
    >
      {/* Header & Top Action Bar */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between dark:border-slate-800">
        <div>
          <p className="text-xs font-semibold text-[#1B3B5A] dark:text-sky-300">
            Persönliches Manuskript-Journal · Bearbeitete Versionen &amp; Format-Exporte
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl [text-wrap:balance] dark:text-slate-50">
            Mein Lektorats-Journal
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Alle bearbeiteten Manuskript-Versionen, Service-Kosten und Berichte
            an einem Ort. Lade jede Version direkt als Word-Manuskript,
            druckfertiges PDF, RTF, Markdown, HTML oder Normseiten-Klartext
            herunter.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isCloudVerified && (
            <button
              type="button"
              disabled={signingIn}
              onClick={() => void signInWithGoogle()}
              data-testid="journal-signin-cloud-btn"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {signingIn ? 'Anmeldung läuft…' : 'Mit Google im Cloud-Journal sichern'}
              </span>
            </button>
          )}

          {unsyncedLocalEntries.length > 0 && (
            <button
              type="button"
              disabled={syncingLocal}
              onClick={() => void handleSyncLocalToCloud()}
              data-testid="journal-sync-local-btn"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#1B3B5A]/40 bg-sky-50 px-4 py-2 text-xs font-semibold text-[#1B3B5A] transition-colors hover:bg-sky-100 disabled:opacity-60 whitespace-nowrap dark:border-sky-400/40 dark:bg-sky-950/50 dark:text-sky-200"
            >
              <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {syncingLocal
                  ? 'Übertrage…'
                  : `${unsyncedLocalEntries.length} lokale Version(en) in Cloud sichern`}
              </span>
            </button>
          )}

          <Link
            href="/#lektorat-kalkulator"
            data-testid="journal-upload-new-link"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1B3B5A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132B42] whitespace-nowrap dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Neue Datei hochladen</span>
          </Link>
        </div>
      </div>

      {/* KPI Strip (Tabular Numerals, flat 1px borders) */}
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
          <dt className="text-xs text-slate-500 dark:text-slate-400">
            Bearbeitete Versionen
          </dt>
          <dd
            data-testid="journal-kpi-versions"
            className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-950 dark:text-slate-50"
          >
            {kpis.versionCount}
          </dd>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
          <dt className="text-xs text-slate-500 dark:text-slate-400">
            Manuskript-Dateien
          </dt>
          <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-950 dark:text-slate-50">
            {kpis.fileCount}
          </dd>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
          <dt className="text-xs text-slate-500 dark:text-slate-400">
            Veredelte Wörter gesamt
          </dt>
          <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-950 dark:text-slate-50">
            {kpis.totalWords.toLocaleString('de-DE')}
          </dd>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
          <dt className="text-xs text-slate-500 dark:text-slate-400">
            Eingesetzte Credits / Kosten
          </dt>
          <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-950 dark:text-slate-50">
            {formatDeCredits(kpis.totalCredits)}{' '}
            <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
              ({formatDeEuro(kpis.totalEur)})
            </span>
          </dd>
        </div>
      </dl>

      {statusFeedback && (
        <div
          role="status"
          data-testid="journal-status-feedback"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-950 dark:border-emerald-700/60 dark:bg-emerald-950/40 dark:text-emerald-200"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <span>{statusFeedback}</span>
          </span>
          <button
            type="button"
            onClick={() => setStatusFeedback(null)}
            className="text-xs font-semibold underline underline-offset-2"
          >
            Schließen
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {cloudLoading && allEntries.length === 0 ? (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
          {[1, 2, 3].map((row) => (
            <div
              key={row}
              className="h-14 w-full animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800"
            />
          ))}
        </div>
      ) : allEntries.length === 0 ? (
        /* Empty State */
        <section
          data-testid="journal-empty-state"
          className="rounded-2xl border border-slate-200 bg-white p-8 text-center sm:p-12 dark:border-slate-800 dark:bg-slate-900/70"
        >
          <BookMarked
            className="mx-auto h-9 w-9 text-[#1B3B5A] dark:text-sky-300"
            aria-hidden="true"
          />
          <h2 className="mt-4 font-serif text-2xl font-semibold text-slate-950 dark:text-slate-50">
            Dein Lektorats-Journal ist noch leer
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Lade im Lektorat-Kalkulator dein Manuskript (.txt, .docx, .rtf oder
            .md) hoch, setze Häkchen bei den gewünschten Services und sieh
            sofort die exakten Kosten. Jede abgeschlossene Bearbeitung erscheint
            automatisch als eigene Version hier in deinem Journal.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/#lektorat-kalkulator"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1B3B5A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132B42] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Erste Datei hochladen &amp; Services wählen</span>
            </Link>
          </div>
        </section>
      ) : (
        /* Populated 2-Column Editorial Workspace */
        <div className="grid items-start gap-6 lg:grid-cols-12">
          {/* Left Column (4 Cols): Search, Status Filter & Version List */}
          <aside
            aria-label="Gespeicherte Manuskript-Versionen"
            className="space-y-4 lg:col-span-4"
          >
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Datei, Auftrag oder Service suchen…"
                  aria-label="Im Journal suchen"
                  className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-900 focus:border-[#1B3B5A] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div
                role="tablist"
                aria-label="Status-Filter"
                className="mt-3 grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-950"
              >
                {(
                  [
                    { id: 'all', label: 'Alle' },
                    { id: 'ready', label: 'Aktiv' },
                    { id: 'archived', label: 'Archiv' },
                  ] as const
                ).map((tab) => {
                  const selected = filterMode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setFilterMode(tab.id)}
                      className={`min-h-[34px] rounded-md px-2 py-1 text-xs font-semibold transition-colors ${
                        selected
                          ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-800 dark:text-white'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
                {filteredEntries.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    Keine passenden Versionen gefunden.
                  </p>
                ) : (
                  filteredEntries.map((entry) => {
                    const isSelected = activeEntry?.id === entry.id;
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        data-testid={`journal-list-item-${entry.id}`}
                        onClick={() => setSelectedId(entry.id)}
                        className={`block w-full py-3.5 text-left transition-colors ${
                          isSelected
                            ? 'bg-slate-50 px-3 -mx-3 rounded-lg dark:bg-slate-800/70'
                            : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="truncate font-serif text-sm font-semibold text-slate-950 dark:text-slate-50">
                            {entry.fileName}
                          </span>
                          <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[#1B3B5A] dark:text-sky-300">
                            {entry.versionLabel}
                          </span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="font-mono tabular-nums">
                            {formatJournalDateDe(entry.createdAtIso)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {entry.selectedSkillNumbers.length} Services
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {formatDeEuro(entry.chargedEur)}
                          </span>
                        </div>
                        <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                          {entry.status === 'archived' ? 'Archiviert' : 'Downloadbereit'} ·{' '}
                          {entry.source === 'cloud' ? 'Cloud-Journal' : 'Lokal gespeichert'}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </aside>

          {/* Right Column (8 Cols): Active Version Inspector & Formatted Download Studio */}
          {activeEntry && (
            <section
              aria-label="Details und Download der ausgewählten Version"
              data-testid="journal-detail-panel"
              className="space-y-6 lg:col-span-8"
            >
              {/* Version Metadata & Download Controls */}
              <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
                <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start sm:justify-between dark:border-slate-800">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono font-semibold text-[#1B3B5A] dark:text-sky-300">
                        {activeEntry.versionLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">Auftrag {activeEntry.orderCode}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatJournalDateDe(activeEntry.createdAtIso)}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {activeEntry.status === 'archived' ? 'Archiviert' : 'Fertig zum Download'}
                      </span>
                    </div>
                    <h2 className="mt-1 font-serif text-2xl font-semibold text-slate-950 dark:text-slate-50">
                      {activeEntry.fileName}
                    </h2>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                      {activeEntry.textTypeLabel} · {activeEntry.interventionDepthLabel} ·{' '}
                      <span className="font-mono tabular-nums">
                        {activeEntry.originalWordCount.toLocaleString('de-DE')} →{' '}
                        {activeEntry.editedWordCount.toLocaleString('de-DE')} Wörter
                      </span>{' '}
                      ({activeEntry.normPages} Normseiten) ·{' '}
                      <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {formatDeCredits(activeEntry.chargedCredits)} Credits (
                        {formatDeEuro(activeEntry.chargedEur)})
                      </span>
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {activeEntry.status === 'ready' && (
                      <button
                        type="button"
                        disabled={busyActionId === activeEntry.id}
                        onClick={() => void handleArchiveEntry(activeEntry)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Archivieren</span>
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busyActionId === activeEntry.id}
                      onClick={() => void handleDeleteEntry(activeEntry)}
                      aria-label="Version aus Journal löschen"
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900/60 dark:bg-slate-900 dark:text-rose-300 dark:hover:bg-rose-950/50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Löschen</span>
                    </button>
                  </div>
                </div>

                {/* Formatierter Download-Bereich */}
                <div className="mt-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-950 dark:text-slate-100">
                      Bearbeitete Version formatiert herunterladen
                    </h3>
                    <label
                      htmlFor="journal-include-report"
                      className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-700 dark:text-slate-300"
                    >
                      <input
                        id="journal-include-report"
                        data-testid="journal-include-report-checkbox"
                        type="checkbox"
                        checked={includeReport}
                        onChange={(e) => setIncludeReport(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-[#1B3B5A] focus:ring-[#1B3B5A]"
                      />
                      <span>Inkl. Lektorats-Bericht &amp; Kostenübersicht</span>
                    </label>
                  </div>

                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {JOURNAL_EXPORT_FORMATS.map((fmt) => {
                      const selected = selectedFormat === fmt.id;
                      return (
                        <button
                          key={fmt.id}
                          type="button"
                          data-testid={`journal-format-option-${fmt.id}`}
                          onClick={() => setSelectedFormat(fmt.id)}
                          className={`flex flex-col justify-between rounded-lg border p-3 text-left transition-colors ${
                            selected
                              ? 'border-[#1B3B5A] bg-slate-50 dark:border-sky-400 dark:bg-slate-800/80'
                              : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-950 dark:text-slate-100">
                              {fmt.label}
                            </span>
                            {selected && (
                              <Check
                                className="h-3.5 w-3.5 shrink-0 text-[#1B3B5A] dark:text-sky-300"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                          <p className="mt-1 text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                            {fmt.shortDesc}
                          </p>
                          <p className="mt-1.5 text-[10px] text-slate-500 dark:text-slate-500">
                            {fmt.audience}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                    <span className="text-xs text-slate-600 dark:text-slate-400">
                      Ausgewähltes Format:{' '}
                      <strong className="font-semibold text-slate-900 dark:text-slate-100">
                        {activeFormatMeta.label}
                      </strong>
                    </span>
                    <button
                      type="button"
                      data-testid="journal-download-primary-btn"
                      onClick={() => handleDownload(activeEntry, selectedFormat)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1B3B5A] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#132B42] whitespace-nowrap dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
                    >
                      <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        {activeEntry.versionLabel} als .{activeFormatMeta.extension} herunterladen
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 3 Content Views: Bearbeitete Version | Vorher/Nachher | Services & Kosten */}
              <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
                <div
                  role="tablist"
                  aria-label="Ansichten der bearbeiteten Version"
                  className="flex flex-wrap gap-2 border-b border-slate-200 pb-4 dark:border-slate-800"
                >
                  {(
                    [
                      { id: 'edited', label: 'Bearbeitete Version', icon: BookOpen },
                      { id: 'diff', label: 'Vorher / Nachher', icon: Columns2 },
                      {
                        id: 'report',
                        label: `Services & Kosten (${activeEntry.selectedSkillNumbers.length})`,
                        icon: ListChecks,
                      },
                    ] as const
                  ).map(({ id, label, icon: Icon }) => {
                    const selected = readerTab === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        data-testid={`journal-reader-tab-${id}`}
                        onClick={() => setReaderTab(id)}
                        className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                          selected
                            ? 'border-[#1B3B5A] bg-[#1B3B5A] text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-950'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Tab 1: Bearbeitete Version */}
                {readerTab === 'edited' && (
                  <div className="mt-5 space-y-4" data-testid="journal-edited-reader">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        Lesevorschau der bereinigten Fassung ({activeEntry.versionLabel})
                      </span>
                      <span className="font-mono tabular-nums">
                        {activeEntry.fillerWordsRemoved} Straffungen ·{' '}
                        {activeEntry.typographyFixes} Typografie-Korrekturen
                      </span>
                    </div>
                    <article className="max-h-[540px] overflow-y-auto rounded-lg border border-slate-200 bg-slate-50/70 p-6 font-serif text-[15px] leading-relaxed text-slate-900 whitespace-pre-wrap dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-100">
                      {activeEntry.editedContent}
                    </article>
                  </div>
                )}

                {/* Tab 2: Vorher / Nachher */}
                {readerTab === 'diff' && (
                  <div className="mt-5 space-y-4" data-testid="journal-diff-view">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Original-Entwurf (Auszug vor Bearbeitung)
                        </p>
                        <div className="mt-2 max-h-[460px] overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-4 font-serif text-sm leading-relaxed text-slate-700 whitespace-pre-wrap dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                          {activeEntry.originalExcerpt}
                        </div>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#1B3B5A] dark:text-sky-300">
                          Bearbeitete Version ({activeEntry.versionLabel})
                        </p>
                        <div className="mt-2 max-h-[460px] overflow-y-auto rounded-lg border border-[#1B3B5A]/30 bg-white p-4 font-serif text-sm leading-relaxed text-slate-950 whitespace-pre-wrap dark:border-sky-400/30 dark:bg-slate-900 dark:text-slate-100">
                          {activeEntry.editedContent}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 3: Services & Kosten + Eigene Notiz */}
                {readerTab === 'report' && (
                  <div className="mt-5 space-y-6" data-testid="journal-report-view">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                            <th className="pb-2.5 pr-4 font-semibold">
                              Angewandter Service &amp; Lektorats-Befunde
                            </th>
                            <th className="pb-2.5 text-right font-semibold whitespace-nowrap">
                              Kosten
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                          {parsedActiveReport.items.length > 0
                            ? parsedActiveReport.items.map((item, idx) => (
                                <tr key={`${item.skillNumber}-${idx}`}>
                                  <td className="py-3.5 pr-4 align-top">
                                    <p className="font-semibold text-slate-950 dark:text-slate-100">
                                      #{item.skillNumber} {item.title}
                                    </p>
                                    {item.findings.length > 0 && (
                                      <ul className="mt-1.5 space-y-1 text-slate-600 dark:text-slate-300">
                                        {item.findings.map((finding, fIdx) => (
                                          <li key={fIdx}>· {finding}</li>
                                        ))}
                                      </ul>
                                    )}
                                  </td>
                                  <td className="py-3.5 text-right align-top font-mono tabular-nums whitespace-nowrap">
                                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                                      {item.creditsLabel}
                                    </span>
                                    <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                                      {item.eurLabel}
                                    </span>
                                  </td>
                                </tr>
                              ))
                            : activeEntry.selectedSkillNumbers.map((skillNum) => {
                                const spec = CUSTOMER_SOLUTION_SKILLS.find(
                                  (s) => s.number === skillNum
                                );
                                return (
                                  <tr key={skillNum}>
                                    <td className="py-3 pr-4">
                                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                                        #{skillNum}{' '}
                                        {spec?.fullTitle ?? `Service #${skillNum}`}
                                      </span>
                                    </td>
                                    <td className="py-3 text-right font-mono tabular-nums text-slate-500">
                                      Enthalten
                                    </td>
                                  </tr>
                                );
                              })}
                        </tbody>
                        <tfoot>
                          <tr className="border-t border-slate-300 dark:border-slate-700">
                            <td className="pt-3 font-semibold text-slate-950 dark:text-slate-50">
                              Gesamtbetrag dieser Version
                              {parsedActiveReport.minOrderNote && (
                                <span className="block text-[11px] font-normal text-amber-800 dark:text-amber-300">
                                  {parsedActiveReport.minOrderNote}
                                </span>
                              )}
                            </td>
                            <td className="pt-3 text-right font-mono font-semibold tabular-nums text-slate-950 dark:text-slate-50">
                              {formatDeCredits(activeEntry.chargedCredits)} Credits
                              <span className="block text-[11px] font-normal text-slate-500 dark:text-slate-400">
                                {formatDeEuro(activeEntry.chargedEur)}
                              </span>
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {PRICING_CONFIG.taxNotice}
                    </p>

                    {/* Personal Author Notes (Explicit Save, Quota-Efficient) */}
                    <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="journal-author-notes"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100"
                        >
                          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Eigene Journal-Notiz zu {activeEntry.versionLabel}</span>
                        </label>
                        <span className="font-mono text-[11px] tabular-nums text-slate-500">
                          {notesDraft.length} / {JOURNAL_LIMITS.maxAuthorNotesLength}
                        </span>
                      </div>
                      <textarea
                        id="journal-author-notes"
                        rows={3}
                        maxLength={JOURNAL_LIMITS.maxAuthorNotesLength}
                        disabled={activeEntry.status === 'archived'}
                        value={notesDraft}
                        onChange={(e) => setNotesDraft(e.target.value)}
                        placeholder="Halte hier Überarbeitungsideen, Kapitel-Status oder Hinweise für Testleser fest…"
                        className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1B3B5A] focus:outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      />
                      {activeEntry.status !== 'archived' && (
                        <div className="mt-2.5 flex justify-end">
                          <button
                            type="button"
                            disabled={savingNotes}
                            onClick={() => void handleSaveNotesAndFormat()}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {savingNotes
                                ? 'Speichert…'
                                : 'Notiz & Standardformat speichern'}
                            </span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
