'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Lock,
  LogIn,
  RefreshCw,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { authFetch } from '@/lib/firebase';
import { useFirebase } from './FirebaseProvider';
import {
  BILLING_UNITS,
  CATEGORY_DISPLAY_META,
  LEKTORAT_SERVICE_CATEGORIES,
  formatEurDe,
  roundMoney,
  type LektoratServiceCategory,
  type LektoratServiceDto,
} from '@/src/lib/lektorat-services';

type StatusFilter = 'all' | 'active' | 'inactive';

interface InlinePriceDraft {
  id: string;
  price_classic: string;
  price_ai_hybrid: string;
}

interface ModalEditDraft {
  id: string;
  title: string;
  hook: string;
  description: string;
  featuresText: string;
  target_audience: string;
  billing_unit: string;
  category: LektoratServiceCategory;
  price_classic: string;
  price_ai_hybrid: string;
  is_active: boolean;
}

export function AdminServicesManager() {
  const { user, authReady, signingIn, authError, signInWithGoogle } =
    useFirebase();

  const [services, setServices] = useState<LektoratServiceDto[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [forbiddenMessage, setForbiddenMessage] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [togglingIds, setTogglingIds] = useState<Record<string, boolean>>({});
  const [inlineDraft, setInlineDraft] = useState<InlinePriceDraft | null>(null);
  const [savingInline, setSavingInline] = useState<boolean>(false);

  const [modalDraft, setModalDraft] = useState<ModalEditDraft | null>(null);
  const [savingModal, setSavingModal] = useState<boolean>(false);

  const loadServices = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setErrorMessage(null);
    setForbiddenMessage(null);

    try {
      const response = await authFetch('/api/admin/services', {
        method: 'GET',
        cache: 'no-store',
      });
      const payload = (await response.json()) as {
        services?: LektoratServiceDto[];
        error?: string;
      };

      if (response.status === 403) {
        setForbiddenMessage(
          payload.error ||
            'Dein Konto besitzt keine Admin-Berechtigung für die Service-Verwaltung.'
        );
        setServices([]);
        return;
      }

      if (!response.ok) {
        throw new Error(
          payload.error || 'Services konnten nicht geladen werden.'
        );
      }

      setServices(Array.isArray(payload.services) ? payload.services : []);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unbekannter Fehler beim Laden der Service-Pakete.'
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (authReady && user) {
      void loadServices();
    }
  }, [authReady, user, loadServices]);

  const counts = useMemo(() => {
    const active = services.filter((s) => s.is_active).length;
    return {
      total: services.length,
      active,
      inactive: services.length - active,
    };
  }, [services]);

  const filteredServices = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    return services.filter((service) => {
      if (statusFilter === 'active' && !service.is_active) return false;
      if (statusFilter === 'inactive' && service.is_active) return false;
      if (!needle) return true;
      return (
        service.title.toLowerCase().includes(needle) ||
        service.hook.toLowerCase().includes(needle) ||
        service.category.toLowerCase().includes(needle) ||
        service.billing_unit.toLowerCase().includes(needle)
      );
    });
  }, [services, searchQuery, statusFilter]);

  const groupedByCategory = useMemo(() => {
    return LEKTORAT_SERVICE_CATEGORIES.map((category) => ({
      category,
      meta: CATEGORY_DISPLAY_META[category],
      items: filteredServices.filter((item) => item.category === category),
    })).filter((group) => group.items.length > 0);
  }, [filteredServices]);

  async function handleOptimisticToggle(service: LektoratServiceDto) {
    if (togglingIds[service.id]) return;

    const previousActive = service.is_active;
    const nextActive = !previousActive;

    setErrorMessage(null);
    setSuccessNotice(null);
    setTogglingIds((prev) => ({ ...prev, [service.id]: true }));

    // Optimistic UI update
    setServices((prev) =>
      prev.map((item) =>
        item.id === service.id ? { ...item, is_active: nextActive } : item
      )
    );

    try {
      const response = await authFetch(
        `/api/admin/services/${service.id}/toggle`,
        {
          method: 'PATCH',
          body: JSON.stringify({ is_active: nextActive }),
        }
      );

      const payload = (await response.json()) as {
        service?: LektoratServiceDto;
        error?: string;
      };

      if (!response.ok || !payload.service) {
        throw new Error(
          payload.error || 'Status konnte nicht in der Datenbank gespeichert werden.'
        );
      }

      setServices((prev) =>
        prev.map((item) => (item.id === service.id ? payload.service! : item))
      );
      setSuccessNotice(
        `„${payload.service.title}“ ist jetzt ${
          payload.service.is_active ? 'live im Kundenkatalog sichtbar' : 'im Frontend ausgeblendet'
        }.`
      );
    } catch (error) {
      // Roll back optimistic state on error
      setServices((prev) =>
        prev.map((item) =>
          item.id === service.id ? { ...item, is_active: previousActive } : item
        )
      );
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Statusänderung fehlgeschlagen – vorheriger Zustand wiederhergestellt.'
      );
    } finally {
      setTogglingIds((prev) => {
        const next = { ...prev };
        delete next[service.id];
        return next;
      });
    }
  }

  function startInlinePriceEdit(service: LektoratServiceDto) {
    setInlineDraft({
      id: service.id,
      price_classic: service.price_classic.toFixed(2),
      price_ai_hybrid: service.price_ai_hybrid.toFixed(2),
    });
    setErrorMessage(null);
  }

  async function saveInlinePriceEdit() {
    if (!inlineDraft) return;
    const parsedClassic = Number(inlineDraft.price_classic.replace(',', '.'));
    const parsedHybrid = Number(inlineDraft.price_ai_hybrid.replace(',', '.'));

    if (
      !Number.isFinite(parsedClassic) ||
      parsedClassic < 0.01 ||
      !Number.isFinite(parsedHybrid) ||
      parsedHybrid < 0.01
    ) {
      setErrorMessage('Bitte gib gültige positive Preise in Euro ein.');
      return;
    }

    setSavingInline(true);
    setErrorMessage(null);
    setSuccessNotice(null);

    try {
      const response = await authFetch(
        `/api/admin/services/${inlineDraft.id}`,
        {
          method: 'PUT',
          body: JSON.stringify({
            price_classic: roundMoney(parsedClassic),
            price_ai_hybrid: roundMoney(parsedHybrid),
          }),
        }
      );

      const payload = (await response.json()) as {
        service?: LektoratServiceDto;
        error?: string;
      };

      if (!response.ok || !payload.service) {
        throw new Error(payload.error || 'Preise konnten nicht gespeichert werden.');
      }

      setServices((prev) =>
        prev.map((item) =>
          item.id === inlineDraft.id ? payload.service! : item
        )
      );
      setInlineDraft(null);
      setSuccessNotice(
        `Preise für „${payload.service.title}“ aktualisiert (${formatEurDe(
          payload.service.price_classic
        )} / ${formatEurDe(payload.service.price_ai_hybrid)}).`
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Preise konnten nicht aktualisiert werden.'
      );
    } finally {
      setSavingInline(false);
    }
  }

  function openEditModal(service: LektoratServiceDto) {
    setInlineDraft(null);
    setErrorMessage(null);
    setModalDraft({
      id: service.id,
      title: service.title,
      hook: service.hook,
      description: service.description,
      featuresText: service.features.join('\n'),
      target_audience: service.target_audience,
      billing_unit: service.billing_unit,
      category: service.category,
      price_classic: service.price_classic.toFixed(2),
      price_ai_hybrid: service.price_ai_hybrid.toFixed(2),
      is_active: service.is_active,
    });
  }

  async function saveModalEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!modalDraft) return;

    const parsedClassic = Number(modalDraft.price_classic.replace(',', '.'));
    const parsedHybrid = Number(modalDraft.price_ai_hybrid.replace(',', '.'));
    const features = modalDraft.featuresText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    if (!Number.isFinite(parsedClassic) || !Number.isFinite(parsedHybrid)) {
      setErrorMessage('Bitte gültige Euro-Beträge eintragen.');
      return;
    }
    if (features.length === 0) {
      setErrorMessage('Mindestens ein Leistungs-Stichpunkt ist erforderlich.');
      return;
    }

    setSavingModal(true);
    setErrorMessage(null);
    setSuccessNotice(null);

    try {
      const response = await authFetch(`/api/admin/services/${modalDraft.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: modalDraft.title.trim(),
          hook: modalDraft.hook.trim(),
          description: modalDraft.description.trim(),
          features,
          target_audience: modalDraft.target_audience.trim(),
          billing_unit: modalDraft.billing_unit.trim(),
          category: modalDraft.category,
          price_classic: roundMoney(parsedClassic),
          price_ai_hybrid: roundMoney(parsedHybrid),
          is_active: modalDraft.is_active,
        }),
      });

      const payload = (await response.json()) as {
        service?: LektoratServiceDto;
        error?: string;
      };

      if (!response.ok || !payload.service) {
        throw new Error(
          payload.error || 'Änderungen konnten nicht gespeichert werden.'
        );
      }

      setServices((prev) =>
        prev.map((item) => (item.id === modalDraft.id ? payload.service! : item))
      );
      setModalDraft(null);
      setSuccessNotice(`Paket „${payload.service.title}“ erfolgreich gespeichert.`);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Fehler beim Speichern des Service-Pakets.'
      );
    } finally {
      setSavingModal(false);
    }
  }

  if (!authReady) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="h-5 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="mt-4 space-y-3">
          {[1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="h-11 w-full animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800/70"
            />
          ))}
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <section
        data-testid="admin-services-auth-gate"
        className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs dark:border-slate-800 dark:bg-slate-900/80"
      >
        <div className="flex max-w-xl flex-col gap-4">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-[#1B3B5A] dark:border-slate-700 dark:bg-slate-800 dark:text-sky-300">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="font-serif text-2xl font-semibold text-slate-950 dark:text-slate-50">
            Admin-Anmeldung für die 20 Lektorats-Pakete
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Melde dich mit deinem freigeschalteten Google-Admin-Konto an, um alle
            20 Service-Pakete per Live-Schalter im Kundenkatalog ein- und
            auszublenden sowie Klassik- und KI-Hybrid-Preise direkt zu pflegen.
          </p>
          {authError && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 dark:border-rose-800/50 dark:bg-rose-950/40 dark:text-rose-200">
              {authError}
            </p>
          )}
          <div>
            <button
              type="button"
              disabled={signingIn}
              onClick={() => void signInWithGoogle()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1B3B5A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132B42] disabled:opacity-60 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>
                {signingIn ? 'Anmeldung läuft…' : 'Mit Google als Admin anmelden'}
              </span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      data-testid="admin-services-manager"
      className="space-y-6"
      aria-label="Admin-Verwaltung der 20 Lektorats-Pakete"
    >
      {/* Kopfbereich & KPI-Übersicht */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-end lg:justify-between dark:border-slate-800">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Admin-Katalogsteuerung · Live-Synchronisation
          </p>
          <h2 className="mt-1 font-serif text-2xl font-semibold text-slate-950 sm:text-3xl dark:text-slate-50">
            Lektorats-Pakete verwalten (20 Angebote)
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Schalte Angebote per Optimistic-UI-Toggle live für Kunden sichtbar
            oder ausgeblendet und passe Klassik- sowie KI-Hybrid-Tarife direkt an.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/#service-katalog"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <span>Kundenansicht öffnen</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => void loadServices()}
            disabled={loading}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#1B3B5A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132B42] disabled:opacity-60 whitespace-nowrap dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Aktualisieren</span>
          </button>
        </div>
      </div>

      {/* Stat-Leiste (clean unboxed metrics) */}
      <div className="grid grid-cols-1 gap-4 border-b border-slate-200 pb-5 sm:grid-cols-3 dark:border-slate-800">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Angebote gesamt
          </p>
          <p
            data-testid="admin-count-total"
            className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-950 dark:text-slate-50"
          >
            {counts.total}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Aktiv (Sichtbar im Frontend)
          </p>
          <p
            data-testid="admin-count-active"
            className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400"
          >
            {counts.active}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Inaktiv (Ausgeblendet)
          </p>
          <p
            data-testid="admin-count-inactive"
            className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-600 dark:text-slate-400"
          >
            {counts.inactive}
          </p>
        </div>
      </div>

      {/* Filter- & Suchleiste */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Paket, Kategorie oder Abrechnung suchen…"
            aria-label="Service-Pakete durchsuchen"
            className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1B3B5A] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>

        <div
          role="group"
          aria-label="Nach Sichtbarkeit filtern"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100/90 p-1 dark:border-slate-800 dark:bg-slate-900"
        >
          {(
            [
              { id: 'all', label: `Alle (${counts.total})` },
              { id: 'active', label: `Aktiv (${counts.active})` },
              { id: 'inactive', label: `Inaktiv (${counts.inactive})` },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setStatusFilter(opt.id)}
              className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                statusFilter === opt.id
                  ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Status- & Fehlermeldungen */}
      {forbiddenMessage && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-700/50 dark:bg-amber-950/40 dark:text-amber-200"
        >
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Admin-Zugriff erforderlich</p>
            <p className="mt-1 text-xs leading-relaxed">{forbiddenMessage}</p>
          </div>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-900 dark:border-rose-700/50 dark:bg-rose-950/40 dark:text-rose-200"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            aria-label="Fehlermeldung schließen"
            className="rounded p-1 hover:bg-rose-200/50 dark:hover:bg-rose-900/50"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {successNotice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-950 dark:border-emerald-700/50 dark:bg-emerald-950/40 dark:text-emerald-200"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{successNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessNotice(null)}
            aria-label="Hinweis schließen"
            className="rounded p-1 hover:bg-emerald-200/50 dark:hover:bg-emerald-900/50"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Ladezustand */}
      {loading && services.length === 0 && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
          {[1, 2, 3, 4, 5].map((item) => (
            <div
              key={item}
              className="h-11 w-full animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800/70"
            />
          ))}
        </div>
      )}

      {/* Leerer Filterzustand */}
      {!loading && !forbiddenMessage && groupedByCategory.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900/70">
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
            Keine Lektorats-Pakete entsprechen dem aktuellen Filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('all');
            }}
            className="mt-3 inline-flex min-h-[38px] items-center rounded-lg border border-slate-300 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Filter zurücksetzen
          </button>
        </div>
      )}

      {/* Gruppierte Tabellen nach den 4 Kategorien */}
      <div className="space-y-8">
        {groupedByCategory.map(({ category, meta, items }) => {
          const activeInCategory = items.filter((i) => i.is_active).length;
          return (
            <div
              key={category}
              data-testid={`admin-category-group-${category}`}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/75"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-slate-950 dark:text-slate-50">
                    {meta.heading}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {meta.subtitle}
                  </p>
                </div>
                <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
                  {activeInCategory} / {items.length} aktiv
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <th className="w-12 px-4 py-3 font-mono">#</th>
                      <th className="px-4 py-3">Service-Paket</th>
                      <th className="w-36 px-4 py-3">Einheit</th>
                      <th className="w-36 px-4 py-3 text-right">
                        Klassisch (Manuell)
                      </th>
                      <th className="w-36 px-4 py-3 text-right">KI-Hybrid</th>
                      <th className="w-44 px-4 py-3">Live-Status</th>
                      <th className="w-36 px-4 py-3 text-right">Aktionen</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
                    {items.map((service) => {
                      const isEditingInline = inlineDraft?.id === service.id;
                      const isToggling = Boolean(togglingIds[service.id]);

                      return (
                        <tr
                          key={service.id}
                          data-testid={`admin-service-row-${service.sort_order}`}
                          className={`transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40 ${
                            service.is_active
                              ? ''
                              : 'bg-slate-50/50 opacity-75 dark:bg-slate-950/40'
                          }`}
                        >
                          <td className="px-4 py-3.5 align-top font-mono text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                            {String(service.sort_order).padStart(2, '0')}
                          </td>

                          <td className="px-4 py-3.5 align-top">
                            <p className="font-semibold text-slate-950 dark:text-slate-100">
                              {service.title}
                            </p>
                            <p className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                              {service.hook}
                            </p>
                          </td>

                          <td className="px-4 py-3.5 align-top text-xs text-slate-600 whitespace-nowrap dark:text-slate-300">
                            {service.billing_unit}
                          </td>

                          <td className="px-4 py-3.5 align-top text-right font-mono tabular-nums">
                            {isEditingInline ? (
                              <input
                                type="number"
                                step="0.10"
                                min="0.01"
                                value={inlineDraft.price_classic}
                                onChange={(e) =>
                                  setInlineDraft((prev) =>
                                    prev
                                      ? {
                                          ...prev,
                                          price_classic: e.target.value,
                                        }
                                      : null
                                  )
                                }
                                aria-label={`Klassik-Preis für ${service.title}`}
                                className="w-24 rounded border border-slate-300 bg-white px-2 py-1 text-right text-xs text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                              />
                            ) : (
                              <span className="font-semibold text-slate-900 dark:text-slate-100">
                                {formatEurDe(service.price_classic)}
                              </span>
                            )}
                          </td>

                          <td className="px-4 py-3.5 align-top text-right font-mono tabular-nums">
                            {isEditingInline ? (
                              <input
                                type="number"
                                step="0.10"
                                min="0.01"
                                value={inlineDraft.price_ai_hybrid}
                                onChange={(e) =>
                                  setInlineDraft((prev) =>
                                    prev
                                      ? {
                                          ...prev,
                                          price_ai_hybrid: e.target.value,
                                        }
                                      : null
                                  )
                                }
                                aria-label={`KI-Hybrid-Preis für ${service.title}`}
                                className="w-24 rounded border border-slate-300 bg-white px-2 py-1 text-right text-xs text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                              />
                            ) : (
                              <span className="font-semibold text-[#1B3B5A] dark:text-sky-300">
                                {formatEurDe(service.price_ai_hybrid)}
                              </span>
                            )}
                          </td>

                          {/* Ein/Aus-Schalter (Toggle Switch) mit Optimistic UI */}
                          <td className="px-4 py-3.5 align-top">
                            <div className="flex items-center gap-2.5">
                              <button
                                type="button"
                                role="switch"
                                aria-checked={service.is_active}
                                aria-label={`${service.title} im Frontend ${
                                  service.is_active ? 'ausblenden' : 'einblenden'
                                }`}
                                data-testid={`toggle-service-${service.sort_order}`}
                                disabled={isToggling}
                                onClick={() => void handleOptimisticToggle(service)}
                                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] disabled:cursor-wait ${
                                  service.is_active
                                    ? 'bg-emerald-600'
                                    : 'bg-slate-300 dark:bg-slate-700'
                                }`}
                              >
                                <span
                                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                                    service.is_active
                                      ? 'translate-x-6'
                                      : 'translate-x-1'
                                  }`}
                                />
                              </button>
                              <span
                                data-testid={`status-label-${service.sort_order}`}
                                className={`text-xs font-semibold whitespace-nowrap ${
                                  service.is_active
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                {service.is_active ? 'Sichtbar' : 'Ausgeblendet'}
                              </span>
                            </div>
                          </td>

                          {/* Schnellbearbeitung & Detail-Modal */}
                          <td className="px-4 py-3.5 align-top text-right whitespace-nowrap">
                            {isEditingInline ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={savingInline}
                                  onClick={() => void saveInlinePriceEdit()}
                                  aria-label="Preise speichern"
                                  className="inline-flex h-8 items-center gap-1 rounded-md bg-emerald-600 px-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                                >
                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Speichern</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={savingInline}
                                  onClick={() => setInlineDraft(null)}
                                  aria-label="Abbrechen"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-300 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                                >
                                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => startInlinePriceEdit(service)}
                                  title="Preise direkt in der Zeile bearbeiten"
                                  className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                                >
                                  <SlidersHorizontal
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  <span>Preise</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openEditModal(service)}
                                  title="Texte, Features und Preise bearbeiten"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                                  aria-label={`${service.title} vollständig bearbeiten`}
                                >
                                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>

      {/* Vollständiges Bearbeitungs-Modal für Preise & Texte */}
      {modalDraft && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-service-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget && !savingModal) {
              setModalDraft(null);
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Service-Paket bearbeiten
                </p>
                <h3
                  id="edit-service-modal-title"
                  className="mt-0.5 font-serif text-xl font-semibold text-slate-950 dark:text-slate-50"
                >
                  {modalDraft.title}
                </h3>
              </div>
              <button
                type="button"
                disabled={savingModal}
                onClick={() => setModalDraft(null)}
                aria-label="Dialog schließen"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={(e) => void saveModalEdit(e)} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="modal-service-title"
                    className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                  >
                    Titel
                  </label>
                  <input
                    id="modal-service-title"
                    type="text"
                    required
                    value={modalDraft.title}
                    onChange={(e) =>
                      setModalDraft((prev) =>
                        prev ? { ...prev, title: e.target.value } : null
                      )
                    }
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#1B3B5A] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="modal-service-category"
                    className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                  >
                    Kategorie
                  </label>
                  <select
                    id="modal-service-category"
                    value={modalDraft.category}
                    onChange={(e) =>
                      setModalDraft((prev) =>
                        prev
                          ? {
                              ...prev,
                              category: e.target.value as LektoratServiceCategory,
                            }
                          : null
                      )
                    }
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#1B3B5A] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    {LEKTORAT_SERVICE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="modal-service-hook"
                  className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                >
                  Headline (Hook)
                </label>
                <input
                  id="modal-service-hook"
                  type="text"
                  required
                  value={modalDraft.hook}
                  onChange={(e) =>
                    setModalDraft((prev) =>
                      prev ? { ...prev, hook: e.target.value } : null
                    )
                  }
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#1B3B5A] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="modal-service-description"
                  className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                >
                  Beschreibung
                </label>
                <textarea
                  id="modal-service-description"
                  rows={3}
                  required
                  value={modalDraft.description}
                  onChange={(e) =>
                    setModalDraft((prev) =>
                      prev ? { ...prev, description: e.target.value } : null
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1B3B5A] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="modal-service-features"
                  className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                >
                  Leistungsmerkmale (ein Stichpunkt pro Zeile)
                </label>
                <textarea
                  id="modal-service-features"
                  rows={3}
                  required
                  value={modalDraft.featuresText}
                  onChange={(e) =>
                    setModalDraft((prev) =>
                      prev ? { ...prev, featuresText: e.target.value } : null
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1B3B5A] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="modal-service-audience"
                  className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                >
                  Zielgruppe („Ideal für…“)
                </label>
                <input
                  id="modal-service-audience"
                  type="text"
                  required
                  value={modalDraft.target_audience}
                  onChange={(e) =>
                    setModalDraft((prev) =>
                      prev ? { ...prev, target_audience: e.target.value } : null
                    )
                  }
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#1B3B5A] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="modal-service-unit"
                    className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                  >
                    Abrechnungseinheit
                  </label>
                  <select
                    id="modal-service-unit"
                    value={modalDraft.billing_unit}
                    onChange={(e) =>
                      setModalDraft((prev) =>
                        prev ? { ...prev, billing_unit: e.target.value } : null
                      )
                    }
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#1B3B5A] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    {BILLING_UNITS.map((unit) => (
                      <option key={unit} value={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="modal-price-classic"
                    className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                  >
                    Preis Klassisch (€)
                  </label>
                  <input
                    id="modal-price-classic"
                    type="number"
                    step="0.10"
                    min="0.01"
                    required
                    value={modalDraft.price_classic}
                    onChange={(e) =>
                      setModalDraft((prev) =>
                        prev ? { ...prev, price_classic: e.target.value } : null
                      )
                    }
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm tabular-nums text-slate-900 focus:border-[#1B3B5A] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="modal-price-hybrid"
                    className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                  >
                    Preis KI-Hybrid (€)
                  </label>
                  <input
                    id="modal-price-hybrid"
                    type="number"
                    step="0.10"
                    min="0.01"
                    required
                    value={modalDraft.price_ai_hybrid}
                    onChange={(e) =>
                      setModalDraft((prev) =>
                        prev
                          ? { ...prev, price_ai_hybrid: e.target.value }
                          : null
                      )
                    }
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm tabular-nums text-slate-900 focus:border-[#1B3B5A] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-xs font-medium text-slate-800 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={modalDraft.is_active}
                  onChange={(e) =>
                    setModalDraft((prev) =>
                      prev ? { ...prev, is_active: e.target.checked } : null
                    )
                  }
                  className="h-4 w-4 rounded border-slate-300 text-[#1B3B5A] focus:ring-[#1B3B5A]"
                />
                <span>Im öffentlichen Kundenkatalog sichtbar (Aktiv)</span>
              </label>

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  disabled={savingModal}
                  onClick={() => setModalDraft(null)}
                  className="min-h-[40px] rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Abbrechen
                </button>
                <button
                  type="submit"
                  disabled={savingModal}
                  className="min-h-[40px] rounded-lg bg-[#1B3B5A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#132B42] disabled:opacity-60 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
                >
                  {savingModal ? 'Speichert…' : 'Änderungen speichern'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
