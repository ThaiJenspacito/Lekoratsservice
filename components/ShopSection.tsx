'use client';

import React, { useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CreditCard,
  Search,
  ShoppingBag,
  SlidersHorizontal,
} from 'lucide-react';
import { formatEuro } from '@/lib/catalog';
import { pickLocalized } from '@/lib/i18n/config';
import {
  SHOP_CATEGORIES,
  SHOP_PRODUCTS,
  filterAndSortShopProducts,
  getShopVariant,
  type ShopCategoryId,
  type ShopProduct,
  type ShopSort,
} from '@/lib/shop';
import { useApp } from './Providers';

const emptySubscribe = () => () => {};

interface ShopSectionProps {
  syncUrl?: boolean;
  compactHomePreview?: boolean;
  showFullShopLink?: boolean;
}

const HOME_FEATURED_IDS = new Set([
  'shop-book-1',
  'shop-book-7',
  'shop-audiobook-studio',
  'shop-cover-design-kit',
  'shop-editing-course',
  'shop-platform-quota-pass',
]);

function parseShopCategory(raw: string | null): ShopCategoryId | 'all' {
  if (raw && (SHOP_CATEGORIES as readonly string[]).includes(raw)) {
    return raw as ShopCategoryId;
  }
  return 'all';
}

function parseShopSort(raw: string | null): ShopSort {
  if (
    raw === 'featured' ||
    raw === 'price_asc' ||
    raw === 'price_desc' ||
    raw === 'title'
  ) {
    return raw;
  }
  return 'featured';
}

