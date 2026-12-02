import React, { Suspense } from 'react';
import { CheckoutResultView } from '@/components/CheckoutResultView';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';

export const metadata = {
  title: 'Checkout Cancelled — Richard Pastor Studio',
};

export default function CheckoutCancelPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main id="main-content" className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-2xl px-4 py-20 text-center text-sm text-slate-600 dark:text-slate-300">
              Loading…
            </div>
          }
        >
          <CheckoutResultView mode="cancel" />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
