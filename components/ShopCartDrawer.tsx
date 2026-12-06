'use client';

import React, { useEffect, useMemo } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import {
  CreditCard,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { formatEuro } from '@/lib/catalog';
import { pickLocalized } from '@/lib/i18n/config';
import { useApp } from './Providers';

export function ShopCartDrawer() {
  const {
    locale,
    t,
    cartItems,
    cartSummary,
    cartOpen,
    closeCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    openStripeCheckout,
  } = useApp();

  const c = t.shop.cart;

  useEffect(() => {
    if (!cartOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeCart();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [cartOpen, closeCart]);

  const itemCountLabel = useMemo(() => {
    if (cartSummary.itemCount === 1) return c.itemsCountSingular;
    return c.itemsCountPlural.replace('{count}', String(cartSummary.itemCount));
  }, [cartSummary.itemCount, c]);

  function handleCheckoutCart() {
    if (cartItems.length === 0) return;
    const currentPath =
      typeof window !== 'undefined' && window.location.pathname === '/shop'
        ? '/shop'
        : '/';
    closeCart();
    openStripeCheckout({
      kind: 'shop_cart',
      items: cartItems,
      locale,
      returnPath: currentPath,
    });
  }

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div
          key="shop-cart-drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="shop-cart-drawer-title"
          data-testid="shop-cart-drawer"
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeCart();
          }}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="flex h-full w-full max-w-md flex-col border-l border-slate-200/90 bg-white/95 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/95"
          >
            {/* Drawer Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 px-6 py-5 dark:border-white/10">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-[#1B3B5A] dark:text-sky-300">
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span className="tabular-nums">{itemCountLabel}</span>
                </div>
                <h2
                  id="shop-cart-drawer-title"
                  className="mt-1 font-serif text-2xl font-semibold text-slate-950 dark:text-slate-50"
                >
                  {c.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {c.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label={c.closeCta}
                data-testid="cart-close-btn"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {cartSummary.items.length === 0 ? (
                <div
                  data-testid="cart-empty-state"
                  className="flex h-full flex-col items-center justify-center py-12 text-center"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-500 dark:border-white/15 dark:bg-slate-900 dark:text-slate-400">
                    <ShoppingBag className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-serif text-xl font-semibold text-slate-900 dark:text-slate-100">
                    {c.emptyTitle}
                  </h3>
                  <p className="mt-2 max-w-xs text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {c.emptyBody}
                  </p>
                  <Link
                    href="/shop"
                    onClick={closeCart}
                    className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#1B3B5A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132B42] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
                  >
                    {c.browseShopCta}
                  </Link>
                </div>
              ) : (
                <ul
                  data-testid="cart-items-list"
                  className="divide-y divide-slate-200/80 dark:divide-white/10"
                >
                  {cartSummary.items.map((line) => {
                    const title = pickLocalized(line.product.title, locale);
                    const variantLabel = pickLocalized(line.variant.label, locale);
                    const key = `${line.product.id}::${line.variant.id}`;

                    return (
                      <li
                        key={key}
                        data-testid={`cart-line-${line.product.id}-${line.variant.id}`}
                        className="flex gap-4 py-4 first:pt-0"
                      >
                        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200/80 bg-slate-100 dark:border-white/10 dark:bg-slate-900">
                          {line.product.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={line.product.image}
                              alt={title}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div
                              className="flex h-full w-full items-center justify-center p-2 text-center font-serif text-[10px] font-semibold leading-tight"
                              style={{
                                backgroundColor:
                                  line.product.fallbackSpineColor ?? '#1F3A3D',
                                color: line.product.fallbackTextColor ?? '#F3EFE6',
                              }}
                            >
                              {title}
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate font-serif text-sm font-semibold text-slate-950 dark:text-slate-50">
                                {title}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                                {variantLabel}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                removeFromCart(line.product.id, line.variant.id)
                              }
                              aria-label={`${c.removeItem}: ${title} (${variantLabel})`}
                              data-testid={`cart-remove-${line.product.id}-${line.variant.id}`}
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-white/10 dark:hover:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-3">
                            <div
                              role="group"
                              aria-label={`${c.quantityLabel}: ${title}`}
                              className="inline-flex items-center rounded-lg border border-slate-300/90 bg-white dark:border-white/15 dark:bg-slate-900"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  updateCartQuantity(
                                    line.product.id,
                                    line.variant.id,
                                    line.quantity - 1
                                  )
                                }
                                aria-label={`${c.decreaseQty}: ${title}`}
                                data-testid={`cart-dec-${line.product.id}-${line.variant.id}`}
                                className="inline-flex h-9 w-9 items-center justify-center text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                              >
                                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <span
                                data-testid={`cart-qty-${line.product.id}-${line.variant.id}`}
                                className="min-w-[2rem] text-center font-mono text-xs font-semibold tabular-nums text-slate-950 dark:text-slate-50"
                              >
                                {line.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateCartQuantity(
                                    line.product.id,
                                    line.variant.id,
                                    line.quantity + 1
                                  )
                                }
                                aria-label={`${c.increaseQty}: ${title}`}
                                data-testid={`cart-inc-${line.product.id}-${line.variant.id}`}
                                className="inline-flex h-9 w-9 items-center justify-center text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                              >
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>

                            <span className="font-mono text-sm font-semibold tabular-nums text-slate-950 dark:text-slate-50">
                              {formatEuro(line.lineTotalEur, locale)}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Drawer Footer */}
            {cartSummary.items.length > 0 && (
              <div className="border-t border-slate-200/80 bg-slate-50/90 px-6 py-5 dark:border-white/10 dark:bg-slate-900/90">
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {cartSummary.hasPhysicalItems
                    ? c.shippingPhysicalNote
                    : c.shippingDigitalNote}
                </p>

                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {c.subtotalLabel}
                  </span>
                  <span
                    data-testid="cart-subtotal"
                    className="font-mono text-2xl font-semibold tabular-nums text-[#1B3B5A] dark:text-sky-300"
                  >
                    {formatEuro(cartSummary.subtotalEur, locale)}
                  </span>
                </div>

                <div className="mt-4 flex flex-col gap-2">
                  <button
                    type="button"
                    data-testid="cart-checkout-stripe-btn"
                    onClick={handleCheckoutCart}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#1B3B5A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#132B42] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
                  >
                    <CreditCard className="h-4 w-4" aria-hidden="true" />
                    <span>{c.checkoutStripeCta}</span>
                  </button>
                  <button
                    type="button"
                    data-testid="cart-clear-btn"
                    onClick={clearCart}
                    className="inline-flex min-h-[40px] w-full items-center justify-center rounded-lg text-xs font-medium text-slate-600 transition-colors hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
                  >
                    {c.clearCartCta}
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
