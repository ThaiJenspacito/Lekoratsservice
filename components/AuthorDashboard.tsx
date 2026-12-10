'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Edit3,
  FileText,
  FolderKanban,
  Lock,
  LogIn,
  LogOut,
  Plus,
  Receipt,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import {
  computeDashboardSummary,
  estimateServiceOrderAmountEur,
  formatIsoDatePlusDays,
  generateOrderNumber,
  generateSafeDocId,
  getNextManuscriptStatus,
  getProgressForStatus,
  MANUSCRIPT_STAGES,
  validateManuscriptForm,
  type ManuscriptFormInput,
  type ManuscriptRecord,
  type ManuscriptServiceTier,
  type ManuscriptStatus,
  type PaymentChannel,
  type ServiceOrderRecord,
} from '@/lib/dashboard';
import {
  db,
  handleFirestoreError,
  OperationType,
} from '@/lib/firebase';
import type { BookCategoryId, InquiryServiceId, ManuscriptLanguage } from '@/lib/i18n/types';
import { useFirebase } from './FirebaseProvider';
import { JournalWorkspace } from './JournalWorkspace';
import { useApp } from './Providers';

type DashboardTab = 'overview' | 'manuscripts' | 'journal' | 'orders';

const GENRE_OPTIONS: BookCategoryId[] = [
  'belletristik',
  'sachbuch',
  'ratgeber',
  'kurzgeschichten',
  'malbuecher',
  'comics',
];

const MANUSCRIPT_SERVICE_OPTIONS: ManuscriptServiceTier[] = [
  'basic',
  'standard',
  'premium',
  'cover',
  'audiobook',
];

function timestampToIso(val: unknown): string | undefined {
  if (!val || typeof val !== 'object') return undefined;
  const maybeTs = val as Partial<Timestamp>;
  if (typeof maybeTs.toDate === 'function') {
    return maybeTs.toDate().toISOString();
  }
  return undefined;
}

function createDefaultForm(): ManuscriptFormInput {
  return {
    title: '',
    genre: 'belletristik',
    language: 'en',
    serviceTier: 'standard',
    wordCount: 35000,
    draftVersion: 'v1.0',
    fileName: '',
    notes: '',
    ndaRequested: true,
    targetDeliveryDate: formatIsoDatePlusDays(21),
  };
}

