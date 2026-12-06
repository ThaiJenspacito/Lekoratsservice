'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Loader2,
  Lock,
  ShieldCheck,
  X,
} from 'lucide-react';
import { getIntlLocale } from '@/lib/i18n/config';
import {
  isTrustedStripeCheckoutUrl,
  resolveStripeCheckoutQuote,
  type StripeCheckoutRequest,
} from '@/lib/stripe-checkout';
import { useFirebase } from './FirebaseProvider';
import { useApp } from './Providers';

interface StripeCheckoutModalProps {
  request: StripeCheckoutRequest | null;
  onClose: () => void;
}

export function StripeCheckoutModal({
  request,
  onClose,
}: StripeCheckoutModalProps) {
  const { user } = useFirebase();
  const requestKey = request ? JSON.stringify(request) : 'closed';

  return (
    <AnimatePresence>
      {request && (
        <StripeCheckoutDialog
          key={requestKey}
          request={request}
          initialEmail={request.customerEmail || user?.email || ''}
          onClose={onClose}
        />
      )}
    </AnimatePresence>
  );
}

function StripeCheckoutDialog({
  request,
  initialEmail,
  onClose,
}: {
  request: StripeCheckoutRequest;
  initialEmail: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const { locale, t, prefillInquiry } = useApp();
  const s = t.stripe;

  const [customerEmail, setCustomerEmail] = useState(initialEmail);
  const [submitting, setSubmitting] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const previewQuote = useMemo(() => {
    const res = resolveStripeCheckoutQuote({ ...request, locale });
    return res.ok ? res.quote : null;
  }, [request, locale]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const currencyFormatter = useMemo(
    () =>
      new Intl.NumberFormat(getIntlLocale(locale), {
        style: 'currency',
        currency: 'EUR',
      }),
    [locale]
  );

  async function handleStartStripeCheckout(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setErrorCode(null);
    setErrorMessage(null);
    setCheckoutUrl(null);

    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...request,
          locale,
          customerEmail: customerEmail.trim() || undefined,
        }),
      });

      const data = (await response.json()) as {
        url?: string;
        code?: string;
        error?: string;
      };

      if (!response.ok) {
        setErrorCode(data.code ?? 'CHECKOUT_ERROR');
        setErrorMessage(data.error ?? s.genericError);
        return;
      }

      if (data.url && isTrustedStripeCheckoutUrl(data.url)) {
        setCheckoutUrl(data.url);
        try {
          if (window.top && window.top !== window) {
            window.top.location.href = data.url;
          } else {
            window.location.assign(data.url);
          }
        } catch {
          // Inside sandboxed iframes, top navigation may be blocked;
          // the explicit direct link remains visible for one-click launch.
        }
      } else {
        setErrorCode('INVALID_URL');
        setErrorMessage(s.genericError);
      }
    } catch {
      setErrorCode('NETWORK_ERROR');
      setErrorMessage(s.genericError);
    } finally {
      setSubmitting(false);
    }
  }

  function handleFallbackToInquiry() {
    if (!previewQuote) {
      onClose();
      return;
    }
    const summaryNote = `${previewQuote.title} (${currencyFormatter.format(previewQuote.totalEur)}) — ${previewQuote.subtitle}`;
    const tier =
      request.kind === 'editorial'
        ? request.serviceTier
        : request.kind === 'cover' ||
            request.kind === 'course' ||
            request.kind === 'audiobook'
          ? request.kind
          : request.kind === 'platform_skill'
            ? 'ai_skill'
            : 'standard';

    prefillInquiry({
      tier,
      wordCount:
        request.kind === 'editorial' || request.kind === 'dashboard_order'
          ? request.wordCount
          : undefined,
      note: summaryNote,
    });
    onClose();
    router.push('/#contact');
  }

  if (!previewQuote) return null;

  return (
    <motion.div
      key="stripe-checkout-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="stripe-checkout-modal-title"
      data-testid="stripe-checkout-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="glass-surface max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl p-6 sm:p-8 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 pb-4 dark:border-white/10">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B3B5A] dark:text-sky-300">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{s.modalEyebrow}</span>
                </p>
                <h2
                  id="stripe-checkout-modal-title"
                  className="mt-1.5 font-serif text-2xl font-semibold text-slate-950 dark:text-slate-50"
                >
                  {s.modalTitle}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {s.modalSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={s.cancelCta}
                data-testid="stripe-modal-close-btn"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Server-Authoritative Order Summary */}
            <div className="mt-5 rounded-xl border border-slate-200/85 bg-white/85 p-4 sm:p-5 dark:border-white/10 dark:bg-slate-950/70">
              <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                {s.orderSummaryHeading}
              </p>

              <ul className="mt-3 divide-y divide-slate-200/75 dark:divide-white/10">
                {previewQuote.lineItems.map((item, idx) => (
                  <li
                    key={`${item.name}-${idx}`}
                    className="flex items-start justify-between gap-4 py-2.5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {item.name}
                        {item.quantity > 1 ? ` × ${item.quantity}` : ''}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {item.description}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-sm font-semibold tabular-nums text-slate-950 dark:text-slate-50">
                      {currencyFormatter.format(
                        (item.unitAmountCents * item.quantity) / 100
                      )}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-slate-200/80 pt-3.5 dark:border-white/10">
                <div>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {s.totalLabel}
                  </span>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {previewQuote.deliverySummary}
                  </p>
                </div>
                <span
                  data-testid="stripe-modal-total"
                  className="font-mono text-2xl font-semibold tabular-nums text-[#1B3B5A] dark:text-sky-300"
                >
                  {currencyFormatter.format(previewQuote.totalEur)}
                </span>
              </div>
            </div>

            {/* Active Checkout URL Ready State */}
            {checkoutUrl ? (
              <div
                data-testid="stripe-checkout-ready"
                className="mt-5 rounded-xl border border-emerald-300/80 bg-emerald-50/90 p-5 dark:border-emerald-500/35 dark:bg-emerald-950/35"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-300"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-sm font-semibold text-emerald-950 dark:text-emerald-100">
                      {s.redirectingTitle}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-emerald-900/90 dark:text-emerald-200/90">
                      {s.redirectingBody}
                    </p>
                    <a
                      href={checkoutUrl}
                      target="_top"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#1B3B5A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132B42] dark:bg-slate-100 dark:text-slate-950"
                    >
                      <span>{s.openStripeDirectCta}</span>
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleStartStripeCheckout} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="stripe-receipt-email"
                    className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                  >
                    {s.emailLabel}
                  </label>
                  <input
                    id="stripe-receipt-email"
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder={s.emailPlaceholder}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-950 focus:border-[#1B3B5A] focus:outline-none focus:ring-2 focus:ring-[#1B3B5A]/20 dark:border-white/15 dark:bg-slate-900 dark:text-slate-100"
                  />
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {s.emailHint}
                  </p>
                </div>

                {/* Not Configured / API Error Notice */}
                {errorCode === 'STRIPE_NOT_CONFIGURED' && (
                  <div
                    role="alert"
                    data-testid="stripe-not-configured-alert"
                    className="rounded-xl border border-amber-300/90 bg-amber-50/90 p-4 text-xs leading-relaxed text-amber-950 dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-100"
                  >
                    <div className="flex items-start gap-2.5">
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-semibold">{s.notConfiguredTitle}</p>
                        <p className="mt-1 opacity-90">{s.notConfiguredBody}</p>
                        <button
                          type="button"
                          onClick={handleFallbackToInquiry}
                          className="mt-3 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-amber-700/30 bg-white px-3 py-1.5 text-xs font-semibold text-amber-950 transition-colors hover:bg-amber-100 dark:border-amber-300/30 dark:bg-slate-900 dark:text-amber-100"
                        >
                          <span>{s.fallbackInquiryCta}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {errorCode && errorCode !== 'STRIPE_NOT_CONFIGURED' && (
                  <p
                    role="alert"
                    className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-200"
                  >
                    {errorMessage || s.genericError}
                  </p>
                )}

                {/* Security Highlights */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-slate-200/80 pt-3.5 text-[11px] text-slate-600 dark:border-white/10 dark:text-slate-400">
                  {s.securityBadges.map((badge, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1">
                      <ShieldCheck
                        className="h-3.5 w-3.5 text-[#1B3B5A] dark:text-sky-300"
                        aria-hidden="true"
                      />
                      <span>{badge}</span>
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[46px] rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/20 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {s.cancelCta}
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    data-testid="stripe-proceed-btn"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#1B3B5A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132B42] disabled:opacity-65 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>{s.creatingSessionLabel}</span>
                      </>
                    ) : (
                      <>
                        <CreditCard className="h-4 w-4" aria-hidden="true" />
                        <span>{s.proceedCta}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
      </motion.div>
    </motion.div>
  );
}
