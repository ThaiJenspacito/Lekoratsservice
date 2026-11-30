'use client';

import React, { useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import type { Book } from '@/lib/books';
import { pickLocalized } from '@/lib/i18n/config';
import { useApp } from './Providers';

export type BookViewAngle = 'front' | 'spine' | 'back';

interface Book3DProps {
  book: Book;
  size?: 'hero' | 'detail';
  showAngleControls?: boolean;
}

const Book3DCanvas = dynamic(
  () => import('./Book3DCanvas').then((mod) => mod.Book3DCanvas),
  { ssr: false }
);

const ANGLE_ROTATIONS: Record<BookViewAngle, { x: number; y: number }> = {
  front: { x: 4, y: -22 },
  spine: { x: 2, y: 68 },
  back: { x: 4, y: 162 },
};

let cachedWebGLSupport: boolean | null = null;

function canUseWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedWebGLSupport = false;
      return false;
    }
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedWebGLSupport = true;
    return true;
  } catch {
    cachedWebGLSupport = false;
    return false;
  }
}

function subscribeViewportMode(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  const mobileOrCoarse = window.matchMedia(
    '(max-width: 767px), (pointer: coarse)'
  );
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  mobileOrCoarse.addEventListener('change', callback);
  reducedMotion.addEventListener('change', callback);
  return () => {
    mobileOrCoarse.removeEventListener('change', callback);
    reducedMotion.removeEventListener('change', callback);
  };
}

function getDesktopWebGLSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  const mobileOrCoarse = window.matchMedia(
    '(max-width: 767px), (pointer: coarse)'
  ).matches;
  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  return !mobileOrCoarse && !reducedMotion && canUseWebGL();
}

function subscribeCompactViewport(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  const compact = window.matchMedia('(max-width: 440px)');
  compact.addEventListener('change', callback);
  return () => {
    compact.removeEventListener('change', callback);
  };
}

function getCompactViewportSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(max-width: 440px)').matches;
}

