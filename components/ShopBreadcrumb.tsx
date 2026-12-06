'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { useApp } from './Providers';

export function ShopBreadcrumb() {
  const { t } = useApp();

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <nav aria-label="Breadcrumb" className="pt-2">
        <ol className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
          <li>
            <Link href="/" className="hover:text-slate-950 dark:hover:text-white">
              {t.bookDetail.home}
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3.5 w-3.5" />
          </li>
          <li
            aria-current="page"
            className="font-semibold text-slate-900 dark:text-slate-100"
          >
            {t.nav.shop}
          </li>
        </ol>
      </nav>
    </div>
  );
}
