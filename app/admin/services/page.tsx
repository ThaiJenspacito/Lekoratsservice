import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { AdminServicesManager } from '@/components/AdminServicesManager';

export const metadata = {
  title: 'Admin: 20 Lektorats-Pakete verwalten',
  description:
    'Verwaltung aller 20 Lektorats-Servicepakete inklusive Live-Sichtbarkeitsschalter und Klassisch/KI-Hybrid-Preisen.',
};

export default function AdminServicesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-slate-600 transition-colors hover:text-[#1B3B5A] dark:text-slate-400 dark:hover:text-sky-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Zurück zum Dashboard</span>
        </Link>
        <Link
          href="/#service-katalog"
          className="text-xs font-medium text-[#1B3B5A] hover:underline dark:text-sky-300"
        >
          Zum öffentlichen Service-Katalog →
        </Link>
      </div>

      <AdminServicesManager />
    </div>
  );
}
