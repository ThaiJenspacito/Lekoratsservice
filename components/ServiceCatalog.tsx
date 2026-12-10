'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Calculator,
  Check,
  RefreshCw,
} from 'lucide-react';
import {
  CATEGORY_DISPLAY_META,
  CHARS_PER_NORMPAGE,
  LEKTORAT_SERVICE_CATEGORIES,
  calculateNormPagesFromChars,
  calculateServiceTotal,
  formatEurDe,
  type LektoratServiceCategory,
  type LektoratServiceDto,
  type ServiceTariffMode,
} from '@/src/lib/lektorat-services';

type CategoryFilter = 'all' | LektoratServiceCategory;

const CHAR_PRESETS = [
  { label: 'Kurztext (7.500 Z.)', chars: 7500 },
  { label: 'Kapitel / Thesis (45.000 Z.)', chars: 45000 },
  { label: 'Sachbuch (150.000 Z.)', chars: 150000 },
  { label: 'Roman (300.000 Z.)', chars: 300000 },
];

export function ServiceCatalog() {
  const [services, setServices] = useState<LektoratServiceDto[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [tariff, setTariff] = useState<ServiceTariffMode>('classic');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [charCount, setCharCount] = useState<number>(45000);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(
    null
  );

  const fetchActiveServices = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const response = await fetch('/api/services', {
        method: 'GET',
        cache: 'no-store',
      });
      const payload = (await response.json()) as {
        services?: LektoratServiceDto[];
        error?: string;
      };

      if (!response.ok) {
        throw new Error(
          payload.error || 'Aktive Service-Pakete konnten nicht geladen werden.'
        );
      }

      const activeList = Array.isArray(payload.services)
        ? payload.services
        : [];
      setServices(activeList);
      setSelectedServiceId((prev) => {
        if (prev && activeList.some((item) => item.id === prev)) {
          return prev;
        }
        return activeList[0]?.id ?? null;
      });
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Service-Katalog konnte nicht geladen werden.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchActiveServices();
  }, [fetchActiveServices]);

  const normPages = useMemo(
    () => calculateNormPagesFromChars(charCount),
    [charCount]
  );

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const cat of LEKTORAT_SERVICE_CATEGORIES) {
      map[cat] = services.filter((s) => s.category === cat).length;
    }
    return map;
  }, [services]);

  const visibleServices = useMemo(() => {
    if (categoryFilter === 'all') return services;
    return services.filter((service) => service.category === categoryFilter);
  }, [services, categoryFilter]);

  const groupedVisibleServices = useMemo(() => {
    const categoriesToRender =
      categoryFilter === 'all'
        ? LEKTORAT_SERVICE_CATEGORIES
        : [categoryFilter];

    return categoriesToRender
      .map((category) => ({
        category,
        meta: CATEGORY_DISPLAY_META[category],
        items: visibleServices.filter((item) => item.category === category),
      }))
      .filter((group) => group.items.length > 0);
  }, [categoryFilter, visibleServices]);

  const selectedService = useMemo(() => {
    if (!selectedServiceId) return visibleServices[0] ?? services[0] ?? null;
    return (
      services.find((item) => item.id === selectedServiceId) ??
      visibleServices[0] ??
      services[0] ??
      null
    );
  }, [services, visibleServices, selectedServiceId]);

  const selectedCalculation = useMemo(() => {
    if (!selectedService) return null;
    return calculateServiceTotal(selectedService, charCount, tariff);
  }, [selectedService, charCount, tariff]);

  return (
    <section
      id="service-katalog"
      data-testid="service-catalog-section"
      className="border-b border-slate-200/80 bg-white py-16 sm:py-24 dark:border-slate-800 dark:bg-[#0B0F14]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Kopfzeile + Globaler Tarif-Umschalter */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Lektorats-Servicekatalog · 4 Fachbereiche
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl [text-wrap:balance] dark:text-slate-50">
              Lektorat & Textprüfung nach Maß – Klassisch oder KI-Hybrid
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Wähle dein passendes Leistungspaket, schalte alle Preise live
              zwischen manuellem Lektorat und Smart KI-Hybrid um und berechne
              deinen Gesamtpreis direkt über deine Zeichenanzahl.
            </p>
          </div>

          {/* Globaler Tarif-Umschalter */}
          <div className="flex flex-col gap-2 lg:items-end">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Tarif wählen
            </span>
            <div
              role="radiogroup"
              aria-label="Tarif wählen: Klassisch Manuell vs. Smart KI-Hybrid"
              className="inline-flex rounded-xl border border-slate-300 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-900"
            >
              <button
                type="button"
                role="radio"
                aria-checked={tariff === 'classic'}
                data-testid="tariff-switch-classic"
                onClick={() => setTariff('classic')}
                className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  tariff === 'classic'
                    ? 'bg-[#1B3B5A] text-white shadow-xs dark:bg-slate-100 dark:text-slate-950'
                    : 'text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                Klassisch (Manuell)
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={tariff === 'ai_hybrid'}
                data-testid="tariff-switch-ai-hybrid"
                onClick={() => setTariff('ai_hybrid')}
                className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  tariff === 'ai_hybrid'
                    ? 'bg-[#1B3B5A] text-white shadow-xs dark:bg-slate-100 dark:text-slate-950'
                    : 'text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                Smart KI-Hybrid (bis −45 %)
              </button>
            </div>
          </div>
        </div>

        {/* Integrierter Normseiten-Rechner (Zeichenanzahl ÷ 1.500) */}
        <div
          data-testid="normseiten-rechner"
          className="mt-8 grid gap-6 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 sm:p-6 lg:grid-cols-12 dark:border-slate-800 dark:bg-slate-900/70"
        >
          <div className="space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Calculator
                  className="h-4 w-4 text-[#1B3B5A] dark:text-sky-300"
                  aria-hidden="true"
                />
                <h3 className="text-sm font-semibold text-slate-950 dark:text-slate-100">
                  Normseiten-Rechner (1 Normseite = 1.500 Zeichen inkl. Leerzeichen)
                </h3>
              </div>
              <span
                data-testid="rechner-normpages-readout"
                className="font-mono text-xs font-semibold tabular-nums text-[#1B3B5A] dark:text-sky-300"
              >
                {charCount.toLocaleString('de-DE')} ÷ {CHARS_PER_NORMPAGE.toLocaleString('de-DE')} ={' '}
                {normPages.toLocaleString('de-DE')} Normseiten
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-12 sm:items-center">
              <div className="sm:col-span-5">
                <label
                  htmlFor="catalog-char-count"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400"
                >
                  Zeichenanzahl deines Textes
                </label>
                <input
                  id="catalog-char-count"
                  data-testid="rechner-char-input"
                  type="number"
                  min={1500}
                  max={600000}
                  step={1500}
                  value={charCount}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setCharCount(
                      Number.isFinite(next) ? Math.max(0, Math.min(600000, next)) : 0
                    );
                  }}
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm font-semibold tabular-nums text-slate-900 focus:border-[#1B3B5A] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="sm:col-span-7">
                <label
                  htmlFor="catalog-char-slider"
                  className="sr-only"
                >
                  Zeichenanzahl-Schieberegler
                </label>
                <input
                  id="catalog-char-slider"
                  type="range"
                  min={1500}
                  max={360000}
                  step={1500}
                  value={Math.min(360000, Math.max(1500, charCount))}
                  onChange={(e) => setCharCount(Number(e.target.value))}
                  className="mt-3 w-full cursor-pointer accent-[#1B3B5A] dark:accent-sky-400"
                />
                <div className="mt-1 flex justify-between font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                  <span>1.500 Z. (1 NS)</span>
                  <span>150.000 Z. (100 NS)</span>
                  <span>360.000 Z. (240 NS)</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {CHAR_PRESETS.map((preset) => (
                <button
                  key={preset.chars}
                  type="button"
                  onClick={() => setCharCount(preset.chars)}
                  className={`min-h-[34px] rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    charCount === preset.chars
                      ? 'border-[#1B3B5A] bg-[#1B3B5A] text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-950'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Live-Preiszusammenfassung für das gewählte Paket */}
          <div className="flex flex-col justify-between border-t border-slate-200 pt-4 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0 dark:border-slate-800">
            {selectedService && selectedCalculation ? (
              <>
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Ausgewähltes Paket ·{' '}
                    {tariff === 'classic'
                      ? 'Klassisch (Manuell)'
                      : 'Smart KI-Hybrid'}
                  </p>
                  <p
                    data-testid="rechner-selected-title"
                    className="mt-1 font-serif text-lg font-semibold text-slate-950 dark:text-slate-50"
                  >
                    {selectedService.title}
                  </p>
                  <p className="mt-1 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
                    {selectedCalculation.isFlatFee
                      ? `Pauschalpreis (${formatEurDe(selectedCalculation.unitPrice)})`
                      : `${selectedCalculation.normPages.toLocaleString('de-DE')} Normseiten × ${formatEurDe(
                          selectedCalculation.unitPrice
                        )} (${selectedService.billing_unit})`}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <span className="block text-xs text-slate-500 dark:text-slate-400">
                      Berechneter Gesamtpreis
                    </span>
                    <span
                      data-testid="rechner-total-price"
                      className="font-mono text-2xl font-semibold tabular-nums text-slate-950 dark:text-slate-50"
                    >
                      {formatEurDe(selectedCalculation.totalPrice)}
                    </span>
                    {tariff === 'ai_hybrid' &&
                      selectedCalculation.savingsEur > 0 && (
                        <span className="mt-0.5 block font-mono text-xs font-medium tabular-nums text-emerald-700 dark:text-emerald-400">
                          Du sparst {formatEurDe(selectedCalculation.savingsEur)}{' '}
                          (−{selectedCalculation.savingsPercent} %) vs. Klassisch
                        </span>
                      )}
                  </div>

                  <Link
                    href="/#contact"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#1B3B5A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132B42] whitespace-nowrap dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
                  >
                    <span>Paket anfragen</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Wähle unten ein aktives Service-Paket aus, um den Gesamtpreis zu
                berechnen.
              </p>
            )}
          </div>
        </div>

        {/* Kategorie-Filterleiste */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Service-Kategorien filtern"
            className="flex flex-wrap items-center gap-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={categoryFilter === 'all'}
              onClick={() => setCategoryFilter('all')}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                categoryFilter === 'all'
                  ? 'bg-[#1B3B5A] text-white dark:bg-slate-100 dark:text-slate-950'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              Alle ({services.length})
            </button>
            {LEKTORAT_SERVICE_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={categoryFilter === category}
                onClick={() => setCategoryFilter(category)}
                className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  categoryFilter === category
                    ? 'bg-[#1B3B5A] text-white dark:bg-slate-100 dark:text-slate-950'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {category} ({categoryCounts[category] ?? 0})
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void fetchActiveServices()}
            disabled={loading}
            className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-[#1B3B5A] dark:text-slate-400 dark:hover:text-sky-300"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Katalog aktualisieren</span>
          </button>
        </div>

        {/* Fehlerzustand */}
        {errorMessage && (
          <div
            role="alert"
            className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900 dark:border-rose-700/50 dark:bg-rose-950/40 dark:text-rose-200"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => void fetchActiveServices()}
              className="rounded-md border border-rose-300 px-3 py-1 text-xs font-semibold hover:bg-rose-100 dark:border-rose-700 dark:hover:bg-rose-900/50"
            >
              Erneut laden
            </button>
          </div>
        )}

        {/* Ladezustand */}
        {loading && services.length === 0 && (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {[1, 2, 3, 4].map((skeleton) => (
              <div
                key={skeleton}
                className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-900/60"
              />
            ))}
          </div>
        )}

        {/* Leerer Zustand */}
        {!loading && !errorMessage && groupedVisibleServices.length === 0 && (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center dark:border-slate-800 dark:bg-slate-900/60">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              In dieser Kategorie sind aktuell keine aktiven Angebote
              freigeschaltet.
            </p>
          </div>
        )}

        {/* Gruppierte aktive Service-Pakete */}
        <div className="mt-10 space-y-12">
          {groupedVisibleServices.map(({ category, meta, items }) => (
            <div key={category}>
              <div className="border-b border-slate-200 pb-3 dark:border-slate-800">
                <h3 className="font-serif text-2xl font-semibold text-slate-950 dark:text-slate-50">
                  {meta.heading}
                </h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  {meta.subtitle}
                </p>
              </div>

              <div className="mt-6 grid gap-6 md:grid-cols-2">
                {items.map((service) => {
                  const isSelected = selectedService?.id === service.id;
                  const calc = calculateServiceTotal(service, charCount, tariff);

                  return (
                    <article
                      key={service.id}
                      data-testid={`catalog-service-card-${service.sort_order}`}
                      className={`flex flex-col justify-between rounded-2xl border bg-white p-6 transition-colors dark:bg-slate-900/75 ${
                        isSelected
                          ? 'border-[#1B3B5A] ring-1 ring-[#1B3B5A] dark:border-sky-400 dark:ring-sky-400'
                          : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-mono font-semibold text-[#1B3B5A] dark:text-sky-300">
                                {String(service.sort_order).padStart(2, '0')}.
                              </span>{' '}
                              {service.category} · {service.billing_unit}
                            </p>
                            <h4 className="mt-1 font-serif text-xl font-semibold text-slate-950 dark:text-slate-50">
                              {service.title}
                            </h4>
                          </div>

                          <div className="shrink-0 text-right font-mono tabular-nums">
                            <span
                              data-testid={`catalog-unit-price-${service.sort_order}`}
                              className="block text-lg font-semibold text-slate-950 dark:text-slate-50"
                            >
                              {formatEurDe(calc.unitPrice)}
                            </span>
                            <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                              {service.billing_unit}
                            </span>
                          </div>
                        </div>

                        <p className="mt-3 text-sm font-semibold text-[#1B3B5A] dark:text-sky-300">
                          {service.hook}
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {service.description}
                        </p>

                        <ul className="mt-4 space-y-2 border-t border-slate-200/80 pt-3.5 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:text-slate-300">
                          {service.features.map((feat, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <Check
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1B3B5A] dark:text-sky-300"
                                aria-hidden="true"
                              />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>

                        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                          {service.target_audience}
                        </p>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-4 dark:border-slate-800">
                        <div className="font-mono text-xs tabular-nums">
                          <span className="text-slate-500 dark:text-slate-400">
                            {calc.isFlatFee
                              ? 'Gesamt (Pauschal): '
                              : `Gesamt (${calc.normPages} NS): `}
                          </span>
                          <span
                            data-testid={`catalog-total-price-${service.sort_order}`}
                            className="font-semibold text-slate-950 dark:text-slate-50"
                          >
                            {formatEurDe(calc.totalPrice)}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedServiceId(service.id)}
                          className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                            isSelected
                              ? 'bg-[#1B3B5A] text-white dark:bg-slate-100 dark:text-slate-950'
                              : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                          }`}
                        >
                          {isSelected ? 'Im Rechner ausgewählt' : 'Im Rechner wählen'}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
