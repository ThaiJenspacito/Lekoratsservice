'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  BookMarked,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  FileText,
  Gem,
  Headphones,
  Layers,
  Mail,
  RefreshCw,
  ShieldCheck,
  Sliders,
  Upload,
  Volume2,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  CREDIT_PACKAGES,
  CUSTOMER_SOLUTION_SKILLS,
  INTERVENTION_DEPTHS,
  MANUSCRIPT_TEXT_TYPES,
  ONE_CLICK_RECIPES,
  PACKAGE_WORLDS,
  PRICING_CONFIG,
  PROCESS_STAGES,
  QUICK_TEST_SAMPLES,
  SOLUTION_CATEGORIES,
  calculateSelectionSummary,
  clampAutomatedWordCount,
  creditsToEuro,
  estimateDocxWordsFromByteSize,
  formatDeCredits,
  formatDeEuro,
  recommendCreditPackageForDeficit,
  validateStartConfiguration,
  type CreditPackageId,
  type CustomerSolutionSkillNumber,
  type FixedPriceOfferSpec,
  type InterventionDepthId,
  type ManuscriptTextTypeId,
  type OneClickRecipeId,
  type PackageWorldId,
} from '@/lib/automated-lektorat';
import { generateSafeDocId } from '@/lib/dashboard';
import { db } from '@/lib/firebase';
import {
  JOURNAL_EXPORT_FORMATS,
  QUICK_TEST_SAMPLE_TEXTS,
  buildFirestoreJournalPayload,
  extractTextFromUploadedFile,
  processManuscriptForJournal,
  type JournalEntryRecord,
  type JournalExportFormat,
} from '@/lib/journal';
import {
  buildJournalExport,
  triggerBrowserDownload,
} from '@/lib/journal-export';
import {
  getLocalJournalSnapshot,
  hydrateLocalJournal,
  saveLocalJournalEntry,
} from '@/lib/journal-storage';
import { useFirebase } from './FirebaseProvider';
import { useApp } from './Providers';

interface ActiveJobOrder {
  orderCode: string;
  journalEntryId: string;
  versionLabel: string;
  fileName: string;
  wordCount: number;
  normPages: number;
  selectedSkills: CustomerSolutionSkillNumber[];
  chargedCredits: number;
  chargedEur: number;
  textTypeLabel: string;
  interventionDepthLabel: string;
  focusWish: string;
  email: string;
  preferredFormat: JournalExportFormat;
  savedToCloud: boolean;
  autoReloadNote?: string;
}