export function Book3D({
  book,
  size = 'hero',
  showAngleControls = true,
}: Book3DProps) {
  const { locale, t } = useApp();
  const [angle, setAngle] = useState<BookViewAngle>('front');
  const [pointerTilt, setPointerTilt] = useState({
    x: 0,
    y: 0,
    sheenX: 50,
    sheenY: 30,
  });
  const [imageError, setImageError] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const supportsDesktopWebGL = useSyncExternalStore(
    subscribeViewportMode,
    getDesktopWebGLSnapshot,
    () => false
  );
  const isCompactMobile = useSyncExternalStore(
    subscribeCompactViewport,
    getCompactViewportSnapshot,
    () => false
  );
  const useWebGL = supportsDesktopWebGL && !webglFailed;

  const baseRot = ANGLE_ROTATIONS[angle];
  const rotateX = baseRot.x + pointerTilt.x;
  const rotateY = baseRot.y + pointerTilt.y;

  const dimensions = isCompactMobile
    ? { width: 204, height: 294, depth: 30 }
    : size === 'hero'
      ? { width: 248, height: 356, depth: 36 }
      : { width: 272, height: 390, depth: 40 };
  const halfDepth = dimensions.depth / 2;

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    setPointerTilt({
      x: -relY * 14,
      y: relX * 18,
      sheenX: Math.round((relX + 0.5) * 100),
      sheenY: Math.round((relY + 0.5) * 100),
    });
  }

  function handlePointerLeave() {
    setPointerTilt({ x: 0, y: 0, sheenX: 50, sheenY: 30 });
  }

  const title = pickLocalized(book.title, locale);
  const subtitle = pickLocalized(book.subtitle, locale);
  const categoryLabel = t.categories[book.category].label;
  const primaryIsbn = book.formats[0]?.isbn ?? '';

  return (
    <div
      className="flex w-full max-w-full flex-col items-center overflow-hidden"
      data-renderer={useWebGL ? 'r3f-webgl' : 'css-3d-fallback'}
    >
      {useWebGL ? (
        <Book3DCanvas
          book={book}
          locale={locale}
          authorName={t.meta.siteName}
          categoryLabel={categoryLabel}
          pagesUnit={t.catalog.pagesUnit}
          angle={angle}
          size={size}
          onContextLost={() => setWebglFailed(true)}
        />
      ) : (
        /* High-Quality CSS-Only 3D Hardcover Fallback (Mobile / Coarse Touch / Reduced Motion) */
        <div
          className="book-scene relative flex w-full max-w-full items-center justify-center py-5 sm:py-8 select-none"
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 h-7 w-44 rounded-full bg-slate-900/20 blur-xl sm:w-52 dark:bg-black/60"
          />

          <div
            className="book-object relative"
            style={{
              width: `${dimensions.width}px`,
              height: `${dimensions.height}px`,
              transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
            }}
          >
            {/* FRONT COVER */}
            <div
              className="book-face absolute inset-0 overflow-hidden rounded-r-[6px] rounded-l-[2px] shadow-2xl"
              style={{
                transform: `translateZ(${halfDepth}px)`,
                backgroundColor: book.spineColor,
              }}
            >
              {book.coverImage && !imageError ? (
                <div className="relative h-full w-full">
                  <Image
                    src={book.coverImage}
                    alt={`${title} — ${t.meta.siteName}`}
                    fill
                    sizes="300px"
                    priority={size === 'hero'}
                    referrerPolicy="no-referrer"
                    onError={() => setImageError(true)}
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-slate-950/45" />
                  <div className="absolute inset-0 flex flex-col justify-between p-5 text-white">
                    <div className="flex items-center justify-between text-[11px] font-medium tracking-wider text-white/85">
                      <span>{t.meta.siteName}</span>
                      <span>{book.year}</span>
                    </div>
                    <div>
                      <p className="text-[11px] text-white/80">{categoryLabel}</p>
                      <h3 className="mt-1 font-serif text-xl font-semibold leading-snug text-white">
                        {title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-white/80">
                        {subtitle}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  className="flex h-full w-full flex-col justify-between border border-white/15 p-6"
                  style={{
                    backgroundColor: book.spineColor,
                    color: book.spineTextColor,
                  }}
                >
                  <div className="flex items-center justify-between text-[11px] opacity-80">
                    <span>{t.meta.siteName}</span>
                    <span>{book.year}</span>
                  </div>
                  <div className="my-auto border-y border-white/25 py-6">
                    <p className="text-[11px] opacity-75">{categoryLabel}</p>
                    <h3 className="mt-2 font-serif text-2xl font-semibold leading-tight">
                      {title}
                    </h3>
                    <p className="mt-3 text-xs leading-relaxed opacity-85">
                      {subtitle}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-[10px] opacity-70">
                    <span>{book.publisher}</span>
                    <span className="font-mono">Edition</span>
                  </div>
                </div>
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-3.5 bg-gradient-to-r from-black/35 via-white/15 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-200"
                style={{
                  background: `radial-gradient(circle at ${pointerTilt.sheenX}% ${pointerTilt.sheenY}%, rgba(255,255,255,0.22), transparent 58%)`,
                }}
              />
            </div>

            {/* LEFT SPINE */}
            <div
              className="book-face absolute top-0 left-0 flex h-full items-center justify-center overflow-hidden shadow-inner"
              style={{
                width: `${dimensions.depth}px`,
                backgroundColor: book.spineColor,
                color: book.spineTextColor,
                transform: `rotateY(-90deg) translateZ(${halfDepth}px)`,
              }}
            >
              <div
                className="flex items-center gap-3 whitespace-nowrap text-[11px] tracking-wide"
                style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
              >
                <span className="opacity-75">{t.meta.siteName}</span>
                <span aria-hidden="true">·</span>
                <span className="font-serif font-semibold">{title}</span>
              </div>
            </div>

            {/* RIGHT PAPER PAGE BLOCK */}
            <div
              aria-hidden="true"
              className="book-face book-pages-texture absolute top-[3px] right-0 shadow-inner"
              style={{
                width: `${dimensions.depth - 4}px`,
                height: `${dimensions.height - 6}px`,
                transform: `rotateY(90deg) translateZ(${dimensions.width - halfDepth - 2}px)`,
              }}
            />

            {/* TOP PAGE BLOCK */}
            <div
              aria-hidden="true"
              className="book-face book-pages-texture absolute top-0 left-[2px]"
              style={{
                width: `${dimensions.width - 4}px`,
                height: `${dimensions.depth - 4}px`,
                transform: `rotateX(90deg) translateZ(${halfDepth - 2}px)`,
              }}
            />

            {/* BACK COVER */}
            <div
              className="book-face absolute inset-0 flex flex-col justify-between rounded-l-[6px] rounded-r-[2px] border border-white/15 p-6 shadow-2xl"
              style={{
                backgroundColor: book.spineColor,
                color: book.spineTextColor,
                transform: `rotateY(180deg) translateZ(${halfDepth}px)`,
              }}
            >
              <div className="text-[11px] opacity-75">
                {categoryLabel} · {book.pages} {t.catalog.pagesUnit}
              </div>
              <p className="font-serif text-sm italic leading-relaxed opacity-95">
                {pickLocalized(book.backCoverQuote, locale)}
              </p>
              <div className="border-t border-white/20 pt-3 text-[11px] opacity-80">
                <div>{book.publisher}</div>
                <div className="mt-1 font-mono text-[10px]">ISBN {primaryIsbn}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAngleControls && (
        <div
          role="group"
          aria-label={title}
          className="mt-2 inline-flex items-center gap-1 rounded-lg border border-slate-200/90 bg-white/95 p-1 dark:border-white/15 dark:bg-slate-900/95"
        >
          {(['front', 'spine', 'back'] as BookViewAngle[]).map((view) => (
            <button
              key={view}
              type="button"
              onClick={() => setAngle(view)}
              aria-pressed={angle === view}
              className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                angle === view
                  ? 'bg-[#1B3B5A] text-white dark:bg-slate-100 dark:text-slate-950'
                  : 'text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              {t.hero.viewAngles[view]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
