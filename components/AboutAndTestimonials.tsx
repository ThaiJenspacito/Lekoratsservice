'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ShieldCheck } from 'lucide-react';
import { TESTIMONIALS } from '@/lib/books';
import { pickLocalized } from '@/lib/i18n/config';
import { GoogleTestimonials } from './GoogleTestimonials';
import { useApp } from './Providers';

export function AboutAndTestimonials() {
  const { locale, t } = useApp();
  const [portraitError, setPortraitError] = useState(false);

  return (
    <section id="about" className="py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Author & Editor Bio Split */}
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-200 dark:border-white/10 dark:bg-slate-800">
              {!portraitError ? (
                <Image
                  src="/images/author_portrait_richard.jpg"
                  alt={`${t.meta.siteName} — ${t.about.kicker}`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 440px"
                  referrerPolicy="no-referrer"
                  onError={() => setPortraitError(true)}
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#1B3B5A] p-8 text-center font-serif text-2xl text-white">
                  {t.meta.siteName}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="text-xs font-medium text-[#1B3B5A] dark:text-sky-300">
                {t.about.kicker}
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl [text-wrap:balance] dark:text-slate-50">
                {t.about.title}
              </h2>
              <p className="mt-5 text-base font-medium leading-relaxed text-slate-800 sm:text-lg dark:text-slate-200">
                {t.about.bioLead}
              </p>
              <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {t.about.bioBody}
              </p>

              <dl className="mt-7 grid gap-4 border-t border-slate-200/80 pt-6 sm:grid-cols-2 dark:border-white/10">
                {t.about.credentials.map((item, idx) => (
                  <div key={idx}>
                    <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {item.label}
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="glass-surface mt-8 rounded-xl p-5">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#1B3B5A] dark:text-sky-300"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {t.about.ndaHeading}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {t.about.ndaBody}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Attributable Testimonials */}
        <div
          id="references"
          className="mt-20 border-t border-slate-200/80 pt-16 dark:border-white/10"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#1B3B5A] dark:text-sky-300">
              {t.about.testimonialsKicker}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-slate-50">
              {t.about.testimonialsTitle}
            </h2>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <figure
                key={item.id}
                className="glass-surface flex flex-col justify-between rounded-2xl p-6"
              >
                <div>
                  <p className="text-xs font-medium text-[#1B3B5A] dark:text-sky-300">
                    {pickLocalized(item.projectType, locale)}
                  </p>
                  <blockquote className="mt-3 font-serif text-base leading-relaxed text-slate-900 dark:text-slate-100">
                    „{pickLocalized(item.quote, locale)}“
                  </blockquote>
                </div>

                <figcaption className="mt-6 border-t border-slate-200/80 pt-4 dark:border-white/10">
                  <div className="text-sm font-semibold text-slate-950 dark:text-slate-50">
                    {item.name}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {pickLocalized(item.role, locale)}
                  </div>
                  <p className="mt-2.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                    {pickLocalized(item.outcome, locale)}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>

          <GoogleTestimonials />
        </div>
      </div>
    </section>
  );
}
