import React, { Suspense } from 'react';
import { FirebaseErrorBoundary } from '@/components/FirebaseErrorBoundary';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { JournalWorkspace } from '@/components/JournalWorkspace';

export default function JournalPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-[#0B0F14] dark:text-slate-100">
      <Header />
      <main id="main-content" className="min-h-[75vh]">
        <FirebaseErrorBoundary>
          <Suspense
            fallback={
              <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
                <div className="h-48 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800/70" />
              </div>
            }
          >
            <JournalWorkspace />
          </Suspense>
        </FirebaseErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}
