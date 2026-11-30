import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { BooksPageBreadcrumb } from '@/components/BooksPageBreadcrumb';
import { BookCatalog } from '@/components/BookCatalog';

export const metadata: Metadata = {
  title: 'Bücher & Editionen — Richard Pastor',
  description:
    'Alle veröffentlichten Bücher aus Belletristik, Sachbuch, Ratgeber, Kurzgeschichten, pädagogischen Malbüchern für Kinder und Comics für Erwachsene von Richard Pastor.',
};

export default function BooksPage() {
  return (
    <div>
      <BooksPageBreadcrumb />
      <Suspense fallback={null}>
        <BookCatalog syncUrl showFullCatalogLink={false} />
      </Suspense>
    </div>
  );
}
