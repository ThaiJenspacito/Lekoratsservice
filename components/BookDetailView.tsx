'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  CreditCard,
  ExternalLink,
  ShoppingBag,
} from 'lucide-react';
import { BOOKS, type Book, type BookFormatOption } from '@/lib/books';
import { formatEuro, getRelatedBooks } from '@/lib/catalog';
import { pickLocalized } from '@/lib/i18n/config';
import { Book3D } from './Book3D';
import { BookTiltCard } from './BookTiltCard';
import { ReadingSampleModal } from './ReadingSampleModal';
import { useApp } from './Providers';

interface BookDetailViewProps {
  book: Book;
}

export function BookDetailView({ book }: BookDetailViewProps) {
  const { locale, t, openStripeCheckout, addToCart, openCart } = useApp();
  const [selectedFormat, setSelectedFormat] = useState<BookFormatOption>(
    book.formats[0]
  );
  const [sampleModalBook, setSampleModalBook] = useState<Book | null>(null);

  const categoryLabel = t.categories[book.category].label;
  const relatedBooks = getRelatedBooks(BOOKS, book, 3);

  return (
    <div className="py-8 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Semantic Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="mb-8">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
            <li>
              <Link href="/" className="hover:text-slate-950 dark:hover:text-white">
                {t.bookDetail.home}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5" />
            </li>
            <li>
              <Link href="/books" className="hover:text-slate-950 dark:hover:text-white">
                {t.bookDetail.books}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5" />
            </li>
            <li>
              <Link
                href={`/books?category=${book.category}`}
                className="hover:text-slate-950 dark:hover:text-white"
              >
                {categoryLabel}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5" />
            </li>
            <li
              aria-current="page"
              className="font-semibold text-slate-900 dark:text-slate-100"
            >
              {pickLocalized(book.title, locale)}
            </li>
          </ol>
        </nav>

        {/* Contiguous PDP Two-Column Layout */}
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Sticky 3D Book Preview Stage (No backdrop-blur over WebGL) */}
          <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-6 lg:sticky lg:top-24 lg:col-span-5 dark:border-white/10 dark:bg-slate-900/90">
            <Book3D book={book} size="detail" showAngleControls />
          </div>

          {/* Contiguous Purchase & Editorial Information Module */}
          <div className="space-y-8 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                <span className="font-semibold text-[#1B3B5A] dark:text-sky-300">
                  {categoryLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{book.year}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {book.pages} {t.catalog.pagesUnit}
                </span>
                <span aria-hidden="true">·</span>
                <span>{pickLocalized(book.language, locale)}</span>
              </div>

              <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl [text-wrap:balance] dark:text-slate-50">
                {pickLocalized(book.title, locale)}
              </h1>
              <p className="mt-2 text-lg text-slate-600 dark:text-slate-300">
                {pickLocalized(book.subtitle, locale)}
              </p>
            </div>

            {/* Edition Format Selector & Purchase CTA Block */}
            <div className="glass-surface rounded-2xl p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {t.bookDetail.formatsHeading}
                </span>
                <span className="font-mono text-2xl font-semibold tabular-nums text-slate-950 dark:text-slate-50">
                  {formatEuro(selectedFormat.priceEur, locale)}
                </span>
              </div>

              <div
                role="radiogroup"
                aria-label={t.bookDetail.formatsHeading}
                className="mt-3 grid gap-2 sm:grid-cols-3"
              >
                {book.formats.map((fmt) => {
                  const active = fmt.type === selectedFormat.type;
                  return (
                    <button
                      key={fmt.type}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelectedFormat(fmt)}
                      className={`min-h-[52px] rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                        active
                          ? 'border-[#1B3B5A] bg-[#1B3B5A] text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-950'
                          : 'border-slate-200 bg-white/80 text-slate-800 hover:border-slate-400 dark:border-white/15 dark:bg-slate-950/60 dark:text-slate-200'
                      }`}
                    >
                      <span className="block text-xs font-semibold">
                        {t.bookDetail.formatLabels[fmt.type]}
                      </span>
                      <span className="mt-0.5 block font-mono text-xs tabular-nums opacity-85">
                        {formatEuro(fmt.priceEur, locale)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSampleModalBook(book)}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#1B3B5A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132B42] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white whitespace-nowrap"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>{t.bookDetail.openSample}</span>
                </button>

                <button
                  type="button"
                  data-testid="book-add-cart-btn"
                  onClick={() => {
                    addToCart(`shop-${book.id}`, selectedFormat.type, 1);
                    openCart();
                  }}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white/95 px-5 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100 dark:border-white/20 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span>{t.shop.addToCartCta}</span>
                </button>

                <button
                  type="button"
                  data-testid="book-buy-stripe-btn"
                  onClick={() =>
                    openStripeCheckout({
                      kind: 'book',
                      bookSlug: book.slug,
                      bookFormat: selectedFormat.type,
                      quantity: 1,
                      locale,
                      returnPath: `/books/${book.slug}`,
                    })
                  }
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-[#1B3B5A] bg-white/95 px-5 py-2.5 text-sm font-semibold text-[#1B3B5A] transition-colors hover:bg-[#1B3B5A] hover:text-white dark:border-sky-300/60 dark:bg-slate-950 dark:text-sky-200 dark:hover:bg-sky-300 dark:hover:text-slate-950 whitespace-nowrap"
                >
                  <CreditCard className="h-4 w-4" aria-hidden="true" />
                  <span>{t.stripe.buyDirectStripeCta}</span>
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-200/80 pt-4 text-xs font-medium text-slate-600 dark:border-white/10 dark:text-slate-300">
                {/* TODO: Replace with live Amazon & Thalia affiliate/storefront links */}
                <a
                  href={book.purchaseLinks.amazon}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1 hover:text-slate-950 hover:underline dark:hover:text-white"
                >
                  <span>{t.bookDetail.buyAmazon}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href={book.purchaseLinks.thalia}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1 hover:text-slate-950 hover:underline dark:hover:text-white"
                >
                  <span>{t.bookDetail.buyThalia}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
                {t.bookDetail.checkoutNote}
              </p>
            </div>

            {/* Blurb */}
            <div>
              <h2 className="font-serif text-xl font-semibold text-slate-950 dark:text-slate-50">
                {t.bookDetail.blurbHeading}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-700 dark:text-slate-300">
                {pickLocalized(book.blurb, locale)}
              </p>
            </div>

            {/* Bibliographic Metadata Table */}
            <div className="border-t border-slate-200/80 pt-6 dark:border-white/10">
              <h2 className="font-serif text-xl font-semibold text-slate-950 dark:text-slate-50">
                {t.bookDetail.metadataHeading}
              </h2>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="flex justify-between gap-4 border-b border-slate-200/70 pb-2.5 text-sm dark:border-white/10">
                  <dt className="text-slate-500 dark:text-slate-400">
                    {t.bookDetail.metaFields.format}
                  </dt>
                  <dd className="font-medium text-slate-900 dark:text-slate-100">
                    {t.bookDetail.formatLabels[selectedFormat.type]}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-slate-200/70 pb-2.5 text-sm dark:border-white/10">
                  <dt className="text-slate-500 dark:text-slate-400">
                    {t.bookDetail.metaFields.isbn}
                  </dt>
                  <dd className="font-mono text-xs font-medium tabular-nums text-slate-900 dark:text-slate-100">
                    {selectedFormat.isbn}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-slate-200/70 pb-2.5 text-sm dark:border-white/10">
                  <dt className="text-slate-500 dark:text-slate-400">
                    {t.bookDetail.metaFields.pages}
                  </dt>
                  <dd className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                    {book.pages} {t.catalog.pagesUnit}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-slate-200/70 pb-2.5 text-sm dark:border-white/10">
                  <dt className="text-slate-500 dark:text-slate-400">
                    {t.bookDetail.metaFields.language}
                  </dt>
                  <dd className="font-medium text-slate-900 dark:text-slate-100">
                    {pickLocalized(book.language, locale)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-slate-200/70 pb-2.5 text-sm dark:border-white/10">
                  <dt className="text-slate-500 dark:text-slate-400">
                    {t.bookDetail.metaFields.year}
                  </dt>
                  <dd className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                    {book.year}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-slate-200/70 pb-2.5 text-sm dark:border-white/10">
                  <dt className="text-slate-500 dark:text-slate-400">
                    {t.bookDetail.metaFields.publisher}
                  </dt>
                  <dd className="font-medium text-slate-900 dark:text-slate-100">
                    {book.publisher}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Reviews */}
            {book.reviews.length > 0 && (
              <div className="border-t border-slate-200/80 pt-6 dark:border-white/10">
                <h2 className="font-serif text-xl font-semibold text-slate-950 dark:text-slate-50">
                  {t.bookDetail.reviewsHeading}
                </h2>
                <div className="mt-4 space-y-4">
                  {book.reviews.map((rev, idx) => (
                    <figure
                      key={idx}
                      className="rounded-xl border border-slate-200/80 bg-white/75 p-5 dark:border-white/10 dark:bg-slate-900/60"
                    >
                      <blockquote className="font-serif text-base italic leading-relaxed text-slate-800 dark:text-slate-200">
                        „{pickLocalized(rev.quote, locale)}“
                      </blockquote>
                      <figcaption className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                        <strong className="font-semibold text-slate-900 dark:text-slate-100">
                          {rev.author}
                        </strong>{' '}
                        · {pickLocalized(rev.source, locale)}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Related Books */}
        <div className="mt-20 border-t border-slate-200/80 pt-14 dark:border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-serif text-2xl font-semibold text-slate-950 dark:text-slate-50">
              {t.bookDetail.relatedHeading}
            </h2>
            <Link
              href="/books"
              className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#1B3B5A] hover:underline dark:text-sky-300"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{t.bookDetail.backToCatalog}</span>
            </Link>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedBooks.map((item) => (
              <BookTiltCard
                key={item.id}
                book={item}
                onOpenSample={(selected) => setSampleModalBook(selected)}
              />
            ))}
          </div>
        </div>
      </div>

      <ReadingSampleModal
        book={sampleModalBook}
        onClose={() => setSampleModalBook(null)}
        showDetailLink={sampleModalBook?.slug !== book.slug}
      />
    </div>
  );
}