export function AuthorDashboard() {
  const { locale, t, openStripeCheckout } = useApp();
  const {
    user,
    authReady,
    signingIn,
    authError,
    signInWithGoogle,
    signOutUser,
    ensureUserProfile,
  } = useFirebase();

  const d = t.dashboard;

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [rawManuscripts, setRawManuscripts] = useState<ManuscriptRecord[]>([]);
  const [rawOrders, setRawOrders] = useState<ServiceOrderRecord[]>([]);
  const [loadedForUid, setLoadedForUid] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [seedingSample, setSeedingSample] = useState(false);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  // Add/Edit Manuscript Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingManuscript, setEditingManuscript] =
    useState<ManuscriptRecord | null>(null);
  const [formState, setFormState] = useState<ManuscriptFormInput>(
    createDefaultForm
  );
  const [createInitialOrder, setCreateInitialOrder] = useState(true);
  const [paymentChannel, setPaymentChannel] =
    useState<PaymentChannel>('direct_invoice');
  const [formErrors, setFormErrors] = useState<
    Partial<Record<'title' | 'wordCount' | 'fileName' | 'targetDeliveryDate', string>>
  >({});
  const [savingForm, setSavingForm] = useState(false);

  // Quick Order Modal State (for existing manuscript)
  const [orderModalManuscript, setOrderModalManuscript] =
    useState<ManuscriptRecord | null>(null);
  const [orderServiceTier, setOrderServiceTier] =
    useState<ManuscriptServiceTier>('standard');
  const [orderChannel, setOrderChannel] =
    useState<PaymentChannel>('direct_invoice');
  const [savingOrder, setSavingOrder] = useState(false);

  if (fatalError) {
    throw fatalError;
  }

  const uid = user?.uid ?? null;
  const emailVerified = Boolean(user?.emailVerified);
  const isWorkspaceActive = Boolean(authReady && uid && emailVerified);

  useEffect(() => {
    if (!isWorkspaceActive || !uid) {
      return;
    }

    let cancelled = false;

    ensureUserProfile(locale).catch((err) => {
      if (!cancelled) {
        setFatalError(err instanceof Error ? err : new Error(String(err)));
      }
    });

    const manuscriptsPath = `users/${uid}/manuscripts`;
    const ordersPath = `users/${uid}/orders`;

    const manuscriptsQuery = query(
      collection(db, 'users', uid, 'manuscripts'),
      where('ownerId', '==', uid)
    );
    const ordersQuery = query(
      collection(db, 'users', uid, 'orders'),
      where('ownerId', '==', uid)
    );

    const unsubManuscripts = onSnapshot(
      manuscriptsQuery,
      (snapshot) => {
        if (cancelled) return;
        const rows: ManuscriptRecord[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            ownerId: String(data.ownerId ?? uid),
            title: String(data.title ?? ''),
            genre: (data.genre as BookCategoryId) || 'belletristik',
            language: (data.language as ManuscriptLanguage) || 'en',
            serviceTier:
              (data.serviceTier as ManuscriptServiceTier) || 'standard',
            wordCount: Number(data.wordCount ?? 0),
            status: (data.status as ManuscriptStatus) || 'submitted',
            progressPercent: Number(data.progressPercent ?? 15),
            draftVersion: String(data.draftVersion ?? 'v1.0'),
            fileName: String(data.fileName ?? ''),
            notes: String(data.notes ?? ''),
            ndaRequested: Boolean(data.ndaRequested),
            targetDeliveryDate: String(data.targetDeliveryDate ?? ''),
            createdAtIso: timestampToIso(data.createdAt),
            updatedAtIso: timestampToIso(data.updatedAt),
          };
        });
        rows.sort((a, b) =>
          (b.updatedAtIso || b.createdAtIso || '').localeCompare(
            a.updatedAtIso || a.createdAtIso || ''
          )
        );
        setRawManuscripts(rows);
        setLoadedForUid(uid);
      },
      (error) => {
        if (cancelled) return;
        try {
          handleFirestoreError(error, OperationType.LIST, manuscriptsPath);
        } catch (wrapped) {
          setFatalError(
            wrapped instanceof Error ? wrapped : new Error(String(wrapped))
          );
        }
      }
    );

    const unsubOrders = onSnapshot(
      ordersQuery,
      (snapshot) => {
        if (cancelled) return;
        const rows: ServiceOrderRecord[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            ownerId: String(data.ownerId ?? uid),
            orderNumber: String(data.orderNumber ?? ''),
            manuscriptId: String(data.manuscriptId ?? ''),
            manuscriptTitle: String(data.manuscriptTitle ?? ''),
            serviceTier: (data.serviceTier as InquiryServiceId) || 'standard',
            wordCount: Number(data.wordCount ?? 0),
            amountEur: Number(data.amountEur ?? 0),
            currency: 'EUR',
            status: (data.status as ServiceOrderRecord['status']) || 'pending',
            paymentChannel:
              (data.paymentChannel as PaymentChannel) || 'direct_invoice',
            estimatedDeliveryDate: String(data.estimatedDeliveryDate ?? ''),
            createdAtIso: timestampToIso(data.createdAt),
            updatedAtIso: timestampToIso(data.updatedAt),
          };
        });
        rows.sort((a, b) =>
          (b.createdAtIso || '').localeCompare(a.createdAtIso || '')
        );
        setRawOrders(rows);
      },
      (error) => {
        if (cancelled) return;
        try {
          handleFirestoreError(error, OperationType.LIST, ordersPath);
        } catch (wrapped) {
          setFatalError(
            wrapped instanceof Error ? wrapped : new Error(String(wrapped))
          );
        }
      }
    );

    return () => {
      cancelled = true;
      unsubManuscripts();
      unsubOrders();
    };
  }, [isWorkspaceActive, uid, locale, ensureUserProfile]);

  const manuscripts = useMemo(
    () => (isWorkspaceActive ? rawManuscripts : []),
    [isWorkspaceActive, rawManuscripts]
  );
  const orders = useMemo(
    () => (isWorkspaceActive ? rawOrders : []),
    [isWorkspaceActive, rawOrders]
  );
  const loadingData = isWorkspaceActive && loadedForUid !== uid;

  const summary = useMemo(
    () => computeDashboardSummary(manuscripts, orders),
    [manuscripts, orders]
  );

  const getServiceLabel = (tier: InquiryServiceId): string => {
    if (tier === 'basic' || tier === 'standard' || tier === 'premium') {
      return t.services.tiers[tier].name;
    }
    if (tier === 'cover') return t.services.coverDesign.name;
    if (tier === 'course') return t.services.courses.name;
    return t.services.audiobooks.name;
  };

  const openAddModal = () => {
    setEditingManuscript(null);
    setFormState(createDefaultForm());
    setCreateInitialOrder(true);
    setPaymentChannel('direct_invoice');
    setFormErrors({});
    setModalOpen(true);
  };

  const openEditModal = (ms: ManuscriptRecord) => {
    setEditingManuscript(ms);
    setFormState({
      title: ms.title,
      genre: ms.genre,
      language: ms.language,
      serviceTier: ms.serviceTier,
      wordCount: ms.wordCount,
      draftVersion: ms.draftVersion,
      fileName: ms.fileName,
      notes: ms.notes,
      ndaRequested: ms.ndaRequested,
      targetDeliveryDate: ms.targetDeliveryDate,
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const handleSaveManuscript = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!uid || !emailVerified) return;

    const validation = validateManuscriptForm(formState);
    if (!validation.valid || !validation.payload) {
      setFormErrors(validation.errors);
      return;
    }

    setSavingForm(true);
    setFormErrors({});

    try {
      await ensureUserProfile(locale);
      const payload = validation.payload;

      if (editingManuscript) {
        const msPath = `users/${uid}/manuscripts/${editingManuscript.id}`;
        try {
          await updateDoc(doc(db, 'users', uid, 'manuscripts', editingManuscript.id), {
            title: payload.title,
            genre: payload.genre,
            language: payload.language,
            serviceTier: payload.serviceTier,
            wordCount: payload.wordCount,
            draftVersion: payload.draftVersion,
            fileName: payload.fileName,
            notes: payload.notes,
            ndaRequested: payload.ndaRequested,
            targetDeliveryDate: payload.targetDeliveryDate,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, msPath);
        }
      } else {
        const manuscriptId = generateSafeDocId('ms');
        const msRef = doc(db, 'users', uid, 'manuscripts', manuscriptId);
        const batch = writeBatch(db);

        batch.set(msRef, {
          ownerId: uid,
          title: payload.title,
          genre: payload.genre,
          language: payload.language,
          serviceTier: payload.serviceTier,
          wordCount: payload.wordCount,
          status: 'submitted',
          progressPercent: getProgressForStatus('submitted'),
          draftVersion: payload.draftVersion,
          fileName: payload.fileName,
          notes: payload.notes,
          ndaRequested: payload.ndaRequested,
          targetDeliveryDate: payload.targetDeliveryDate,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        if (createInitialOrder) {
          const orderId = generateSafeDocId('ord');
          const orderRef = doc(db, 'users', uid, 'orders', orderId);
          const estimate = estimateServiceOrderAmountEur(
            payload.serviceTier,
            payload.wordCount
          );

          batch.set(orderRef, {
            ownerId: uid,
            orderNumber: generateOrderNumber(),
            manuscriptId,
            manuscriptTitle: payload.title,
            serviceTier: payload.serviceTier,
            wordCount: payload.wordCount,
            amountEur: estimate.amountEur,
            currency: 'EUR',
            status: 'pending',
            paymentChannel,
            estimatedDeliveryDate: payload.targetDeliveryDate,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        try {
          await batch.commit();
        } catch (error) {
          handleFirestoreError(
            error,
            OperationType.CREATE,
            `users/${uid}/manuscripts/${manuscriptId}`
          );
        }
      }

      setModalOpen(false);
      setEditingManuscript(null);
    } catch (err) {
      setFatalError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setSavingForm(false);
    }
  };

  const handleAdvanceStage = async (ms: ManuscriptRecord) => {
    if (!uid || !emailVerified) return;
    const nextStatus = getNextManuscriptStatus(ms.status);
    if (!nextStatus) return;

    setBusyId(ms.id);
    const msPath = `users/${uid}/manuscripts/${ms.id}`;
    try {
      await updateDoc(doc(db, 'users', uid, 'manuscripts', ms.id), {
        status: nextStatus,
        progressPercent: getProgressForStatus(nextStatus),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, msPath);
      } catch (wrapped) {
        setFatalError(
          wrapped instanceof Error ? wrapped : new Error(String(wrapped))
        );
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteManuscript = async (ms: ManuscriptRecord) => {
    if (!uid || !emailVerified || ms.status !== 'submitted') return;
    setBusyId(ms.id);
    const msPath = `users/${uid}/manuscripts/${ms.id}`;
    try {
      await deleteDoc(doc(db, 'users', uid, 'manuscripts', ms.id));
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, msPath);
      } catch (wrapped) {
        setFatalError(
          wrapped instanceof Error ? wrapped : new Error(String(wrapped))
        );
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateServiceOrder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!uid || !emailVerified || !orderModalManuscript) return;

    setSavingOrder(true);
    const orderId = generateSafeDocId('ord');
    const orderPath = `users/${uid}/orders/${orderId}`;

    try {
      await ensureUserProfile(locale);
      const estimate = estimateServiceOrderAmountEur(
        orderServiceTier,
        orderModalManuscript.wordCount
      );

      await setDoc(doc(db, 'users', uid, 'orders', orderId), {
        ownerId: uid,
        orderNumber: generateOrderNumber(),
        manuscriptId: orderModalManuscript.id,
        manuscriptTitle: orderModalManuscript.title,
        serviceTier: orderServiceTier,
        wordCount: orderModalManuscript.wordCount,
        amountEur: estimate.amountEur,
        currency: 'EUR',
        status: 'pending',
        paymentChannel: orderChannel,
        estimatedDeliveryDate: formatIsoDatePlusDays(estimate.estimatedDays),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setOrderModalManuscript(null);
      setActiveTab('orders');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, orderPath);
      } catch (wrapped) {
        setFatalError(
          wrapped instanceof Error ? wrapped : new Error(String(wrapped))
        );
      }
    } finally {
      setSavingOrder(false);
    }
  };

  const handleOrderStatusAction = async (
    order: ServiceOrderRecord,
    nextStatus: 'cancelled' | 'delivered'
  ) => {
    if (!uid || !emailVerified) return;
    setBusyId(order.id);
    const orderPath = `users/${uid}/orders/${order.id}`;
    try {
      await updateDoc(doc(db, 'users', uid, 'orders', order.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, orderPath);
      } catch (wrapped) {
        setFatalError(
          wrapped instanceof Error ? wrapped : new Error(String(wrapped))
        );
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleLoadSampleWorkspace = async () => {
    if (!uid || !emailVerified) return;
    setSeedingSample(true);
    try {
      await ensureUserProfile(locale);
      const ms1Id = generateSafeDocId('ms');
      const ms2Id = generateSafeDocId('ms');
      const ord1Id = generateSafeDocId('ord');
      const ord2Id = generateSafeDocId('ord');

      const batch = writeBatch(db);

      batch.set(doc(db, 'users', uid, 'manuscripts', ms1Id), {
        ownerId: uid,
        title:
          locale === 'de'
            ? 'Winterlicht über der Alster'
            : 'Winter Light Over the Alster',
        genre: 'belletristik',
        language: locale === 'de' ? 'de' : 'en',
        serviceTier: 'standard',
        wordCount: 54000,
        status: 'editing',
        progressPercent: getProgressForStatus('editing'),
        draftVersion: 'v2.1',
        fileName: 'winter_light_alster_v2.1.docx',
        notes:
          locale === 'de'
            ? 'Fokus auf Dialogrhythmus in Kapitel 5–11 sowie konsistente Zeitformen.'
            : 'Focus on dialogue cadence in Chapters 5–11 and consistent tense transitions.',
        ndaRequested: true,
        targetDeliveryDate: formatIsoDatePlusDays(12),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.set(doc(db, 'users', uid, 'manuscripts', ms2Id), {
        ownerId: uid,
        title:
          locale === 'de'
            ? 'Kleine Waldpfade — Pädagogisches Malbuch'
            : 'Little Woodland Trails — Educational Coloring Book',
        genre: 'malbuecher',
        language: locale === 'de' ? 'de' : 'en',
        serviceTier: 'cover',
        wordCount: 4200,
        status: 'revision_ready',
        progressPercent: getProgressForStatus('revision_ready'),
        draftVersion: 'v1.4',
        fileName: 'woodland_trails_print_layout_v1.4.pdf',
        notes:
          locale === 'de'
            ? 'Druckfertiges Print- & E-Book-Cover plus pädagogische Begleittexte.'
            : 'Press-ready Print & E-Book wraparound jacket plus educational activity prompts.',
        ndaRequested: true,
        targetDeliveryDate: formatIsoDatePlusDays(5),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.set(doc(db, 'users', uid, 'orders', ord1Id), {
        ownerId: uid,
        orderNumber: generateOrderNumber(2401),
        manuscriptId: ms1Id,
        manuscriptTitle:
          locale === 'de'
            ? 'Winterlicht über der Alster'
            : 'Winter Light Over the Alster',
        serviceTier: 'standard',
        wordCount: 54000,
        amountEur: estimateServiceOrderAmountEur('standard', 54000).amountEur,
        currency: 'EUR',
        status: 'in_progress',
        paymentChannel: 'direct_invoice',
        estimatedDeliveryDate: formatIsoDatePlusDays(12),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.set(doc(db, 'users', uid, 'orders', ord2Id), {
        ownerId: uid,
        orderNumber: generateOrderNumber(2402),
        manuscriptId: ms2Id,
        manuscriptTitle:
          locale === 'de'
            ? 'Kleine Waldpfade — Pädagogisches Malbuch'
            : 'Little Woodland Trails — Educational Coloring Book',
        serviceTier: 'cover',
        wordCount: 4200,
        amountEur: 340,
        currency: 'EUR',
        status: 'delivered',
        paymentChannel: 'fiverr',
        estimatedDeliveryDate: formatIsoDatePlusDays(5),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await batch.commit();
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, `users/${uid}/manuscripts`);
      } catch (wrapped) {
        setFatalError(
          wrapped instanceof Error ? wrapped : new Error(String(wrapped))
        );
      }
    } finally {
      setSeedingSample(false);
    }
  };

  const liveFormEstimate = useMemo(
    () =>
      estimateServiceOrderAmountEur(
        formState.serviceTier,
        Number(formState.wordCount) || 1000
      ),
    [formState.serviceTier, formState.wordCount]
  );

  // Logged-out / Auth Gate View
  if (!authReady) {
    return (
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="glass-surface rounded-2xl p-8 text-center text-sm text-slate-600 dark:text-slate-300">
            {d.signingInLabel}
          </div>
        </div>
      </section>
    );
  }

  if (!user) {
    return (
      <section
        data-testid="dashboard-signin-gate"
        className="py-16 sm:py-24"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="glass-surface rounded-2xl p-6 sm:p-10">
            <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-7">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B3B5A] dark:text-sky-300">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{d.kicker}</span>
                </p>
                <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl [text-wrap:balance] dark:text-slate-50">
                  {d.signInTitle}
                </h1>
                <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                  {d.signInSubtitle}
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-200/80 bg-white/80 p-4 dark:border-white/10 dark:bg-slate-950/60">
                    <FolderKanban
                      className="h-4 w-4 text-[#1B3B5A] dark:text-sky-300"
                      aria-hidden="true"
                    />
                    <p className="mt-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {d.tabs.overview}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 bg-white/80 p-4 dark:border-white/10 dark:bg-slate-950/60">
                    <FileText
                      className="h-4 w-4 text-[#1B3B5A] dark:text-sky-300"
                      aria-hidden="true"
                    />
                    <p className="mt-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {d.tabs.manuscripts}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 bg-white/80 p-4 dark:border-white/10 dark:bg-slate-950/60">
                    <Receipt
                      className="h-4 w-4 text-[#1B3B5A] dark:text-sky-300"
                      aria-hidden="true"
                    />
                    <p className="mt-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {d.tabs.orders}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 sm:p-7 lg:col-span-5 dark:border-white/10 dark:bg-slate-950/75">
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  disabled={signingIn}
                  data-testid="dashboard-google-signin-btn"
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-lg bg-[#1B3B5A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#132B42] disabled:opacity-70 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  <span>{signingIn ? d.signingInLabel : d.signInButton}</span>
                </button>

                {authError && (
                  <p
                    role="alert"
                    className="mt-4 rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-200"
                  >
                    {authError}
                  </p>
                )}

                <div className="mt-5 flex items-start gap-2.5 border-t border-slate-200/80 pt-4 text-xs leading-relaxed text-slate-600 dark:border-white/10 dark:text-slate-400">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#1B3B5A] dark:text-sky-300"
                    aria-hidden="true"
                  />
                  <span>{d.privacyNote}</span>
                </div>

                <div className="mt-4 text-center">
                  <Link
                    href="/#calculator"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B3B5A] hover:underline dark:text-sky-300"
                  >
                    <span>{t.calculator.title}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      data-testid="author-dashboard-workspace"
      className="py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Top Workspace Header */}
        <div className="glass-surface rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#1B3B5A] dark:text-sky-300">
                {d.kicker}
              </p>
              <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-slate-50">
                {d.title}
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {d.subtitle}
              </p>
            </div>

            <div className="flex flex-col items-start gap-3 lg:items-end">
              <div className="text-xs text-slate-600 dark:text-slate-400">
                <span>{d.signedInAs} </span>
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {user.displayName || user.email}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={openAddModal}
                  disabled={!emailVerified}
                  data-testid="dashboard-add-manuscript-btn"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1B3B5A] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#132B42] disabled:opacity-60 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white whitespace-nowrap"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>{d.actions.addManuscript}</span>
                </button>
                <button
                  type="button"
                  onClick={signOutUser}
                  data-testid="dashboard-signout-btn"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white/85 px-4 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-white/20 dark:bg-slate-950/60 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{d.signOutButton}</span>
                </button>
              </div>
            </div>
          </div>

          {!emailVerified && (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-200"
            >
              {d.unverifiedWarning}
            </p>
          )}

          {/* KPI Strip */}
          <dl className="mt-7 grid grid-cols-2 gap-3 border-t border-slate-200/80 pt-6 lg:grid-cols-4 dark:border-white/10">
            <div className="rounded-xl border border-slate-200/80 bg-white/85 p-4 dark:border-white/10 dark:bg-slate-950/65">
              <dt className="text-xs text-slate-500 dark:text-slate-400">
                {d.kpis.activeProjects}
              </dt>
              <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-950 dark:text-slate-50">
                {summary.activeProjects}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white/85 p-4 dark:border-white/10 dark:bg-slate-950/65">
              <dt className="text-xs text-slate-500 dark:text-slate-400">
                {d.kpis.wordsInPipeline}
              </dt>
              <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-950 dark:text-slate-50">
                {summary.totalWordsInPipeline.toLocaleString(
                  locale === 'de' ? 'de-DE' : 'en-US'
                )}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white/85 p-4 dark:border-white/10 dark:bg-slate-950/65">
              <dt className="text-xs text-slate-500 dark:text-slate-400">
                {d.kpis.totalOrders}
              </dt>
              <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-950 dark:text-slate-50">
                {summary.totalOrderCount}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white/85 p-4 dark:border-white/10 dark:bg-slate-950/65">
              <dt className="text-xs text-slate-500 dark:text-slate-400">
                {d.kpis.totalInvested}
              </dt>
              <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-950 dark:text-slate-50">
                €{summary.totalSpendEur.toLocaleString(locale === 'de' ? 'de-DE' : 'en-US')}
              </dd>
            </div>
          </dl>

          {/* Tabs */}
          <div
            role="tablist"
            aria-label={d.title}
            className="mt-6 flex flex-wrap gap-2 border-t border-slate-200/80 pt-5 dark:border-white/10"
          >
            {(
              [
                { id: 'overview', label: d.tabs.overview, icon: FolderKanban },
                { id: 'manuscripts', label: d.tabs.manuscripts, icon: FileText },
                {
                  id: 'journal',
                  label: locale === 'de' ? 'Mein Journal' : 'My Journal',
                  icon: BookMarked,
                },
                { id: 'orders', label: d.tabs.orders, icon: Receipt },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const selected = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  data-testid={`dashboard-tab-${id}`}
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                    selected
                      ? 'border-[#1B3B5A] bg-[#1B3B5A] text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-950'
                      : 'border-slate-200 bg-white/80 text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Empty State Helper (when no manuscripts exist yet) */}
        {!loadingData && manuscripts.length === 0 && activeTab !== 'journal' && (
          <div className="glass-surface mt-6 rounded-2xl p-8 text-center">
            <BookOpen
              className="mx-auto h-8 w-8 text-[#1B3B5A] dark:text-sky-300"
              aria-hidden="true"
            />
            <h2 className="mt-3 font-serif text-2xl font-semibold text-slate-950 dark:text-slate-50">
              {d.empty.manuscriptsTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {d.empty.manuscriptsBody}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={openAddModal}
                disabled={!emailVerified}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#1B3B5A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132B42] dark:bg-slate-100 dark:text-slate-950"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{d.actions.addManuscript}</span>
              </button>
              <button
                type="button"
                onClick={handleLoadSampleWorkspace}
                disabled={seedingSample || !emailVerified}
                data-testid="dashboard-load-sample-btn"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-slate-300 bg-white/85 px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 disabled:opacity-60 dark:border-white/20 dark:bg-slate-950/60 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>
                  {seedingSample
                    ? d.actions.loadingSample
                    : d.actions.loadSampleWorkspace}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 1: Project Status Overview */}
        {activeTab === 'overview' && manuscripts.length > 0 && (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <h2 className="font-serif text-2xl font-semibold text-slate-950 dark:text-slate-50">
                {d.labels.activeTimelineHeading}
              </h2>

              {manuscripts.map((ms) => {
                const nextStatus = getNextManuscriptStatus(ms.status);
                const currentIdx = MANUSCRIPT_STAGES.indexOf(ms.status);
                return (
                  <article
                    key={ms.id}
                    data-testid="dashboard-project-card"
                    className="glass-surface rounded-2xl p-5 sm:p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-[#1B3B5A] dark:text-sky-300">
                            {t.categories[ms.genre].label}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{getServiceLabel(ms.serviceTier)}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">
                            {ms.wordCount.toLocaleString(
                              locale === 'de' ? 'de-DE' : 'en-US'
                            )}{' '}
                            {d.labels.words}
                          </span>
                        </div>
                        <h3 className="mt-1.5 font-serif text-xl font-semibold text-slate-950 dark:text-slate-50">
                          {ms.title}
                        </h3>
                      </div>

                      <span className="font-mono text-sm font-semibold tabular-nums text-[#1B3B5A] dark:text-sky-300">
                        {ms.progressPercent}% · {d.statusLabels[ms.status]}
                      </span>
                    </div>

                    {/* Visual Milestone Progress Bar */}
                    <div className="mt-4">
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-[#1B3B5A] transition-all duration-300 dark:bg-sky-400"
                          style={{ width: `${ms.progressPercent}%` }}
                        />
                      </div>
                      <div className="mt-2.5 grid grid-cols-5 gap-1 text-[11px]">
                        {MANUSCRIPT_STAGES.map((stage, idx) => (
                          <span
                            key={stage}
                            className={`truncate ${
                              idx <= currentIdx
                                ? 'font-semibold text-slate-900 dark:text-slate-100'
                                : 'text-slate-400 dark:text-slate-500'
                            }`}
                          >
                            {d.statusLabels[stage]}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-4 text-xs text-slate-600 dark:border-white/10 dark:text-slate-400">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {d.labels.targetDate}: {ms.targetDeliveryDate}
                          </span>
                        </span>
                        <span className="font-mono">
                          {d.labels.draft}: {ms.draftVersion}
                        </span>
                        {ms.ndaRequested && (
                          <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{d.labels.ndaActive}</span>
                          </span>
                        )}
                      </div>

                      {nextStatus ? (
                        <button
                          type="button"
                          onClick={() => handleAdvanceStage(ms)}
                          disabled={busyId === ms.id}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 disabled:opacity-60 dark:border-white/20 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                        >
                          <span>{d.actions.advanceStage}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{d.labels.completedLockedNote}</span>
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Side Column: Recent Service Orders */}
            <aside className="space-y-4 lg:col-span-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-semibold text-slate-950 dark:text-slate-50">
                  {d.labels.recentOrdersHeading}
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="text-xs font-semibold text-[#1B3B5A] hover:underline dark:text-sky-300"
                >
                  {d.tabs.orders} →
                </button>
              </div>

              <div className="glass-surface rounded-2xl p-5">
                {orders.length === 0 ? (
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {d.empty.ordersBody}
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-200/80 dark:divide-white/10">
                    {orders.slice(0, 4).map((ord) => (
                      <li key={ord.id} className="py-3 first:pt-0 last:pb-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                            {ord.orderNumber}
                          </span>
                          <span className="font-mono text-sm font-semibold tabular-nums text-slate-950 dark:text-slate-50">
                            €{ord.amountEur}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-xs font-medium text-slate-700 dark:text-slate-300">
                          {ord.manuscriptTitle}
                        </p>
                        <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                          <span>{getServiceLabel(ord.serviceTier)}</span>
                          <span>{d.orderStatusLabels[ord.status]}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </aside>
          </div>
        )}

        {/* TAB 2: Manage Manuscripts */}
        {activeTab === 'manuscripts' && manuscripts.length > 0 && (
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {manuscripts.map((ms) => {
              const isCompleted = ms.status === 'completed';
              return (
                <article
                  key={ms.id}
                  data-testid="dashboard-manuscript-card"
                  className="glass-surface flex flex-col justify-between rounded-2xl p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#1B3B5A] dark:text-sky-300">
                        {t.categories[ms.genre].label} · {ms.language.toUpperCase()}
                      </span>
                      <span className="font-mono font-medium text-slate-600 dark:text-slate-300">
                        {d.statusLabels[ms.status]} ({ms.progressPercent}%)
                      </span>
                    </div>

                    <h3 className="mt-2 font-serif text-xl font-semibold text-slate-950 dark:text-slate-50">
                      {ms.title}
                    </h3>

                    <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-slate-200/80 bg-white/80 p-3.5 text-xs dark:border-white/10 dark:bg-slate-950/60">
                      <div>
                        <dt className="text-slate-500 dark:text-slate-400">
                          {d.labels.service}
                        </dt>
                        <dd className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                          {getServiceLabel(ms.serviceTier)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500 dark:text-slate-400">
                          {d.form.wordCountLabel}
                        </dt>
                        <dd className="mt-0.5 font-mono font-semibold text-slate-900 dark:text-slate-100">
                          {ms.wordCount.toLocaleString(
                            locale === 'de' ? 'de-DE' : 'en-US'
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500 dark:text-slate-400">
                          {d.labels.file}
                        </dt>
                        <dd className="mt-0.5 truncate font-mono text-slate-800 dark:text-slate-200">
                          {ms.fileName}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500 dark:text-slate-400">
                          {d.labels.draft} / {d.labels.targetDate}
                        </dt>
                        <dd className="mt-0.5 font-mono text-slate-800 dark:text-slate-200">
                          {ms.draftVersion} · {ms.targetDeliveryDate}
                        </dd>
                      </div>
                    </dl>

                    {ms.notes && (
                      <p className="mt-3.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {ms.notes}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-200/80 pt-4 dark:border-white/10">
                    {!isCompleted && (
                      <button
                        type="button"
                        onClick={() => openEditModal(ms)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-white/20 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{d.actions.editDetails}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setOrderModalManuscript(ms);
                        setOrderServiceTier(ms.serviceTier);
                        setOrderChannel('direct_invoice');
                      }}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#1B3B5A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132B42] dark:bg-slate-100 dark:text-slate-950"
                    >
                      <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{d.actions.bookService}</span>
                    </button>

                    {ms.status === 'submitted' && (
                      <button
                        type="button"
                        onClick={() => handleDeleteManuscript(ms)}
                        disabled={busyId === ms.id}
                        className="ml-auto inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-rose-300/80 bg-white px-3 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-50 disabled:opacity-60 dark:border-rose-500/30 dark:bg-slate-950 dark:text-rose-300 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{d.actions.deleteDraft}</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* TAB 3: Order History */}
        {activeTab === 'orders' && (
          <div className="glass-surface mt-6 rounded-2xl p-6">
            {orders.length === 0 ? (
              <div className="py-8 text-center">
                <Receipt
                  className="mx-auto h-7 w-7 text-slate-400"
                  aria-hidden="true"
                />
                <h2 className="mt-3 font-serif text-xl font-semibold text-slate-950 dark:text-slate-50">
                  {d.empty.ordersTitle}
                </h2>
                <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {d.empty.ordersBody}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200/80 text-slate-500 dark:border-white/10 dark:text-slate-400">
                      <th className="py-3 pr-4 font-semibold">{d.labels.orderNumber}</th>
                      <th className="py-3 pr-4 font-semibold">{d.labels.manuscript}</th>
                      <th className="py-3 pr-4 font-semibold">{d.labels.service}</th>
                      <th className="py-3 pr-4 font-semibold">{d.labels.channel}</th>
                      <th className="py-3 pr-4 font-semibold">{d.labels.delivery}</th>
                      <th className="py-3 pr-4 font-semibold">{d.labels.amount}</th>
                      <th className="py-3 pr-4 font-semibold">{d.labels.status}</th>
                      <th className="py-3 text-right font-semibold" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-white/10">
                    {orders.map((ord) => (
                      <tr key={ord.id} data-testid="dashboard-order-row">
                        <td className="py-3.5 pr-4 font-mono font-semibold text-slate-950 dark:text-slate-100">
                          {ord.orderNumber}
                        </td>
                        <td className="py-3.5 pr-4 font-medium text-slate-800 dark:text-slate-200">
                          {ord.manuscriptTitle}
                        </td>
                        <td className="py-3.5 pr-4 text-slate-600 dark:text-slate-300">
                          {getServiceLabel(ord.serviceTier)}
                        </td>
                        <td className="py-3.5 pr-4 text-slate-600 dark:text-slate-300">
                          {d.paymentChannels[ord.paymentChannel]}
                        </td>
                        <td className="py-3.5 pr-4 font-mono text-slate-600 dark:text-slate-300">
                          {ord.estimatedDeliveryDate}
                        </td>
                        <td className="py-3.5 pr-4 font-mono font-semibold tabular-nums text-slate-950 dark:text-slate-50">
                          €{ord.amountEur}
                        </td>
                        <td className="py-3.5 pr-4 font-medium text-[#1B3B5A] dark:text-sky-300">
                          {d.orderStatusLabels[ord.status]}
                        </td>
                        <td className="py-3.5 text-right">
                          {ord.status === 'pending' && (
                            <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                              {ord.serviceTier !== 'course' && (
                                <button
                                  type="button"
                                  data-testid="dashboard-pay-stripe-btn"
                                  onClick={() =>
                                    openStripeCheckout({
                                      kind: 'dashboard_order',
                                      orderId: ord.id,
                                      orderNumber: ord.orderNumber,
                                      manuscriptTitle: ord.manuscriptTitle,
                                      serviceTier: ord.serviceTier as ManuscriptServiceTier,
                                      wordCount: ord.wordCount,
                                      language: locale === 'de' ? 'de' : 'en',
                                      locale,
                                      customerEmail: user?.email ?? undefined,
                                      returnPath: '/dashboard',
                                    })
                                  }
                                  className="inline-flex min-h-[34px] items-center gap-1 rounded-md bg-[#1B3B5A] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#132B42] dark:bg-slate-100 dark:text-slate-950"
                                >
                                  <CreditCard className="h-3 w-3" aria-hidden="true" />
                                  <span>{d.actions.payWithStripe}</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  handleOrderStatusAction(ord, 'cancelled')
                                }
                                disabled={busyId === ord.id}
                                className="inline-flex min-h-[34px] items-center rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60 dark:border-white/20 dark:bg-slate-900 dark:text-slate-200"
                              >
                                {d.actions.cancelOrder}
                              </button>
                            </div>
                          )}
                          {ord.status === 'in_progress' && (
                            <button
                              type="button"
                              onClick={() =>
                                handleOrderStatusAction(ord, 'delivered')
                              }
                              disabled={busyId === ord.id}
                              className="inline-flex min-h-[34px] items-center rounded-md bg-[#1B3B5A] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#132B42] disabled:opacity-60 dark:bg-slate-100 dark:text-slate-950"
                            >
                              {d.actions.confirmDelivery}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB: Mein Journal (Bearbeitete Versionen & Format-Downloads) */}
        {activeTab === 'journal' && (
          <div className="glass-surface mt-6 rounded-2xl p-6 sm:p-8">
            <Suspense
              fallback={
                <div className="h-48 animate-pulse rounded-xl bg-slate-200/70 dark:bg-slate-800/70" />
              }
            >
              <JournalWorkspace embedded />
            </Suspense>
          </div>
        )}
      </div>

      {/* Add / Edit Manuscript Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="manuscript-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
        >
          <div className="glass-surface max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200/80 pb-4 dark:border-white/10">
              <h2
                id="manuscript-modal-title"
                className="font-serif text-2xl font-semibold text-slate-950 dark:text-slate-50"
              >
                {editingManuscript ? d.form.modalTitleEdit : d.form.modalTitleAdd}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label={d.actions.cancel}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-slate-900 dark:text-slate-200"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveManuscript} noValidate className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="ms-title"
                  className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                >
                  {d.form.titleLabel} *
                </label>
                <input
                  id="ms-title"
                  type="text"
                  maxLength={140}
                  value={formState.title}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder={d.form.titlePlaceholder}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-950 dark:border-white/15 dark:bg-slate-900 dark:text-slate-100"
                />
                {formErrors.title && (
                  <p role="alert" className="mt-1 text-xs text-rose-700 dark:text-rose-400">
                    {d.form.errors.titleRequired}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="ms-genre"
                    className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                  >
                    {d.form.genreLabel}
                  </label>
                  <select
                    id="ms-genre"
                    value={formState.genre}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        genre: e.target.value as BookCategoryId,
                      }))
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950 dark:border-white/15 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {GENRE_OPTIONS.map((g) => (
                      <option key={g} value={g}>
                        {t.categories[g].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="ms-lang"
                    className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                  >
                    {d.form.languageLabel}
                  </label>
                  <select
                    id="ms-lang"
                    value={formState.language}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        language: e.target.value as ManuscriptLanguage,
                      }))
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950 dark:border-white/15 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option value="en">{t.calculator.languages.en}</option>
                    <option value="de">{t.calculator.languages.de}</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="ms-tier"
                    className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                  >
                    {d.form.serviceTierLabel}
                  </label>
                  <select
                    id="ms-tier"
                    value={formState.serviceTier}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        serviceTier: e.target.value as ManuscriptServiceTier,
                      }))
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950 dark:border-white/15 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {MANUSCRIPT_SERVICE_OPTIONS.map((tier) => (
                      <option key={tier} value={tier}>
                        {getServiceLabel(tier)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="ms-words"
                    className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                  >
                    {d.form.wordCountLabel} *
                  </label>
                  <input
                    id="ms-words"
                    type="number"
                    min={250}
                    max={300000}
                    value={formState.wordCount}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        wordCount: Number(e.target.value),
                      }))
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-950 dark:border-white/15 dark:bg-slate-900 dark:text-slate-100"
                  />
                  {formErrors.wordCount && (
                    <p role="alert" className="mt-1 text-xs text-rose-700 dark:text-rose-400">
                      {d.form.errors.wordCountInvalid}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="ms-version"
                    className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                  >
                    {d.form.draftVersionLabel}
                  </label>
                  <input
                    id="ms-version"
                    type="text"
                    maxLength={40}
                    value={formState.draftVersion}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        draftVersion: e.target.value,
                      }))
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-950 dark:border-white/15 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ms-date"
                    className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                  >
                    {d.form.targetDateLabel} *
                  </label>
                  <input
                    id="ms-date"
                    type="date"
                    value={formState.targetDeliveryDate}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        targetDeliveryDate: e.target.value,
                      }))
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-950 dark:border-white/15 dark:bg-slate-900 dark:text-slate-100"
                  />
                  {formErrors.targetDeliveryDate && (
                    <p role="alert" className="mt-1 text-xs text-rose-700 dark:text-rose-400">
                      {d.form.errors.dateInvalid}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="ms-file"
                  className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                >
                  {d.form.fileNameLabel} *
                </label>
                <input
                  id="ms-file"
                  type="text"
                  maxLength={160}
                  value={formState.fileName}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      fileName: e.target.value,
                    }))
                  }
                  placeholder={d.form.fileNamePlaceholder}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-slate-950 dark:border-white/15 dark:bg-slate-900 dark:text-slate-100"
                />
                {formErrors.fileName && (
                  <p role="alert" className="mt-1 text-xs text-rose-700 dark:text-rose-400">
                    {d.form.errors.fileNameRequired}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="ms-notes"
                  className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                >
                  {d.form.notesLabel}
                </label>
                <textarea
                  id="ms-notes"
                  rows={3}
                  maxLength={1500}
                  value={formState.notes}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  placeholder={d.form.notesPlaceholder}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-950 dark:border-white/15 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <label className="flex min-h-[40px] cursor-pointer items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={formState.ndaRequested}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      ndaRequested: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded accent-[#1B3B5A]"
                />
                <span>{d.form.ndaLabel}</span>
              </label>

              {!editingManuscript && (
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/90 p-4 dark:border-white/10 dark:bg-slate-900/70">
                  <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
                    <input
                      type="checkbox"
                      checked={createInitialOrder}
                      onChange={(e) => setCreateInitialOrder(e.target.checked)}
                      className="h-4 w-4 rounded accent-[#1B3B5A]"
                    />
                    <span>{d.form.createInitialOrderLabel}</span>
                  </label>
                  {createInitialOrder && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <select
                        value={paymentChannel}
                        onChange={(e) =>
                          setPaymentChannel(e.target.value as PaymentChannel)
                        }
                        aria-label={d.form.paymentChannelLabel}
                        className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 dark:border-white/15 dark:bg-slate-950 dark:text-slate-100"
                      >
                        <option value="stripe">
                          {d.paymentChannels.stripe}
                        </option>
                        <option value="direct_invoice">
                          {d.paymentChannels.direct_invoice}
                        </option>
                        <option value="fiverr">{d.paymentChannels.fiverr}</option>
                      </select>
                      <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                        {d.form.estimatedFeeLabel}: €{liveFormEstimate.amountEur}
                      </span>
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/20 dark:bg-slate-900 dark:text-slate-200"
                >
                  {d.actions.cancel}
                </button>
                <button
                  type="submit"
                  disabled={savingForm}
                  className="min-h-[44px] rounded-lg bg-[#1B3B5A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#132B42] disabled:opacity-60 dark:bg-slate-100 dark:text-slate-950"
                >
                  {d.actions.saveChanges}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Book Additional Service Order Modal */}
      {orderModalManuscript && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
        >
          <div className="glass-surface w-full max-w-md rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 pb-3 dark:border-white/10">
              <h2
                id="order-modal-title"
                className="font-serif text-xl font-semibold text-slate-950 dark:text-slate-50"
              >
                {d.actions.bookService}
              </h2>
              <button
                type="button"
                onClick={() => setOrderModalManuscript(null)}
                aria-label={d.actions.cancel}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 dark:border-white/15 dark:bg-slate-900 dark:text-slate-200"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCreateServiceOrder} className="mt-4 space-y-4">
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {orderModalManuscript.title} ·{' '}
                <span className="font-mono">
                  {orderModalManuscript.wordCount.toLocaleString(
                    locale === 'de' ? 'de-DE' : 'en-US'
                  )}{' '}
                  {d.labels.words}
                </span>
              </p>

              <div>
                <label
                  htmlFor="ord-service"
                  className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                >
                  {d.form.serviceTierLabel}
                </label>
                <select
                  id="ord-service"
                  value={orderServiceTier}
                  onChange={(e) =>
                    setOrderServiceTier(e.target.value as ManuscriptServiceTier)
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950 dark:border-white/15 dark:bg-slate-900 dark:text-slate-100"
                >
                  {MANUSCRIPT_SERVICE_OPTIONS.map((tier) => (
                    <option key={tier} value={tier}>
                      {getServiceLabel(tier)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="ord-channel"
                  className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                >
                  {d.form.paymentChannelLabel}
                </label>
                <select
                  id="ord-channel"
                  value={orderChannel}
                  onChange={(e) =>
                    setOrderChannel(e.target.value as PaymentChannel)
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950 dark:border-white/15 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="stripe">
                    {d.paymentChannels.stripe}
                  </option>
                  <option value="direct_invoice">
                    {d.paymentChannels.direct_invoice}
                  </option>
                  <option value="fiverr">{d.paymentChannels.fiverr}</option>
                </select>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/90 p-3.5 text-xs dark:border-white/10 dark:bg-slate-900/70">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 dark:text-slate-400">
                    {d.form.estimatedFeeLabel}
                  </span>
                  <span className="font-mono text-base font-semibold text-slate-950 dark:text-slate-50">
                    €
                    {
                      estimateServiceOrderAmountEur(
                        orderServiceTier,
                        orderModalManuscript.wordCount
                      ).amountEur
                    }
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setOrderModalManuscript(null)}
                  className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 dark:border-white/20 dark:bg-slate-900 dark:text-slate-200"
                >
                  {d.actions.cancel}
                </button>
                <button
                  type="submit"
                  disabled={savingOrder}
                  className="min-h-[44px] rounded-lg bg-[#1B3B5A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#132B42] disabled:opacity-60 dark:bg-slate-100 dark:text-slate-950"
                >
                  {d.actions.createOrderCta}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
