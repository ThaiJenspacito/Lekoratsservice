'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  FolderKanban,
  Loader2,
  Receipt,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { getIntlLocale } from '@/lib/i18n/config';
import { BLUEPRINT_LIMITS } from '@/lib/dashboard';
import {
  isValidStripeSessionId,
  sanitizeReturnPath,
} from '@/lib/stripe-checkout';
import { useFirebase } from './FirebaseProvider';
import { useApp } from './Providers';

interface VerifiedStripeSession {
  sessionId: string;
  status: string | null;
  paymentStatus: string;
  amountTotalEur: number;
  currency: string;
  customerEmail: string | null;
  metadata: Record<string, string>;
  lineItems: Array<{
    description: string;
    quantity: number;
    amountTotalEur: number;
  }>;
  createdAtIso: string;
}

export function CheckoutResultView({ mode }: { mode: 'success' | 'cancel' }) {
  const searchParams = useSearchParams();
  const { locale, t, clearCart } = useApp();
  const { user, authReady } = useFirebase();
  const s = t.stripe;

  const sessionId = searchParams.get('session_id')?.trim() ?? '';
  const returnTo = sanitizeReturnPath(searchParams.get('returnTo'));
  const hasValidSessionId =
    mode === 'success' && isValidStripeSessionId(sessionId);

  const [fetchState, setFetchState] = useState<{
    sessionId: string;
    data: VerifiedStripeSession | null;
    failed: boolean;
  }>({
    sessionId: '',
    data: null,
    failed: false,
  });
  const [dashboardOrderSynced, setDashboardOrderSynced] = useState(false);

  const currencyFormatter = useMemo(
    () =>
      new Intl.NumberFormat(getIntlLocale(locale), {
        style: 'currency',
        currency: 'EUR',
      }),
    [locale]
  );

  useEffect(() => {
    if (!hasValidSessionId) return;

    let cancelled = false;

    fetch(`/api/stripe/session?session_id=${encodeURIComponent(sessionId)}`, {
      cache: 'no-store',
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Verification failed');
        return (await res.json()) as VerifiedStripeSession;
      })
      .then((data) => {
        if (!cancelled) {
          setFetchState({ sessionId, data, failed: false });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFetchState({ sessionId, data: null, failed: true });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [hasValidSessionId, sessionId]);

  const loading = hasValidSessionId && fetchState.sessionId !== sessionId;
  const sessionData =
    hasValidSessionId && fetchState.sessionId === sessionId
      ? fetchState.data
      : null;
  const verifyFailed =
    mode === 'success' &&
    (!hasValidSessionId ||
      (fetchState.sessionId === sessionId && fetchState.failed));

  const verifiedOrderId = sessionData?.metadata?.orderId ?? '';
  const isPaidSession = sessionData?.paymentStatus === 'paid';
  const uid = user?.uid ?? null;
  const emailVerified = Boolean(user?.emailVerified);

  useEffect(() => {
    if (
      mode !== 'success' ||
      !authReady ||
      !uid ||
      !emailVerified ||
      !isPaidSession ||
      !verifiedOrderId ||
      !BLUEPRINT_LIMITS.idPattern.test(verifiedOrderId)
    ) {
      return;
    }

    let cancelled = false;

    updateDoc(doc(db, 'users', uid, 'orders', verifiedOrderId), {
      status: 'in_progress',
      paymentChannel: 'stripe',
      updatedAt: serverTimestamp(),
    })
      .then(() => {
        if (!cancelled) {
          setDashboardOrderSynced(true);
        }
      })
      .catch(() => {
        // Order may already be in_progress/delivered or owned by another session; ignore gracefully.
      });

    return () => {
      cancelled = true;
    };
  }, [mode, authReady, uid, emailVerified, isPaidSession, verifiedOrderId]);

  const verifiedItemKind = sessionData?.metadata?.itemKind ?? '';
  useEffect(() => {
    if (mode === 'success' && isPaidSession && verifiedItemKind === 'shop_cart') {
      clearCart();
    }
  }, [mode, isPaidSession, verifiedItemKind, clearCart]);

  if (mode === 'cancel') {
    return (
      <section
        data-testid="checkout-cancel-view"
        className="py-16 sm:py-24"
      >
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          <div className="glass-surface rounded-2xl p-6 sm:p-10">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <XCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <span>{s.cancelKicker}</span>
            </div>
            <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-slate-950 dark:text-slate-50">
              {s.cancelTitle}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              {s.cancelSubtitle}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={returnTo}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#1B3B5A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132B42] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>{s.returnPreviousCta}</span>
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white/90 px-5 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100 dark:border-white/20 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <FolderKanban className="h-4 w-4" aria-hidden="true" />
                <span>{s.backToDashboardCta}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      data-testid="checkout-success-view"
      className="py-16 sm:py-24"
    >
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <div className="glass-surface rounded-2xl p-6 sm:p-10">
          {loading ? (
            <div className="flex flex-col items-center py-8 text-center">
              <Loader2
                className="h-7 w-7 animate-spin text-[#1B3B5A] dark:text-sky-300"
                aria-hidden="true"
              />
              <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-200">
                {s.verifyingPaymentLabel}
              </p>
            </div>
          ) : verifyFailed || !sessionData ? (
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-300">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                <span>{s.modalEyebrow}</span>
              </div>
              <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-slate-950 dark:text-slate-50">
                {s.verificationFailedTitle}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {s.verificationFailedBody}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#1B3B5A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132B42] dark:bg-slate-100 dark:text-slate-950"
                >
                  <span>{s.backToHomeCta}</span>
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white/90 px-5 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100 dark:border-white/20 dark:bg-slate-950 dark:text-slate-100"
                >
                  <FolderKanban className="h-4 w-4" aria-hidden="true" />
                  <span>{s.backToDashboardCta}</span>
                </Link>
              </div>
            </div>
          ) : (
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{s.successKicker}</span>
              </div>
              <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-950 dark:text-slate-50">
                {s.successTitle}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                {s.successSubtitle}
              </p>

              {/* Verified Receipt Card */}
              <div className="mt-6 rounded-xl border border-slate-200/85 bg-white/90 p-5 dark:border-white/10 dark:bg-slate-950/75">
                <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-3 dark:border-white/10">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                    <Receipt className="h-3.5 w-3.5 text-[#1B3B5A] dark:text-sky-300" aria-hidden="true" />
                    <span>{s.receiptHeading}</span>
                  </span>
                  <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    {isPaidSession ? s.receiptPaidBadge : s.receiptPendingBadge}
                  </span>
                </div>

                <dl className="mt-4 space-y-2.5 text-xs">
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-slate-500 dark:text-slate-400">
                      {s.receiptSessionLabel}
                    </dt>
                    <dd className="font-mono text-slate-900 dark:text-slate-100">
                      {sessionData.metadata?.orderNumber || sessionData.sessionId}
                    </dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-slate-500 dark:text-slate-400">
                      {s.receiptAmountLabel}
                    </dt>
                    <dd className="font-mono text-sm font-semibold tabular-nums text-slate-950 dark:text-slate-50">
                      {currencyFormatter.format(sessionData.amountTotalEur)}
                    </dd>
                  </div>
                  {sessionData.customerEmail && (
                    <div className="flex flex-wrap justify-between gap-2">
                      <dt className="text-slate-500 dark:text-slate-400">
                        {s.receiptEmailLabel}
                      </dt>
                      <dd className="font-medium text-slate-900 dark:text-slate-100">
                        {sessionData.customerEmail}
                      </dd>
                    </div>
                  )}
                </dl>

                {sessionData.lineItems.length > 0 && (
                  <div className="mt-4 border-t border-slate-200/80 pt-3.5 dark:border-white/10">
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {s.receiptItemsLabel}
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs">
                      {sessionData.lineItems.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-baseline justify-between gap-3 text-slate-800 dark:text-slate-200"
                        >
                          <span>
                            {item.description}
                            {item.quantity > 1 ? ` × ${item.quantity}` : ''}
                          </span>
                          <span className="font-mono tabular-nums">
                            {currencyFormatter.format(item.amountTotalEur)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {dashboardOrderSynced && (
                <p className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-300/70 bg-emerald-50/80 px-4 py-3 text-xs font-medium text-emerald-900 dark:border-emerald-500/35 dark:bg-emerald-950/40 dark:text-emerald-200">
                  <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{s.dashboardSyncedNote}</span>
                </p>
              )}

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/dashboard"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#1B3B5A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132B42] dark:bg-slate-100 dark:text-slate-950"
                >
                  <FolderKanban className="h-4 w-4" aria-hidden="true" />
                  <span>{s.backToDashboardCta}</span>
                </Link>
                <Link
                  href="/books"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white/90 px-5 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100 dark:border-white/20 dark:bg-slate-950 dark:text-slate-100"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>{s.backToBooksCta}</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
