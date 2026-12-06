import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { ShopBreadcrumb } from '@/components/ShopBreadcrumb';
import { ShopSection } from '@/components/ShopSection';

export const metadata: Metadata = {
  title: 'Shop & Editionen — Richard Pastor',
  description:
    'Signierte Bücher, E-Books, Hörbücher mit echter Stimme, Buchcover-Kits, Lektorats-Lehrgänge und 300k-Plattform-Pässe.',
};

export default function ShopPage() {
  return (
    <div className="py-8 sm:py-10">
      <ShopBreadcrumb />
      <Suspense fallback={null}>
        <ShopSection syncUrl compactHomePreview={false} showFullShopLink={false} />
      </Suspense>
    </div>
  );
}