export function ShopSection({
  syncUrl = false,
  compactHomePreview = false,
  showFullShopLink = false,
}: ShopSectionProps) {
  const { locale, t, cartSummary, addToCart, openCart, openStripeCheckout } =
    useApp();
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const displayCartCount = isHydrated ? cartSummary.itemCount : 0;
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const s = t.shop;

  const urlState = useMemo(
    () => ({
      category: parseShopCategory(searchParams.get('shopCategory')),
      query: searchParams.get('shopQ') ?? '',
      sort: parseShopSort(searchParams.get('shopSort')),
    }),
    [searchParams]
  );

  const [localCategory, setLocalCategory] = useState<ShopCategoryId | 'all'>(
    urlState.category
  );
  const [localQuery, setLocalQuery] = useState(urlState.query);
  const [localSort, setLocalSort] = useState<ShopSort>(urlState.sort);
  const [expandedInline, setExpandedInline] = useState(false);

  const activeCategory = syncUrl ? urlState.category : localCategory;
  const activeQuery = syncUrl ? urlState.query : localQuery;
  const activeSort = syncUrl ? urlState.sort : localSort;

  function updateFilters(next: {
    category?: ShopCategoryId | 'all';
    query?: string;
    sort?: ShopSort;
  }) {
    const merged = {
      category: next.category ?? activeCategory,
      query: next.query ?? activeQuery,
      sort: next.sort ?? activeSort,
    };

    setLocalCategory(merged.category);
    setLocalQuery(merged.query);
    setLocalSort(merged.sort);

    if (syncUrl && typeof window !== 'undefined') {
      const params = new URLSearchParams();
      if (merged.category !== 'all') params.set('shopCategory', merged.category);
      if (merged.query.trim()) params.set('shopQ', merged.query.trim());
      if (merged.sort !== 'featured') params.set('shopSort', merged.sort);
      const qs = params.toString();
      window.history.replaceState(
        null,
        '',
        qs ? `${pathname}?${qs}` : pathname
      );
    }
  }

  const allMatchingProducts = useMemo(
    () =>
      filterAndSortShopProducts(
        SHOP_PRODUCTS,
        { category: activeCategory, query: activeQuery, sort: activeSort },
        locale
      ),
    [activeCategory, activeQuery, activeSort, locale]
  );

  const showingCompactHomeSlice =
    compactHomePreview &&
    !expandedInline &&
    activeCategory === 'all' &&
    activeQuery.trim().length === 0 &&
    activeSort === 'featured';

  const visibleProducts = useMemo(() => {
    if (!showingCompactHomeSlice) return allMatchingProducts;
    return allMatchingProducts.filter((p) => HOME_FEATURED_IDS.has(p.id));
  }, [allMatchingProducts, showingCompactHomeSlice]);

  const countText =
    allMatchingProducts.length === 1
      ? s.resultCountSingular
      : s.resultCountPlural.replace(
          '{count}',
          String(allMatchingProducts.length)
        );

  const returnPath = syncUrl ? '/shop' : '/';

  return (
    <section
      id="shop"
      data-testid="shop-section"
      className="py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Section Heading & Direct Bag Trigger */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#1B3B5A] dark:text-sky-300">
              {s.kicker}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl [text-wrap:balance] dark:text-slate-50">
              {s.title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {s.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={openCart}
              data-testid="shop-open-bag-btn"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300/90 bg-white/90 px-4 py-2 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] dark:border-white/15 dark:bg-slate-900/80 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="h-4 w-4 text-[#1B3B5A] dark:text-sky-300" aria-hidden="true" />
              <span>{s.openBagCta}</span>
              <span
                data-testid="shop-bag-count"
                className="font-mono text-xs font-semibold tabular-nums text-[#1B3B5A] dark:text-sky-300"
              >
                ({displayCartCount})
              </span>
            </button>

            {showFullShopLink && (
              <Link
                href="/shop"
                data-testid="shop-full-link"
                className="inline-flex min-h-[42px] items-center gap-1.5 text-sm font-semibold text-[#1B3B5A] hover:underline hover:underline-offset-4 dark:text-sky-300 whitespace-nowrap shrink-0"
              >
                <span>{s.viewFullShopLink}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>

        {/* Glassmorphism Filter & Search Bar */}
        <div className="glass-surface mt-8 rounded-2xl p-4 sm:p-5">
          <div className="flex flex-col gap-3.5">
            <div
              role="tablist"
              aria-label={s.title}
              className="flex flex-wrap items-center gap-2"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === 'all'}
                data-testid="shop-filter-all"
                onClick={() => updateFilters({ category: 'all' })}
                className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeCategory === 'all'
                    ? 'bg-[#1B3B5A] text-white dark:bg-slate-100 dark:text-slate-950'
                    : 'bg-slate-100/80 text-slate-700 hover:bg-slate-200/80 hover:text-slate-950 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
                }`}
              >
                {s.allCategoriesFilter}
              </button>

              {SHOP_CATEGORIES.map((categoryId) => {
                const selected = activeCategory === categoryId;
                return (
                  <button
                    key={categoryId}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    data-testid={`shop-filter-${categoryId}`}
                    onClick={() => updateFilters({ category: categoryId })}
                    className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      selected
                        ? 'bg-[#1B3B5A] text-white dark:bg-slate-100 dark:text-slate-950'
                        : 'bg-slate-100/80 text-slate-700 hover:bg-slate-200/80 hover:text-slate-950 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
                    }`}
                  >
                    {s.categories[categoryId]}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-200/70 pt-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-1">
                <div className="relative flex-1 sm:max-w-sm">
                  <label htmlFor="shop-search-input" className="sr-only">
                    {s.searchLabel}
                  </label>
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="shop-search-input"
                    data-testid="shop-search-input"
                    type="search"
                    value={activeQuery}
                    onChange={(e) => updateFilters({ query: e.target.value })}
                    placeholder={s.searchPlaceholder}
                    className="min-h-[44px] w-full rounded-lg border border-slate-300/90 bg-white/90 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1B3B5A] focus:outline-none focus:ring-2 focus:ring-[#1B3B5A]/20 dark:border-white/15 dark:bg-slate-950/70 dark:text-slate-100 dark:placeholder:text-slate-500"
                  />
                </div>

                <div className="relative flex items-center">
                  <label htmlFor="shop-sort-select" className="sr-only">
                    {s.sortLabel}
                  </label>
                  <SlidersHorizontal
                    className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400"
                    aria-hidden="true"
                  />
                  <select
                    id="shop-sort-select"
                    data-testid="shop-sort-select"
                    value={activeSort}
                    onChange={(e) =>
                      updateFilters({ sort: e.target.value as ShopSort })
                    }
                    className="min-h-[44px] w-full rounded-lg border border-slate-300/90 bg-white/90 pl-9 pr-8 text-sm text-slate-900 focus:border-[#1B3B5A] focus:outline-none focus:ring-2 focus:ring-[#1B3B5A]/20 sm:w-auto dark:border-white/15 dark:bg-slate-950/70 dark:text-slate-100"
                  >
                    <option value="featured">{s.sortOptions.featured}</option>
                    <option value="price_asc">{s.sortOptions.price_asc}</option>
                    <option value="price_desc">{s.sortOptions.price_desc}</option>
                    <option value="title">{s.sortOptions.title}</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 sm:justify-end dark:text-slate-400">
                <span className="tabular-nums">{countText}</span>
                {(activeCategory !== 'all' ||
                  activeQuery.trim().length > 0 ||
                  activeSort !== 'featured') && (
                  <button
                    type="button"
                    data-testid="shop-reset-filters-btn"
                    onClick={() =>
                      updateFilters({
                        category: 'all',
                        query: '',
                        sort: 'featured',
                      })
                    }
                    className="font-semibold text-[#1B3B5A] hover:underline dark:text-sky-300"
                  >
                    {s.resetFilters}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Product Grid or Empty State */}
        {visibleProducts.length > 0 ? (
          <>
            <div
              data-testid="shop-products-grid"
              className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {visibleProducts.map((product) => (
                <ShopProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={(variantId) =>
                    addToCart(product.id, variantId, 1)
                  }
                  onBuyDirect={(variantId) =>
                    openStripeCheckout({
                      kind: 'shop_cart',
                      items: [
                        {
                          productId: product.id,
                          variantId,
                          quantity: 1,
                        },
                      ],
                      locale,
                      returnPath,
                    })
                  }
                />
              ))}
            </div>

            {showingCompactHomeSlice &&
              allMatchingProducts.length > visibleProducts.length && (
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    data-testid="shop-expand-all-btn"
                    onClick={() => setExpandedInline(true)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white/90 px-5 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-slate-900/80 dark:text-slate-100 dark:hover:bg-slate-800"
                  >
                    {s.showAllInlineCta.replace(
                      '{count}',
                      String(allMatchingProducts.length)
                    )}
                  </button>
                  <Link
                    href="/shop"
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#1B3B5A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132B42] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
                  >
                    <span>{s.viewFullShopLink}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              )}
          </>
        ) : (
          <div
            data-testid="shop-empty-state"
            className="glass-surface mt-8 rounded-2xl px-6 py-12 text-center"
          >
            <h3 className="font-serif text-xl font-semibold text-slate-900 dark:text-slate-100">
              {s.emptyTitle}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
              {s.emptyBody}
            </p>
            <button
              type="button"
              onClick={() =>
                updateFilters({
                  category: 'all',
                  query: '',
                  sort: 'featured',
                })
              }
              className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#1B3B5A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132B42] dark:bg-slate-100 dark:text-slate-950"
            >
              {s.resetFilters}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function ShopProductCard({
  product,
  onAddToCart,
  onBuyDirect,
}: {
  product: ShopProduct;
  onAddToCart: (variantId: string) => void;
  onBuyDirect: (variantId: string) => void;
}) {
  const { locale, t } = useApp();
  const s = t.shop;

  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0].id
  );
  const [imgError, setImgError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const selectedVariant =
    getShopVariant(product, selectedVariantId) ?? product.variants[0];
  const title = pickLocalized(product.title, locale);
  const description = pickLocalized(product.description, locale);
  const categoryLabel = s.categories[product.category];
  const deliveryLabel = pickLocalized(product.deliveryNote, locale);

  function handleAdd() {
    onAddToCart(selectedVariant.id);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  }

  return (
    <article
      data-testid={`shop-card-${product.id}`}
      className="group glass-surface flex flex-col justify-between overflow-hidden rounded-2xl transition-transform duration-200 hover:-translate-y-0.5"
    >
      <div>
        {/* Uniform 4:3 Product Media Surface */}
        <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-slate-200/70 bg-slate-100 dark:border-white/10 dark:bg-slate-900">
          {product.image && !imgError ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image}
              alt={title}
              loading="eager"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div
              className="flex h-full w-full flex-col justify-between p-6"
              style={{
                backgroundColor: product.fallbackSpineColor ?? '#1F3A3D',
                color: product.fallbackTextColor ?? '#F3EFE6',
              }}
            >
              <span className="text-xs opacity-75">{t.meta.siteName}</span>
              <div className="my-auto border-y border-white/20 py-4">
                <span className="block text-[11px] opacity-75">
                  {categoryLabel}
                </span>
                <p className="mt-1 font-serif text-xl font-semibold leading-snug">
                  {title}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs opacity-80">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{deliveryLabel}</span>
              </span>
            </div>
          )}
        </div>

        {/* Clean Unboxed Metadata & Editorial Title */}
        <div className="p-5 pb-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
            <span className="font-semibold text-[#1B3B5A] dark:text-sky-300">
              {categoryLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>{deliveryLabel}</span>
          </div>

          <h3 className="mt-2 font-serif text-lg font-semibold leading-snug text-slate-950 dark:text-slate-50">
            <Link
              href={product.detailHref}
              className="transition-colors hover:text-[#1B3B5A] dark:hover:text-sky-300"
            >
              {title}
            </Link>
          </h3>

          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {description}
          </p>
        </div>
      </div>

      {/* Variant Selector + Contiguous Price & Purchase Actions */}
      <div className="p-5 pt-4">
        {product.variants.length > 1 && (
          <div className="mb-4">
            <span className="sr-only">{s.variantSelectLabel}</span>
            <div
              role="radiogroup"
              aria-label={`${s.variantSelectLabel}: ${title}`}
              className="flex flex-wrap gap-1.5"
            >
              {product.variants.map((variant) => {
                const active = variant.id === selectedVariant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    data-testid={`shop-variant-${product.id}-${variant.id}`}
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`min-h-[34px] rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'border-[#1B3B5A] bg-[#1B3B5A] text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-950'
                        : 'border-slate-200 bg-white/85 text-slate-700 hover:border-slate-400 dark:border-white/15 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:border-white/30'
                    }`}
                  >
                    {pickLocalized(variant.label, locale)}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="border-t border-slate-200/80 pt-3.5 dark:border-white/10">
          <div className="flex items-baseline justify-between gap-2">
            <span
              data-testid={`shop-price-${product.id}`}
              className="font-mono text-lg font-semibold tabular-nums text-slate-950 dark:text-slate-50"
            >
              {formatEuro(selectedVariant.priceEur, locale)}
            </span>
            <Link
              href={product.detailHref}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 transition-colors hover:text-[#1B3B5A] dark:text-slate-400 dark:hover:text-sky-300 whitespace-nowrap"
            >
              <span>{s.viewProductDetails}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {selectedVariant.sublabel && (
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {pickLocalized(selectedVariant.sublabel, locale)}
            </p>
          )}

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              data-testid={`shop-add-${product.id}`}
              onClick={handleAdd}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#1B3B5A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132B42] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white whitespace-nowrap"
            >
              {justAdded ? (
                <>
                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{s.addedToCartFeedback}</span>
                </>
              ) : (
                <>
                  <ShoppingBag
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{s.addToCartCta}</span>
                </>
              )}
            </button>

            <button
              type="button"
              data-testid={`shop-buy-${product.id}`}
              onClick={() => onBuyDirect(selectedVariant.id)}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white/95 px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] dark:border-white/20 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <CreditCard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{s.buyDirectCta}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