export function AutomatedLektoratHub() {
  const {
    locale,
    walletCredits,
    selectedCreditPackageId,
    setSelectedCreditPackageId,
    autoReloadUnder50,
    setAutoReloadUnder50,
    topUpWalletByPackage,
    spendWalletCredits,
    resetWalletToDemo,
    walletTopUpModalOpen,
    walletDeficitCredits,
    openWalletTopUpModal,
    closeWalletTopUpModal,
    openStripeCheckout,
  } = useApp();
  const { user, ensureUserProfile } = useFirebase();

  // Sektion A Feedback
  const [walletBanner, setWalletBanner] = useState<string | null>(null);

  // Sektion B: Upload, Wortzähler & Auswahl
  const [wordCount, setWordCount] = useState<number>(PRICING_CONFIG.defaultWordCount);
  const [uploadedFileName, setUploadedFileName] = useState<string>(
    'Schluesselkapitel_Entwurf.txt'
  );
  const [uploadedText, setUploadedText] = useState<string>(
    QUICK_TEST_SAMPLE_TEXTS.kapitel
  );
  const [hasExplicitUpload, setHasExplicitUpload] = useState<boolean>(false);
  const [uploadStatusNote, setUploadStatusNote] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState<boolean>(false);
  const [selectedSkills, setSelectedSkills] = useState<
    CustomerSolutionSkillNumber[]
  >([3, 5, 8]);
  const [activeRecipeId, setActiveRecipeId] = useState<OneClickRecipeId | null>(
    'kapitel-packender'
  );
  const [audioSamplePlaying, setAudioSamplePlaying] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sektion C: Konfigurations-Dialog („Laber-Schutz“) & 5-Stufen-Fortschrittsanzeige
  const [configDialogOpen, setConfigDialogOpen] = useState<boolean>(false);
  const [textType, setTextType] = useState<ManuscriptTextTypeId | ''>('roman_genre');
  const [interventionDepth, setInterventionDepth] = useState<
    InterventionDepthId | ''
  >('spuerbar');
  const [preferredFormat, setPreferredFormat] =
    useState<JournalExportFormat>('doc');
  const [focusWish, setFocusWish] = useState<string>('');
  const [deliveryEmail, setDeliveryEmail] = useState<string>('');
  const [configErrors, setConfigErrors] = useState<
    Partial<Record<'textType' | 'interventionDepth' | 'focusWish' | 'email', string>>
  >({});
  const [activeJob, setActiveJob] = useState<ActiveJobOrder | null>(null);
  const [latestJournalEntry, setLatestJournalEntry] =
    useState<JournalEntryRecord | null>(null);
  const [activeStageIndex, setActiveStageIndex] = useState<number>(1);

  // Sektion D: 3-Wege-Umschalter (Welt A | Welt B | Welt C)
  const [activeWorldId, setActiveWorldId] = useState<PackageWorldId>('world-a');
  const [worldBookingNotice, setWorldBookingNotice] = useState<string | null>(null);

  useEffect(() => {
    hydrateLocalJournal();
  }, []);

  const summary = useMemo(
    () => calculateSelectionSummary(wordCount, selectedSkills, walletCredits),
    [wordCount, selectedSkills, walletCredits]
  );

  // Fortschritts-Simulation für die 5-Stufen-Anzeige
  useEffect(() => {
    if (!activeJob) return;
    if (activeStageIndex >= PROCESS_STAGES.length) return;
    const timer = window.setTimeout(() => {
      setActiveStageIndex((prev) => Math.min(PROCESS_STAGES.length, prev + 1));
    }, 900);
    return () => window.clearTimeout(timer);
  }, [activeJob, activeStageIndex]);

  function handleTopUpPackage(packageId: CreditPackageId) {
    const result = topUpWalletByPackage(packageId);
    setWalletBanner(
      `+${formatDeCredits(result.addedCredits)} Credits aus „${result.packageTitle}“ gutgeschrieben. Neues Guthaben: ${formatDeCredits(result.newBalance)} Credits (${formatDeEuro(creditsToEuro(result.newBalance))}).`
    );
    if (walletTopUpModalOpen) {
      closeWalletTopUpModal();
    }
  }

  function handleQuickTestSelect(sample: (typeof QUICK_TEST_SAMPLES)[number]) {
    setWordCount(sample.wordCount);
    setUploadedFileName(sample.sampleFileName);
    setUploadedText(QUICK_TEST_SAMPLE_TEXTS[sample.id]);
    setHasExplicitUpload(true);
    setUploadStatusNote(
      `Schnelltest geladen: ${sample.sampleFileName} (${sample.wordCount.toLocaleString('de-DE')} Wörter · ${sample.normPages} Normseiten).`
    );
  }

  async function processUploadedFile(file: File) {
    const fallbackEstimate = estimateDocxWordsFromByteSize(file.size, file.name);
    const extracted = await extractTextFromUploadedFile(file, fallbackEstimate);
    const clamped = clampAutomatedWordCount(
      extracted.wordCount > 0 ? extracted.wordCount : fallbackEstimate
    );
    setUploadedFileName(extracted.fileName);
    setUploadedText(extracted.rawText);
    setWordCount(clamped);
    setHasExplicitUpload(true);
    setUploadStatusNote(extracted.note);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      void processUploadedFile(file);
    }
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processUploadedFile(file);
    }
  }

  function handleApplyRecipe(recipe: (typeof ONE_CLICK_RECIPES)[number]) {
    setSelectedSkills([...recipe.skills]);
    setActiveRecipeId(recipe.id);
  }

  function handleToggleSkill(skillNumber: CustomerSolutionSkillNumber) {
    setActiveRecipeId(null);
    setSelectedSkills((prev) =>
      prev.includes(skillNumber)
        ? prev.filter((item) => item !== skillNumber)
        : [...prev, skillNumber].sort((a, b) => a - b)
    );
  }

  function handlePrimaryStartClick() {
    if (summary.selectedSkills.length === 0) return;
    if (!summary.hasSufficientCredits) {
      openWalletTopUpModal(summary.missingCredits);
      return;
    }
    if (!deliveryEmail.trim() && user?.email) {
      setDeliveryEmail(user.email);
    }
    setConfigErrors({});
    setConfigDialogOpen(true);
  }

  async function handleConfirmAndStartAnalysis(e: React.FormEvent) {
    e.preventDefault();
    const validation = validateStartConfiguration({
      textType,
      interventionDepth,
      focusWish,
      email: deliveryEmail,
    });
    if (!validation.valid) {
      setConfigErrors(validation.errors);
      return;
    }

    if (!summary.hasSufficientCredits) {
      setConfigDialogOpen(false);
      openWalletTopUpModal(summary.missingCredits);
      return;
    }

    const spendResult = spendWalletCredits(summary.finalCredits);
    if (!spendResult.ok) {
      setConfigDialogOpen(false);
      openWalletTopUpModal(summary.missingCredits);
      return;
    }

    const orderCode = `LK-${String(Date.now()).slice(-6)}`;
    const journalEntryId = generateSafeDocId('jrn');
    const isSignedInVerified = Boolean(user?.uid && user.emailVerified);

    const processedEntry = processManuscriptForJournal({
      id: journalEntryId,
      ownerId: user?.uid ?? 'local-guest',
      source: isSignedInVerified ? 'cloud' : 'local',
      orderCode,
      fileName: uploadedFileName,
      rawText: uploadedText,
      wordCount: summary.wordCount,
      selectedSkills: summary.selectedSkills,
      textTypeId: (textType || 'roman_genre') as ManuscriptTextTypeId,
      interventionDepthId: (interventionDepth || 'spuerbar') as InterventionDepthId,
      focusWish: focusWish.trim(),
      existingEntries: getLocalJournalSnapshot(),
      preferredFormat,
    });

    // Save locally immediately so the Journal reflects the new version with zero latency
    saveLocalJournalEntry(processedEntry);
    setLatestJournalEntry(processedEntry);

    let savedToCloud = false;
    if (isSignedInVerified && user?.uid) {
      try {
        await ensureUserProfile(locale);
        const payload = buildFirestoreJournalPayload(processedEntry, user.uid);
        await setDoc(doc(db, 'users', user.uid, 'journalEntries', journalEntryId), {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        savedToCloud = true;
      } catch (err) {
        console.error('Could not sync journal entry to cloud:', err);
      }
    }

    const autoReloadNote = spendResult.autoReloadTriggered
      ? `Automatische Nachladung aktiv: Da dein Restguthaben unter 50 Credits fiel, wurden +${formatDeCredits(spendResult.autoReloadAddedCredits)} Credits nachgeladen. Aktuelles Guthaben: ${formatDeCredits(spendResult.newBalance)} Credits.`
      : undefined;

    setActiveJob({
      orderCode,
      journalEntryId,
      versionLabel: processedEntry.versionLabel,
      fileName: uploadedFileName,
      wordCount: summary.wordCount,
      normPages: summary.normPages,
      selectedSkills: summary.selectedSkills,
      chargedCredits: summary.finalCredits,
      chargedEur: summary.finalEur,
      textTypeLabel: processedEntry.textTypeLabel,
      interventionDepthLabel: processedEntry.interventionDepthLabel,
      focusWish: focusWish.trim(),
      email: deliveryEmail.trim(),
      preferredFormat,
      savedToCloud,
      autoReloadNote,
    });
    setActiveStageIndex(1);
    setConfigDialogOpen(false);
  }

  function handleBookFixedOfferWithWallet(offer: FixedPriceOfferSpec) {
    if (walletCredits < offer.creditsEquivalent) {
      openWalletTopUpModal(offer.creditsEquivalent - walletCredits);
      return;
    }
    const spend = spendWalletCredits(offer.creditsEquivalent);
    if (spend.ok) {
      setWorldBookingNotice(
        `Direktpaket „${offer.title}“ (${formatDeEuro(offer.priceEur)} / ${formatDeCredits(offer.creditsEquivalent)} Credits) wurde über dein Guthaben gebucht. Neues Wallet-Guthaben: ${formatDeCredits(spend.newBalance)} Credits.`
      );
    }
  }

  const activeWorld = useMemo(
    () =>
      PACKAGE_WORLDS.find((w) => w.id === activeWorldId) ?? PACKAGE_WORLDS[0],
    [activeWorldId]
  );

  const recommendedDeficitPackage = useMemo(
    () =>
      recommendCreditPackageForDeficit(
        walletDeficitCredits > 0 ? walletDeficitCredits : summary.missingCredits
      ),
    [walletDeficitCredits, summary.missingCredits]
  );

  return (
    <section
      id="lektorat-kalkulator"
      data-testid="automated-lektorat-hub"
      className="overflow-x-hidden border-y border-slate-200/80 bg-gradient-to-b from-slate-50/90 via-white to-slate-100/80 py-16 sm:py-24 dark:border-white/10 dark:from-slate-950 dark:via-[#0B0F14] dark:to-slate-950"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Kopfzeile & Wallet-Status-Leiste */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-wide text-[#1B3B5A] dark:text-sky-300">
              Vollautomatisches Buch-Lektorat · Guthaben-Wallet & Live-Kalkulator
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl [text-wrap:balance] dark:text-slate-50">
              Wähle genau die Lösung, die dein Manuskript jetzt weiterbringt
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Lade dein Punkte-Konto vorab mit Bonus-Credits auf, prüfe dein
              Kapitel oder dein gesamtes Buch mit einem Klick auf die konkreten
              Lösungen und sieh für jede Position sofort den exakten Preis in
              Credits und Euro.
            </p>
          </div>

          {/* Kompakte Wallet-Statuskarte */}
          <div className="glass-surface flex flex-col gap-3 rounded-2xl p-4 sm:p-5 lg:min-w-[330px]">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Wallet
                  className="h-4 w-4 text-[#1B3B5A] dark:text-sky-300"
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Dein Lektorats-Wallet
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  resetWalletToDemo();
                  setWalletBanner(
                    'Demo-Startguthaben auf 120 Credits (12,00 €) zurückgesetzt.'
                  );
                }}
                data-testid="wallet-reset-demo-btn"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 transition-colors hover:text-[#1B3B5A] dark:text-slate-400 dark:hover:text-sky-300"
              >
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                <span>Demo (120 Cr.)</span>
              </button>
            </div>

            <div className="flex items-baseline justify-between gap-3">
              <span
                data-testid="hub-wallet-credits"
                className="font-mono text-2xl font-semibold tabular-nums text-slate-950 dark:text-slate-50"
              >
                {formatDeCredits(walletCredits)} Credits
              </span>
              <span
                data-testid="hub-wallet-euro"
                className="font-mono text-sm font-medium tabular-nums text-[#1B3B5A] dark:text-sky-300"
              >
                ({formatDeEuro(creditsToEuro(walletCredits))})
              </span>
            </div>

            {/* Auto-Reload Schalter unter 50 Credits */}
            <label
              htmlFor="wallet-auto-reload-toggle"
              className="flex cursor-pointer items-center justify-between gap-3 border-t border-slate-200/80 pt-3 text-xs text-slate-700 dark:border-white/10 dark:text-slate-300"
            >
              <span>
                Automatisch nachladen, wenn Guthaben unter 50 Credits fällt
              </span>
              <input
                id="wallet-auto-reload-toggle"
                data-testid="wallet-auto-reload-checkbox"
                type="checkbox"
                checked={autoReloadUnder50}
                onChange={(e) => setAutoReloadUnder50(e.target.checked)}
                className="h-4 w-4 shrink-0 rounded border-slate-300 text-[#1B3B5A] focus:ring-[#1B3B5A]"
              />
            </label>
          </div>
        </div>

        {walletBanner && (
          <div
            role="status"
            data-testid="wallet-status-banner"
            className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-emerald-300/80 bg-emerald-50/90 px-4 py-3 text-xs font-medium text-emerald-950 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-200"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <span>{walletBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setWalletBanner(null)}
              aria-label="Hinweis schließen"
              className="rounded p-1 hover:bg-emerald-200/50 dark:hover:bg-emerald-900/50"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* =====================================================================
            SEKTION A: GUTHABEN-PAKETE (PREPAID VOR DEM UPLOAD)
           ===================================================================== */}
        <div className="mt-12" data-testid="section-a-credit-packages">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="font-serif text-2xl font-semibold text-slate-950 dark:text-slate-50">
                1. Guthaben-Pakete vorab aufladen (1,00 € = 10 Credits)
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Kein Mikro-Einzelkauf pro Seite: Lade dein Punkte-Konto auf und
                nutze deine Credits flexibel für einzelne Kapitel oder das
                komplette Buch.
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              Start-Guthaben zum Testen: 120 Credits (12,00 €)
            </span>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            {CREDIT_PACKAGES.map((pkg) => {
              const isSelected = selectedCreditPackageId === pkg.id;
              return (
                <article
                  key={pkg.id}
                  data-testid={`credit-pkg-card-${pkg.id}`}
                  onClick={() => setSelectedCreditPackageId(pkg.id)}
                  className={`glass-surface flex cursor-pointer flex-col justify-between rounded-2xl p-6 transition-all ${
                    pkg.highlighted
                      ? 'ring-2 ring-[#1B3B5A] dark:ring-sky-400'
                      : isSelected
                        ? 'ring-1 ring-slate-400 dark:ring-white/40'
                        : ''
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-[#1B3B5A] dark:text-sky-300">
                        {pkg.numberLabel}
                      </span>
                      {pkg.badge ? (
                        <span className="font-semibold text-amber-800 dark:text-amber-300">
                          {pkg.badge}
                        </span>
                      ) : (
                        <span className="text-slate-500 dark:text-slate-400">
                          Basis-Paket
                        </span>
                      )}
                    </div>

                    <h4 className="mt-2 font-serif text-xl font-semibold text-slate-950 dark:text-slate-50">
                      „{pkg.title}“ — {pkg.priceEur} €
                    </h4>

                    <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-white/10 dark:bg-slate-900/60">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs text-slate-600 dark:text-slate-400">
                          Gutschrift:
                        </span>
                        <span className="font-mono text-lg font-semibold tabular-nums text-slate-950 dark:text-slate-50">
                          {formatDeCredits(pkg.credits)} Credits
                        </span>
                      </div>
                      <p className="mt-1 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                        {pkg.bonusCredits > 0
                          ? `Entspricht ${formatDeEuro(pkg.serviceValueEur)} Leistungswert – ${pkg.bonusCredits} Bonus-Credits geschenkt`
                          : `Entspricht ${formatDeEuro(pkg.serviceValueEur)} Leistungswert`}
                      </p>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {pkg.targetAudience}
                    </p>
                  </div>

                  <div className="mt-6 space-y-2 border-t border-slate-200/70 pt-4 dark:border-white/10">
                    <button
                      type="button"
                      data-testid={`credit-pkg-topup-${pkg.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTopUpPackage(pkg.id);
                      }}
                      className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        pkg.highlighted || isSelected
                          ? 'bg-[#1B3B5A] text-white hover:bg-[#132B42] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white'
                          : 'border border-slate-300 bg-white text-slate-900 hover:bg-slate-100 dark:border-white/20 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Wallet className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{pkg.ctaLabel}</span>
                    </button>

                    <button
                      type="button"
                      data-testid={`credit-pkg-stripe-${pkg.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        openStripeCheckout({
                          kind: 'wallet_topup',
                          packageId: pkg.id,
                          locale,
                          returnPath: '/',
                        });
                      }}
                      className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg text-xs font-medium text-slate-600 transition-colors hover:text-[#1B3B5A] dark:text-slate-400 dark:hover:text-sky-300"
                    >
                      <CreditCard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Per Stripe-Checkout buchen</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            {PRICING_CONFIG.taxNotice}
          </p>
        </div>

        {/* =====================================================================
            SEKTION B: MANUSKRIPT-UPLOAD & LIVE-HÄKCHEN-KALKULATOR (2-SPALTEN)
           ===================================================================== */}
        <div
          className="mt-16 grid items-start gap-8 lg:grid-cols-12"
          data-testid="section-b-upload-calculator"
        >
          {/* Linke Spalte (7 Cols): Upload, Wortzähler, 1-Klick-Rezepte & 10 Kundenlösungen */}
          <div className="space-y-8 lg:col-span-7">
            {/* 3.1 Datei-Upload & Wortzähler */}
            <div className="glass-surface rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-serif text-xl font-semibold text-slate-950 dark:text-slate-50">
                  2. Manuskript-Upload & Wortanzahl
                </h3>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  1 Normseite = {PRICING_CONFIG.wordsPerNormPage} Wörter
                </span>
              </div>

              {/* Drag & Drop Feld */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingFile(true);
                }}
                onDragLeave={() => setIsDraggingFile(false)}
                onDrop={handleDrop}
                className={`mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed p-5 text-center transition-colors ${
                  isDraggingFile
                    ? 'border-[#1B3B5A] bg-sky-50/70 dark:border-sky-400 dark:bg-sky-950/30'
                    : 'border-slate-300 bg-white/70 dark:border-white/15 dark:bg-slate-900/50'
                }`}
              >
                <Upload
                  className="h-6 w-6 text-[#1B3B5A] dark:text-sky-300"
                  aria-hidden="true"
                />
                <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  .txt-, .docx-, .rtf- oder .md-Manuskript hierher ziehen
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Nach dem Upload siehst du sofort für jeden Service die exakten
                  Kosten beim Setzen der Häkchen — bearbeitete Versionen landen
                  direkt in deinem Journal.
                </p>
                <div className="mt-3">
                  <input
                    ref={fileInputRef}
                    id="lektorat-file-upload"
                    data-testid="lektorat-file-input"
                    type="file"
                    accept=".txt,.md,.rtf,.docx,text/plain,text/markdown,application/rtf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    data-testid="lektorat-upload-trigger-btn"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-white/20 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Datei auswählen (.txt / .docx / .rtf / .md)</span>
                  </button>
                </div>
              </div>

              {uploadStatusNote && (
                <p
                  data-testid="upload-status-note"
                  className="mt-2.5 text-xs font-medium text-[#1B3B5A] dark:text-sky-300"
                >
                  {uploadStatusNote}
                </p>
              )}

              {/* Interaktiver Wortanzahl-Schieberegler (500 bis 120.000 Wörter) */}
              <div className="mt-5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="lektorat-word-slider"
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Wortanzahl-Schieberegler (500 – 120.000 Wörter)</span>
                  </label>
                  <span className="font-mono text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-300">
                    {summary.wordCount.toLocaleString('de-DE')} Wörter
                  </span>
                </div>

                <input
                  id="lektorat-word-slider"
                  data-testid="lektorat-word-slider"
                  type="range"
                  min={PRICING_CONFIG.minSliderWords}
                  max={PRICING_CONFIG.maxSliderWords}
                  step={50}
                  value={Math.min(
                    PRICING_CONFIG.maxSliderWords,
                    Math.max(PRICING_CONFIG.minSliderWords, wordCount)
                  )}
                  onChange={(e) => setWordCount(Number(e.target.value))}
                  className="mt-2.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-[#1B3B5A] dark:bg-slate-800 dark:accent-sky-400"
                />
                <div className="mt-1 flex justify-between font-mono text-[11px] tabular-nums text-slate-400">
                  <span>500 Wörter</span>
                  <span>30.000 Wörter</span>
                  <span>75.000 Wörter</span>
                  <span>120.000 Wörter</span>
                </div>
              </div>

              {/* 3 Schnelltest-Buttons */}
              <div className="mt-5">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Sofort ausprobieren ohne eigene Datei:
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {QUICK_TEST_SAMPLES.map((sample) => {
                    const active = wordCount === sample.wordCount;
                    return (
                      <button
                        key={sample.id}
                        type="button"
                        data-testid={`quick-test-${sample.id}`}
                        onClick={() => handleQuickTestSelect(sample)}
                        className={`min-h-[40px] rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                          active
                            ? 'border-[#1B3B5A] bg-[#1B3B5A] text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-950'
                            : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-white/15 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                        }`}
                      >
                        {sample.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live-Anzeige direkt nach Upload/Regler-Änderung */}
              <div
                data-testid="live-manuscript-readout"
                className="mt-5 rounded-xl border border-slate-200/90 bg-slate-100/80 px-4 py-3.5 dark:border-white/10 dark:bg-slate-900/80"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Dein Manuskript:{' '}
                    <span className="font-mono tabular-nums text-[#1B3B5A] dark:text-sky-300">
                      {summary.wordCount.toLocaleString('de-DE')} Wörter
                    </span>{' '}
                    (ca.{' '}
                    <span className="font-mono tabular-nums">
                      {summary.normPages.toLocaleString('de-DE')} Normseiten
                    </span>
                    )
                  </span>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    Datei: {uploadedFileName}
                  </span>
                </div>

                {hasExplicitUpload && (
                  <div
                    data-testid="uploaded-cost-guidance"
                    className="mt-3 border-t border-slate-200/80 pt-3 dark:border-white/10"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-emerald-800 dark:text-emerald-300">
                        Datei bereit — setze unten Häkchen bei den gewünschten Services, um die exakten Kosten zu sehen:
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-[#1B3B5A] dark:text-sky-300">
                        Aktuelle Auswahl ({summary.selectedSkills.length}):{' '}
                        {formatDeCredits(summary.finalCredits)} Cr. (
                        {formatDeEuro(summary.finalEur)})
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 font-serif text-xs italic text-slate-600 dark:text-slate-400">
                      „{uploadedText.replace(/\s+/g, ' ').slice(0, 210)}
                      {uploadedText.length > 210 ? ' …' : ''}“
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* 3.2 Drei „1-Klick-Rezepte“ (Preset-Buttons oberhalb der Einzel-Skills) */}
            <div className="glass-surface rounded-2xl p-6">
              <h3 className="font-serif text-xl font-semibold text-slate-950 dark:text-slate-50">
                3. Drei „1-Klick-Rezepte“ für typische Buch-Situationen
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Ein Klick setzt automatisch die passenden Häkchen in den 10
                Kundenlösungen darunter:
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {ONE_CLICK_RECIPES.map((recipe) => {
                  const isActive = activeRecipeId === recipe.id;
                  return (
                    <button
                      key={recipe.id}
                      type="button"
                      data-testid={`recipe-btn-${recipe.id}`}
                      onClick={() => handleApplyRecipe(recipe)}
                      className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                        isActive
                          ? 'border-[#1B3B5A] bg-[#1B3B5A] text-white shadow-sm dark:border-sky-300 dark:bg-sky-950/80 dark:text-white'
                          : 'border-slate-200/90 bg-white/90 text-slate-900 hover:border-slate-400 dark:border-white/15 dark:bg-slate-900/70 dark:text-slate-100 dark:hover:border-white/30'
                      }`}
                    >
                      <div>
                        <span className="font-serif text-sm font-semibold leading-snug">
                          {recipe.title}
                        </span>
                        <p
                          className={`mt-1.5 text-[11px] leading-relaxed ${
                            isActive
                              ? 'text-slate-200 dark:text-sky-200'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {recipe.description}
                        </p>
                      </div>
                      <span
                        className={`mt-3 inline-flex items-center gap-1 font-mono text-[11px] font-semibold ${
                          isActive
                            ? 'text-amber-300'
                            : 'text-[#1B3B5A] dark:text-sky-300'
                        }`}
                      >
                        <span>
                          Skills {recipe.skills.join(' + ')} aktivieren
                        </span>
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3.3 Die 10 Kundenlösungen (Skills) mit exakter Live-Preisberechnung */}
            <div className="space-y-6" data-testid="customer-solutions-list">
              {SOLUTION_CATEGORIES.map((category) => {
                const categorySkills = CUSTOMER_SOLUTION_SKILLS.filter(
                  (s) => s.categoryId === category.id
                );

                return (
                  <div
                    key={category.id}
                    className="glass-surface rounded-2xl p-6"
                  >
                    <div className="border-b border-slate-200/80 pb-3.5 dark:border-white/10">
                      <h4 className="font-serif text-lg font-semibold text-slate-950 dark:text-slate-50">
                        {category.title}
                      </h4>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                        {category.subtitle}
                      </p>
                    </div>

                    <div className="mt-4 divide-y divide-slate-200/70 dark:divide-white/10">
                      {categorySkills.map((skill) => {
                        const checked = selectedSkills.includes(skill.number);
                        const quote = summary.skillQuotes[skill.number];

                        return (
                          <div
                            key={skill.id}
                            data-testid={`skill-row-${skill.number}`}
                            className="py-4 first:pt-1 last:pb-1"
                          >
                            <label
                              htmlFor={`skill-checkbox-${skill.number}`}
                              className="flex cursor-pointer items-start justify-between gap-4"
                            >
                              <div className="flex items-start gap-3">
                                <input
                                  id={`skill-checkbox-${skill.number}`}
                                  data-testid={`skill-checkbox-${skill.number}`}
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() =>
                                    handleToggleSkill(skill.number)
                                  }
                                  className="mt-1 h-5 w-5 shrink-0 cursor-pointer rounded border-slate-300 text-[#1B3B5A] focus:ring-[#1B3B5A]"
                                />
                                <div>
                                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                    <span className="font-mono text-xs font-semibold text-[#1B3B5A] dark:text-sky-300">
                                      #{skill.number}
                                    </span>
                                    <span className="font-serif text-base font-semibold text-slate-950 dark:text-slate-50">
                                      {skill.catcherTitle} – {skill.subtitle}
                                    </span>
                                  </div>

                                  {skill.badge && (
                                    <p className="mt-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                                      ★ {skill.badge}
                                    </p>
                                  )}

                                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                                    {skill.benefit}
                                  </p>
                                  <p className="mt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                                    Formel: {skill.formulaLabel}
                                  </p>
                                </div>
                              </div>

                              {/* Echtzeit-Preis rechts neben der Checkbox */}
                              <div className="shrink-0 text-right">
                                <span
                                  data-testid={`skill-live-credits-${skill.number}`}
                                  className={`block font-mono text-sm font-semibold tabular-nums whitespace-nowrap ${
                                    checked
                                      ? 'text-[#1B3B5A] dark:text-sky-300'
                                      : 'text-slate-800 dark:text-slate-200'
                                  }`}
                                >
                                  + {formatDeCredits(quote.credits)} Credits
                                </span>
                                <span
                                  data-testid={`skill-live-euro-${skill.number}`}
                                  className="block font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap"
                                >
                                  ({formatDeEuro(quote.displayEur)})
                                </span>
                              </div>
                            </label>

                            {/* Gratis-Hörprobe im Browser für Skill 10 */}
                            {skill.number === 10 && (
                              <div className="mt-3 pl-8">
                                <button
                                  type="button"
                                  data-testid="skill-10-audio-preview-btn"
                                  onClick={() =>
                                    setAudioSamplePlaying((prev) => !prev)
                                  }
                                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                                >
                                  <Volume2
                                    className="h-3.5 w-3.5 text-[#1B3B5A] dark:text-sky-300"
                                    aria-hidden="true"
                                  />
                                  <span>
                                    {audioSamplePlaying
                                      ? 'Gratis-Hörprobe (erste 500 Wörter) läuft – Stopp'
                                      : 'Erste 500 Wörter als Gratis-Hörprobe im Browser anhören'}
                                  </span>
                                </button>
                                {audioSamplePlaying && (
                                  <p className="mt-1.5 font-mono text-[11px] text-emerald-700 dark:text-emerald-300">
                                    Studio-Vorlesestimme aktiv: „Die Elbe lag an
                                    jenem Morgen unter einer Decke aus dichtem
                                    Rauch …“ (Rhythmus-Markierung bei Satz 3
                                    erkannt).
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Rechte Spalte (5 Cols): Mitlaufende Sticky-Zusammenfassung */}
          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <aside
              aria-label="Live-Zusammenfassung & Guthaben-Abgleich"
              data-testid="sticky-calculator-summary"
              className="glass-surface rounded-2xl p-6 shadow-lg"
            >
              <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-4 dark:border-white/10">
                <div>
                  <p className="text-xs font-semibold text-[#1B3B5A] dark:text-sky-300">
                    Live-Kalkulation
                  </p>
                  <h3 className="font-serif text-xl font-semibold text-slate-950 dark:text-slate-50">
                    Deine Manuskript-Auswahl
                  </h3>
                </div>
                <div className="text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                  <div>{summary.wordCount.toLocaleString('de-DE')} Wörter</div>
                  <div>ca. {summary.normPages.toLocaleString('de-DE')} Normseiten</div>
                </div>
              </div>

              {/* Ausgewählte Lösungen Liste */}
              {summary.selectedSkills.length === 0 ? (
                <div
                  data-testid="summary-empty-skills"
                  className="my-6 rounded-xl border border-dashed border-slate-300 p-5 text-center text-xs text-slate-500 dark:border-white/15 dark:text-slate-400"
                >
                  Wähle links mindestens eine Kundenlösung oder klicke auf eines
                  der drei 1-Klick-Rezepte.
                </div>
              ) : (
                <ul
                  data-testid="summary-selected-skills-list"
                  className="my-4 divide-y divide-slate-200/70 text-xs dark:divide-white/10"
                >
                  {summary.selectedSkills.map((num) => {
                    const spec = CUSTOMER_SOLUTION_SKILLS.find(
                      (s) => s.number === num
                    )!;
                    const quote = summary.skillQuotes[num];
                    return (
                      <li
                        key={num}
                        className="flex items-start justify-between gap-3 py-2.5"
                      >
                        <div className="min-w-0">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            #{num} {spec.catcherTitle}
                          </span>
                          <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">
                            {spec.subtitle}
                          </span>
                        </div>
                        <div className="shrink-0 text-right font-mono tabular-nums">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {formatDeCredits(quote.credits)} Cr.
                          </span>
                          <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                            {formatDeEuro(quote.displayEur)}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              {/* Kaltstart-Schutz Hinweis (35 Credits / 3,50 € Mindestauftragswert) */}
              {summary.minOrderApplied && (
                <div
                  data-testid="cold-start-min-order-notice"
                  className="mb-4 rounded-xl border border-amber-300/90 bg-amber-50/90 p-3 text-xs text-amber-950 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-200"
                >
                  <p className="font-semibold">
                    Mindestauftragswert (Kaltstart-Schutz): 35 Credits (3,50 €)
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed">
                    Die Einzelsumme deiner Auswahl liegt bei{' '}
                    {formatDeCredits(summary.rawSubtotalCredits)} Credits (
                    {formatDeEuro(summary.rawSubtotalEur)}). Pro gestarteter
                    Analyse greift automatisch das Minimum von 35 Credits (3,50
                    €).
                  </p>
                </div>
              )}

              {/* Summen & Guthaben-Abgleich */}
              <div className="space-y-2.5 border-t border-slate-200/80 pt-4 text-sm dark:border-white/10">
                <div className="flex items-baseline justify-between">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    Gesamtpreis dieser Analyse:
                  </span>
                  <div className="text-right font-mono tabular-nums">
                    <span
                      data-testid="summary-total-credits"
                      className="text-xl font-semibold text-slate-950 dark:text-slate-50"
                    >
                      {formatDeCredits(summary.finalCredits)} Credits
                    </span>
                    <span
                      data-testid="summary-total-euro"
                      className="block text-xs font-medium text-slate-500 dark:text-slate-400"
                    >
                      ({formatDeEuro(summary.finalEur)})
                    </span>
                  </div>
                </div>

                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">
                    Dein aktuelles Wallet-Guthaben:
                  </span>
                  <span
                    data-testid="summary-wallet-balance"
                    className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100"
                  >
                    {formatDeCredits(summary.walletCredits)} Credits (
                    {formatDeEuro(summary.walletEur)})
                  </span>
                </div>

                {summary.selectedSkills.length > 0 && (
                  <div className="flex items-baseline justify-between text-xs">
                    {summary.hasSufficientCredits ? (
                      <>
                        <span className="text-emerald-700 dark:text-emerald-400">
                          Restguthaben nach Start:
                        </span>
                        <span
                          data-testid="summary-remaining-credits"
                          className="font-mono font-semibold tabular-nums text-emerald-700 dark:text-emerald-400"
                        >
                          {formatDeCredits(summary.remainingCreditsAfterRun)}{' '}
                          Credits (
                          {formatDeEuro(
                            creditsToEuro(summary.remainingCreditsAfterRun)
                          )}
                          )
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="font-semibold text-rose-700 dark:text-rose-400">
                          Fehlende Credits für diesen Lauf:
                        </span>
                        <span
                          data-testid="summary-missing-credits"
                          className="font-mono font-semibold tabular-nums text-rose-700 dark:text-rose-400"
                        >
                          {formatDeCredits(summary.missingCredits)} Credits (
                          {formatDeEuro(summary.missingEur)})
                        </span>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Start-Button + Fehlende-Credits-Aufladen-Trigger */}
              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  data-testid="start-selected-solutions-btn"
                  disabled={summary.selectedSkills.length === 0}
                  onClick={handlePrimaryStartClick}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1B3B5A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#132B42] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
                >
                  <Zap className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Ausgewählte Lösungen starten</span>
                </button>

                {!summary.hasSufficientCredits &&
                  summary.selectedSkills.length > 0 && (
                    <button
                      type="button"
                      data-testid="open-missing-credits-modal-btn"
                      onClick={() =>
                        openWalletTopUpModal(summary.missingCredits)
                      }
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-amber-500/80 bg-amber-500/15 px-4 py-2.5 text-xs font-semibold text-amber-950 transition-colors hover:bg-amber-500/25 dark:border-amber-400/50 dark:bg-amber-500/20 dark:text-amber-200"
                    >
                      <Wallet className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        Fehlende {formatDeCredits(summary.missingCredits)}{' '}
                        Credits jetzt aufladen
                      </span>
                    </button>
                  )}
              </div>

              <p className="mt-4 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                {PRICING_CONFIG.taxNotice}
              </p>

              {/* ===============================================================
                  SEKTION C (TEIL 2): WERTIGE 5-STUFEN-FORTSCHRITTSANZEIGE
                 =============================================================== */}
              {activeJob && (
                <div
                  data-testid="five-stage-progress-tracker"
                  className="mt-6 rounded-xl border border-[#1B3B5A]/30 bg-slate-50/95 p-4 dark:border-sky-400/30 dark:bg-slate-900/90"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#1B3B5A] dark:text-sky-300">
                      Auftrag #{activeJob.orderCode} aktiv
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Zustellung in 45–90 Min.</span>
                    </span>
                  </div>

                  <h4 className="mt-1.5 font-serif text-base font-semibold text-slate-950 dark:text-slate-50">
                    Mehrstufige Tiefen-Veredelung läuft …
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    Warum 45 bis 90 Minuten? Statt oberflächlicher
                    Sekunden-Antworten durchläuft dein Manuskript (
                    {activeJob.wordCount.toLocaleString('de-DE')} Wörter) fünf
                    aufeinander abgestimmte Prüf- und Veredelungsstufen. Das
                    fertige Dossier wird an{' '}
                    <strong className="font-semibold text-slate-900 dark:text-white">
                      {activeJob.email}
                    </strong>{' '}
                    zugestellt.
                  </p>

                  {activeJob.autoReloadNote && (
                    <p
                      data-testid="auto-reload-triggered-note"
                      className="mt-2 rounded-lg bg-emerald-100/80 px-3 py-2 text-[11px] font-medium text-emerald-950 dark:bg-emerald-950/60 dark:text-emerald-200"
                    >
                      {activeJob.autoReloadNote}
                    </p>
                  )}

                  <ol className="mt-4 space-y-2.5">
                    {PROCESS_STAGES.map((stage) => {
                      const isDone =
                        stage.step < activeStageIndex ||
                        (activeStageIndex === PROCESS_STAGES.length &&
                          stage.step === PROCESS_STAGES.length);
                      const isCurrent =
                        stage.step === activeStageIndex &&
                        activeStageIndex < PROCESS_STAGES.length;
                      return (
                        <li
                          key={stage.step}
                          data-testid={`process-stage-${stage.step}`}
                          className={`rounded-lg border px-3 py-2 text-xs transition-colors ${
                            isCurrent
                              ? 'border-[#1B3B5A] bg-white font-semibold text-slate-950 dark:border-sky-400 dark:bg-slate-950 dark:text-white'
                              : isDone
                                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950 dark:border-emerald-500/20 dark:bg-emerald-950/30 dark:text-emerald-200'
                                : 'border-slate-200/70 bg-white/50 text-slate-500 dark:border-white/10 dark:bg-slate-900/40 dark:text-slate-400'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span>{stage.label}</span>
                            {isDone ? (
                              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                            ) : isCurrent ? (
                              <span className="font-mono text-[10px] text-[#1B3B5A] dark:text-sky-300">
                                Aktiv
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-0.5 text-[11px] font-normal opacity-80">
                            {stage.detail}
                          </p>
                        </li>
                      );
                    })}
                  </ol>

                  {latestJournalEntry && (
                    <div
                      data-testid="journal-ready-callout"
                      className="mt-4 rounded-xl border border-emerald-300/80 bg-emerald-50/90 p-3.5 text-xs dark:border-emerald-500/30 dark:bg-emerald-950/50"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-emerald-950 dark:text-emerald-200">
                          Version {activeJob.versionLabel} in deinem Journal gespeichert
                        </span>
                        <span className="font-mono text-[11px] text-emerald-800 dark:text-emerald-300">
                          {activeJob.savedToCloud ? 'Cloud-Journal synchronisiert' : 'Lokal im Journal bereit'}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-emerald-900/90 dark:text-emerald-200/90">
                        {latestJournalEntry.fillerWordsRemoved} Füllwörter/Formulierungen gestrafft ·{' '}
                        {latestJournalEntry.typographyFixes} Typografie-Korrekturen angewendet.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Link
                          href={`/journal?entry=${encodeURIComponent(activeJob.journalEntryId)}`}
                          data-testid="open-in-journal-link"
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#1B3B5A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132B42] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
                        >
                          <BookMarked className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Im Journal öffnen &amp; alle Formate laden</span>
                        </Link>
                        <button
                          type="button"
                          data-testid="quick-download-journal-btn"
                          onClick={() => {
                            const exported = buildJournalExport(
                              latestJournalEntry,
                              activeJob.preferredFormat,
                              { includeReport: true }
                            );
                            triggerBrowserDownload(exported);
                          }}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-emerald-700/30 bg-white px-3 py-2 text-xs font-semibold text-emerald-950 transition-colors hover:bg-emerald-100 dark:border-emerald-400/30 dark:bg-slate-900 dark:text-emerald-200 dark:hover:bg-emerald-950"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            Direkt als .{activeJob.preferredFormat} laden
                          </span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </aside>
          </div>
        </div>

        {/* =====================================================================
            SEKTION D: FIXPREIS-PAKETWELTEN FÜR DIREKTBUCHER (A-B-C-ANSICHT)
           ===================================================================== */}
        <div className="mt-20" data-testid="section-d-package-worlds">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-semibold text-[#1B3B5A] dark:text-sky-300">
                Direktbucher-Komplettpakete · 3 Zielgruppen-Welten
              </p>
              <h3 className="mt-1 font-serif text-2xl font-semibold text-slate-950 sm:text-3xl dark:text-slate-50">
                Fertige Komplettpakete nach Buchphase
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Du möchtest nicht einzeln kombinieren? Wähle deine aktuelle
                Buchphase – jede Paketwelt passt Umfang, Bearbeitungszeit und
                Tonalität exakt an dein Projekt an.
              </p>
            </div>

            {/* 3-Wege-Umschalter */}
            <div
              role="tablist"
              aria-label="Fertige Komplettpakete nach Buchphase"
              className="inline-flex flex-wrap gap-1.5 rounded-xl border border-slate-300/80 bg-slate-200/70 p-1.5 dark:border-white/15 dark:bg-slate-900"
            >
              {PACKAGE_WORLDS.map((world) => {
                const selected = world.id === activeWorldId;
                return (
                  <button
                    key={world.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    data-testid={`world-tab-${world.id}`}
                    onClick={() => {
                      setActiveWorldId(world.id);
                      setWorldBookingNotice(null);
                    }}
                    className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap ${
                      selected
                        ? 'bg-[#1B3B5A] text-white shadow-xs dark:bg-slate-100 dark:text-slate-950'
                        : 'text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {world.tabLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {worldBookingNotice && (
            <div
              role="status"
              data-testid="world-booking-notice"
              className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-950 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-200"
            >
              <span>{worldBookingNotice}</span>
              <button
                type="button"
                onClick={() => setWorldBookingNotice(null)}
                aria-label="Hinweis schließen"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* WELT A: „Der 24h-Rettungsring“ (Signal-Kontrast: #111827, #84CC16, #EF4444) */}
          {activeWorld.id === 'world-a' && (
            <div
              data-testid="package-world-panel-world-a"
              className="mt-6 rounded-3xl border border-slate-800 bg-[#111827] p-6 text-slate-100 shadow-xl sm:p-10"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-6">
                <div>
                  <span className="inline-block rounded-md bg-[#84CC16] px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-slate-950">
                    24h–48h Express
                  </span>
                  <h4 className="mt-3 font-sans text-2xl font-bold uppercase tracking-wide text-white sm:text-3xl">
                    {activeWorld.headline}
                  </h4>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
                    {activeWorld.subheadline}
                  </p>
                </div>
                <div className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-2.5 text-xs text-red-200">
                  <strong className="font-semibold text-[#EF4444]">
                    Sofort-Korrektur-Fokus:
                  </strong>{' '}
                  Kein langes Warten – klare Rotstift-Markierungen für deinen
                  Einstieg.
                </div>
              </div>

              <div className="mt-8 grid gap-6 lg:grid-cols-3">
                {activeWorld.offers.map((offer) => (
                  <article
                    key={offer.id}
                    data-testid={`world-offer-${offer.id}`}
                    className="flex flex-col justify-between rounded-2xl border border-slate-700/90 bg-slate-900/90 p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-[#84CC16]">
                          {offer.turnaroundLabel}
                        </span>
                        <span className="font-mono text-slate-400">
                          {offer.scopeLabel}
                        </span>
                      </div>
                      <h5 className="mt-3 font-sans text-lg font-bold uppercase tracking-wide text-white">
                        {offer.title}
                      </h5>
                      <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#84CC16]">
                        {formatDeEuro(offer.priceEur)}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-slate-300">
                        {offer.description}
                      </p>
                    </div>

                    <div className="mt-6 space-y-2 border-t border-slate-800 pt-4">
                      <button
                        type="button"
                        data-testid={`world-offer-wallet-btn-${offer.id}`}
                        onClick={() => handleBookFixedOfferWithWallet(offer)}
                        className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#84CC16] px-4 py-2.5 text-xs font-bold text-slate-950 transition-colors hover:bg-lime-400"
                      >
                        {offer.ctaLabel}
                      </button>
                      <button
                        type="button"
                        data-testid={`world-offer-stripe-btn-${offer.id}`}
                        onClick={() =>
                          openStripeCheckout({
                            kind: 'fixed_world_offer',
                            offerId: offer.id,
                            locale,
                            returnPath: '/',
                          })
                        }
                        className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 text-xs font-medium text-slate-300 hover:text-[#84CC16]"
                      >
                        <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Direkt per Stripe buchen</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* WELT B: „Die Handwerks-Werkstatt“ (Editorial Craft: #FAF7F2, #0F4C5C, #D97706 + Vorher/Nachher-Textkarte) */}
          {activeWorld.id === 'world-b' && (
            <div
              data-testid="package-world-panel-world-b"
              className="mt-6 rounded-3xl border-2 border-[#0F4C5C]/30 bg-[#FAF7F2] p-6 text-[#0F4C5C] shadow-xl sm:p-10"
            >
              <div className="grid gap-6 border-b border-[#0F4C5C]/20 pb-6 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-7">
                  <span className="inline-block rounded-md bg-[#D97706]/15 px-2.5 py-1 font-mono text-xs font-semibold text-[#D97706]">
                    {activeWorld.worldBadge}
                  </span>
                  <h4 className="mt-3 font-serif text-2xl font-semibold text-[#0F4C5C] sm:text-3xl">
                    {activeWorld.headline}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[#0F4C5C]/85">
                    {activeWorld.subheadline}
                  </p>
                </div>

                {/* Visuelles Element: Vorher-/Nachher-Textkarte */}
                <div
                  data-testid="world-b-before-after-card"
                  className="rounded-2xl border border-[#0F4C5C]/25 bg-white p-4 text-xs shadow-xs lg:col-span-5"
                >
                  <p className="font-mono text-[11px] font-semibold text-[#D97706]">
                    Vorher-/Nachher-Manuskriptprobe (Dialog & Subtext)
                  </p>
                  <div className="mt-2 space-y-2">
                    <div className="rounded-lg bg-rose-50/90 p-2.5 text-slate-700">
                      <span className="font-semibold text-rose-800">
                        Vorher:
                      </span>{' '}
                      „Ich bin wütend, weil du das Logbuch versteckt hast“,
                      erklärte Viktor laut.
                    </div>
                    <div className="rounded-lg bg-emerald-50/90 p-2.5 text-slate-900">
                      <span className="font-semibold text-[#0F4C5C]">
                        Nachher:
                      </span>{' '}
                      Viktor schob den Messingzirkel über die Tischkante, bis er
                      kippte. „Seit wann schließt du Schubladen ab?“
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 grid gap-6 lg:grid-cols-3">
                {activeWorld.offers.map((offer) => (
                  <article
                    key={offer.id}
                    data-testid={`world-offer-${offer.id}`}
                    className="flex flex-col justify-between rounded-2xl border border-[#0F4C5C]/25 bg-white p-6 shadow-xs"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-[#D97706]">
                          {offer.turnaroundLabel}
                        </span>
                        <span className="font-mono text-[#0F4C5C]/70">
                          {offer.scopeLabel}
                        </span>
                      </div>
                      <h5 className="mt-3 font-serif text-xl font-semibold text-[#0F4C5C]">
                        {offer.title}
                      </h5>
                      <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#D97706]">
                        {formatDeEuro(offer.priceEur)}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-slate-700">
                        {offer.description}
                      </p>
                    </div>

                    <div className="mt-6 space-y-2 border-t border-[#0F4C5C]/15 pt-4">
                      <button
                        type="button"
                        data-testid={`world-offer-wallet-btn-${offer.id}`}
                        onClick={() => handleBookFixedOfferWithWallet(offer)}
                        className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#0F4C5C] px-3 py-2.5 text-center text-xs font-semibold text-white transition-colors hover:bg-[#0B3844] sm:whitespace-nowrap"
                      >
                        {offer.ctaLabel}
                      </button>
                      <button
                        type="button"
                        data-testid={`world-offer-stripe-btn-${offer.id}`}
                        onClick={() =>
                          openStripeCheckout({
                            kind: 'fixed_world_offer',
                            offerId: offer.id,
                            locale,
                            returnPath: '/',
                          })
                        }
                        className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 text-xs font-medium text-[#0F4C5C] hover:text-[#D97706]"
                      >
                        <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Direkt per Stripe buchen</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* WELT C: „Das Boutique-Atelier“ (Schwarzes Gold-Atelier: #0B0F19 -> #062C24, #C5A46D, #F3EFE6, Souveränes „Sie“) */}
          {activeWorld.id === 'world-c' && (
            <div
              data-testid="package-world-panel-world-c"
              className="mt-6 rounded-3xl border border-[#C5A46D]/40 bg-gradient-to-br from-[#0B0F19] via-[#091C1B] to-[#062C24] p-6 text-[#F3EFE6] shadow-2xl sm:p-10"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C5A46D]/25 pb-6">
                <div>
                  <div className="inline-flex items-center gap-2 font-mono text-xs tracking-wider text-[#C5A46D]">
                    <Gem className="h-4 w-4" aria-hidden="true" />
                    <span>{activeWorld.worldBadge}</span>
                  </div>
                  <h4 className="mt-3 font-serif text-2xl font-semibold tracking-tight text-[#F3EFE6] sm:text-3xl">
                    {activeWorld.headline}
                  </h4>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#F3EFE6]/80">
                    {activeWorld.subheadline}
                  </p>
                </div>
                <div className="rounded-xl border border-[#C5A46D]/35 bg-[#0B0F19]/70 px-4 py-3 text-xs text-[#F3EFE6]/90">
                  <span className="block font-serif font-semibold text-[#C5A46D]">
                    Diskretion & Urheberschutz
                  </span>
                  <span>
                    Vertrauliche Bearbeitung Ihres Gesamtwerks inkl.
                    Audio-Master.
                  </span>
                </div>
              </div>

              <div className="mt-8 grid gap-6 lg:grid-cols-3">
                {activeWorld.offers.map((offer) => (
                  <article
                    key={offer.id}
                    data-testid={`world-offer-${offer.id}`}
                    className="flex flex-col justify-between rounded-2xl border border-[#C5A46D]/35 bg-[#0B0F19]/80 p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-[#C5A46D]">
                          {offer.turnaroundLabel}
                        </span>
                        <span className="font-mono text-[#F3EFE6]/70">
                          {offer.scopeLabel}
                        </span>
                      </div>
                      <h5 className="mt-3 font-serif text-xl font-semibold text-[#F3EFE6]">
                        {offer.title}
                      </h5>
                      <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#C5A46D]">
                        {formatDeEuro(offer.priceEur)}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[#F3EFE6]/85">
                        {offer.description}
                      </p>
                    </div>

                    <div className="mt-6 space-y-2 border-t border-[#C5A46D]/20 pt-4">
                      <button
                        type="button"
                        data-testid={`world-offer-wallet-btn-${offer.id}`}
                        onClick={() => handleBookFixedOfferWithWallet(offer)}
                        className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#C5A46D] px-3 py-2.5 text-center text-xs font-semibold text-[#0B0F19] transition-colors hover:bg-[#d4b682] sm:whitespace-nowrap"
                      >
                        {offer.ctaLabel}
                      </button>
                      <button
                        type="button"
                        data-testid={`world-offer-stripe-btn-${offer.id}`}
                        onClick={() =>
                          openStripeCheckout({
                            kind: 'fixed_world_offer',
                            offerId: offer.id,
                            locale,
                            returnPath: '/',
                          })
                        }
                        className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 text-xs font-medium text-[#F3EFE6]/80 hover:text-[#C5A46D]"
                      >
                        <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Direkt per Stripe beauftragen</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            {PRICING_CONFIG.taxNotice}
          </p>
        </div>
      </div>

      {/* =====================================================================
          MODAL 1: „FEHLENDE CREDITS JETZT AUFLADEN“-MODAL
         ===================================================================== */}
      {walletTopUpModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="missing-credits-modal-title"
          data-testid="missing-credits-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeWalletTopUpModal();
          }}
        >
          <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 pb-4 dark:border-white/10">
              <div>
                <p className="font-mono text-xs font-semibold text-[#1B3B5A] dark:text-sky-300">
                  Prepaid-Wallet aufladen
                </p>
                <h3
                  id="missing-credits-modal-title"
                  className="mt-1 font-serif text-2xl font-semibold text-slate-950 dark:text-slate-50"
                >
                  {walletDeficitCredits > 0
                    ? `Dir fehlen noch ${formatDeCredits(walletDeficitCredits)} Credits (${formatDeEuro(creditsToEuro(walletDeficitCredits))})`
                    : 'Guthaben-Paket für dein Lektorats-Wallet wählen'}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeWalletTopUpModal}
                aria-label="Auflade-Dialog schließen"
                data-testid="close-missing-credits-modal-btn"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 rounded-xl bg-slate-100/80 p-3.5 text-xs text-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
              <div className="flex items-center justify-between">
                <span>Aktuelles Wallet-Guthaben:</span>
                <span className="font-mono font-semibold tabular-nums">
                  {formatDeCredits(walletCredits)} Credits (
                  {formatDeEuro(creditsToEuro(walletCredits))})
                </span>
              </div>
              {walletDeficitCredits > 0 && (
                <div className="mt-1 flex items-center justify-between font-semibold text-rose-700 dark:text-rose-400">
                  <span>Benötigter Differenzbetrag:</span>
                  <span className="font-mono tabular-nums">
                    + {formatDeCredits(walletDeficitCredits)} Credits (
                    {formatDeEuro(creditsToEuro(walletDeficitCredits))})
                  </span>
                </div>
              )}
            </div>

            <div className="mt-4 space-y-3">
              {CREDIT_PACKAGES.map((pkg) => {
                const isRecommended = pkg.id === recommendedDeficitPackage.id;
                return (
                  <div
                    key={pkg.id}
                    className={`flex flex-col justify-between gap-3 rounded-xl border p-4 sm:flex-row sm:items-center ${
                      isRecommended
                        ? 'border-[#1B3B5A] bg-sky-50/50 dark:border-sky-400 dark:bg-sky-950/30'
                        : 'border-slate-200 dark:border-white/10'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-serif text-base font-semibold text-slate-950 dark:text-slate-50">
                          {pkg.numberLabel}: „{pkg.title}“ — {pkg.priceEur} €
                        </span>
                        {isRecommended && (
                          <span className="font-mono text-[11px] font-semibold text-[#1B3B5A] dark:text-sky-300">
                            · Empfohlen
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 font-mono text-xs text-slate-600 dark:text-slate-400">
                        Gutschrift: {formatDeCredits(pkg.credits)} Credits (
                        {formatDeEuro(pkg.serviceValueEur)} Leistungswert)
                      </p>
                    </div>
                    <button
                      type="button"
                      data-testid={`modal-topup-btn-${pkg.id}`}
                      onClick={() => handleTopUpPackage(pkg.id)}
                      className="inline-flex min-h-[42px] shrink-0 items-center justify-center rounded-lg bg-[#1B3B5A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132B42] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
                    >
                      {pkg.ctaLabel}
                    </button>
                  </div>
                );
              })}
            </div>

            <p className="mt-4 text-[11px] text-slate-500 dark:text-slate-400">
              {PRICING_CONFIG.taxNotice}
            </p>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: SEKTION C — KONFIGURATIONS-DIALOG VOR DEM START („LABER-SCHUTZ“)
         ===================================================================== */}
      {configDialogOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="laber-schutz-dialog-title"
          data-testid="laber-schutz-config-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfigDialogOpen(false);
          }}
        >
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 pb-4 dark:border-white/10">
              <div>
                <p className="font-mono text-xs font-semibold text-[#1B3B5A] dark:text-sky-300">
                  Präzisions-Briefing statt offenem Chat
                </p>
                <h3
                  id="laber-schutz-dialog-title"
                  className="mt-1 font-serif text-2xl font-semibold text-slate-950 dark:text-slate-50"
                >
                   Pflichtangaben vor dem Start deiner Analyse
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  {summary.wordCount.toLocaleString('de-DE')} Wörter (
                  {summary.normPages} Normseiten) ·{' '}
                  {summary.selectedSkills.length} ausgewählte Lösung(en) ·{' '}
                  {formatDeCredits(summary.finalCredits)} Credits (
                  {formatDeEuro(summary.finalEur)})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConfigDialogOpen(false)}
                aria-label="Konfigurations-Dialog schließen"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={handleConfirmAndStartAnalysis}
              noValidate
              className="mt-5 space-y-5"
            >
              {/* 1. Textart (Pflicht-Auswahl) */}
              <fieldset>
                <legend className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  1. Textart (Pflicht-Auswahl) *
                </legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {MANUSCRIPT_TEXT_TYPES.map((typeOption) => {
                    const selected = textType === typeOption.id;
                    return (
                      <button
                        key={typeOption.id}
                        type="button"
                        data-testid={`config-texttype-${typeOption.id}`}
                        onClick={() => setTextType(typeOption.id)}
                        className={`min-h-[42px] rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                          selected
                            ? 'border-[#1B3B5A] bg-[#1B3B5A] text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-950'
                            : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-white/15 dark:bg-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {typeOption.label}
                      </button>
                    );
                  })}
                </div>
                {configErrors.textType && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {configErrors.textType}
                  </p>
                )}
              </fieldset>

              {/* 2. Gewünschte Eingriffstiefe (Pflicht-Auswahl) */}
              <fieldset>
                <legend className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  2. Gewünschte Eingriffstiefe (Pflicht-Auswahl) *
                </legend>
                <div className="mt-2 space-y-2">
                  {INTERVENTION_DEPTHS.map((depthOption) => {
                    const selected = interventionDepth === depthOption.id;
                    return (
                      <label
                        key={depthOption.id}
                        htmlFor={`depth-${depthOption.id}`}
                        className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-xs transition-colors ${
                          selected
                            ? 'border-[#1B3B5A] bg-sky-50/70 font-semibold text-slate-950 dark:border-sky-400 dark:bg-sky-950/40 dark:text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-slate-800/70 dark:text-slate-300'
                        }`}
                      >
                        <input
                          id={`depth-${depthOption.id}`}
                          data-testid={`config-depth-${depthOption.id}`}
                          type="radio"
                          name="interventionDepth"
                          checked={selected}
                          onChange={() => setInterventionDepth(depthOption.id)}
                          className="mt-0.5 h-4 w-4 text-[#1B3B5A]"
                        />
                        <span>{depthOption.label}</span>
                      </label>
                    );
                  })}
                </div>
                {configErrors.interventionDepth && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {configErrors.interventionDepth}
                  </p>
                )}
              </fieldset>

              {/* 3. Optionaler Fokus-Wunsch (Kurztext, max. 300 Zeichen) */}
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="config-focus-wish"
                    className="text-xs font-semibold text-slate-900 dark:text-slate-100"
                  >
                    3. Optionaler Fokus-Wunsch (max. 300 Zeichen)
                  </label>
                  <span className="font-mono text-[11px] tabular-nums text-slate-500">
                    {focusWish.length} / 300
                  </span>
                </div>
                <textarea
                  id="config-focus-wish"
                  data-testid="config-focus-wish-input"
                  rows={2}
                  maxLength={300}
                  value={focusWish}
                  onChange={(e) => setFocusWish(e.target.value)}
                  placeholder="z. B. gewünschte Zielperspektive beim A/B-Test oder bestimmte Hauptfigur …"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1B3B5A] focus:outline-none dark:border-white/15 dark:bg-slate-800 dark:text-slate-100"
                />
                {configErrors.focusWish && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {configErrors.focusWish}
                  </p>
                )}
              </div>

              {/* 4. Bevorzugtes Ausgabeformat für dein Journal */}
              <fieldset>
                <legend className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  4. Bevorzugtes Download-Format im Journal (jederzeit wechselbar)
                </legend>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {JOURNAL_EXPORT_FORMATS.map((fmt) => {
                    const selected = preferredFormat === fmt.id;
                    return (
                      <button
                        key={fmt.id}
                        type="button"
                        data-testid={`config-format-${fmt.id}`}
                        onClick={() => setPreferredFormat(fmt.id)}
                        className={`min-h-[40px] rounded-lg border px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
                          selected
                            ? 'border-[#1B3B5A] bg-[#1B3B5A] text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-950'
                            : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-white/15 dark:bg-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {fmt.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* 5. E-Mail-Adresse für die Ergebnis-Zustellung (Pflichtfeld) */}
              <div>
                <label
                  htmlFor="config-delivery-email"
                  className="block text-xs font-semibold text-slate-900 dark:text-slate-100"
                >
                  5. E-Mail-Adresse für die Ergebnis-Benachrichtigung *
                </label>
                <div className="relative mt-1.5">
                  <Mail
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="config-delivery-email"
                    data-testid="config-email-input"
                    type="email"
                    required
                    value={deliveryEmail}
                    onChange={(e) => setDeliveryEmail(e.target.value)}
                    placeholder="autor@beispiel.de"
                    className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-xs text-slate-900 focus:border-[#1B3B5A] focus:outline-none dark:border-white/15 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
                {configErrors.email && (
                  <p
                    data-testid="config-email-error"
                    className="mt-1 text-xs font-medium text-rose-600"
                  >
                    {configErrors.email}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2 border-t border-slate-200/80 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
                <span className="font-mono text-xs text-slate-600 dark:text-slate-300">
                  Abbuchung: {formatDeCredits(summary.finalCredits)} Credits (
                  {formatDeEuro(summary.finalEur)})
                </span>
                <button
                  type="submit"
                  data-testid="config-submit-start-btn"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#1B3B5A] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#132B42] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>
                    Jetzt verbindlich starten ({formatDeCredits(summary.finalCredits)}{' '}
                    Credits)
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
