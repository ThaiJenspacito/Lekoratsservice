import React from 'react';
import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-20 text-center">
      <div className="glass-surface w-full rounded-2xl p-8 sm:p-10">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#1B3B5A] dark:text-sky-300">
          404
        </p>
        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-slate-950 dark:text-slate-50">
          Page Not Found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          The requested page could not be found or may have moved within the editorial studio.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#1B3B5A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132B42] dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
          >
            Back to Home
          </Link>
          <Link
            href="/shop"
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white/90 px-5 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-slate-900/80 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            Studio Shop
          </Link>
        </div>
      </div>
    </section>
  );
}
