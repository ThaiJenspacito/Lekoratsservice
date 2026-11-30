import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { Fraunces, Plus_Jakarta_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/Providers';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { resolveLocale } from '@/lib/i18n/config';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
  weight: ['400', '600', '700'],
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

const ibmMono = IBM_Plex_Mono({
  subsets: ['latin'],
  variable: '--font-ibm-mono',
  display: 'swap',
  weight: ['400', '500', '600'],
});

export const metadata: Metadata = {
  title: 'Richard Pastor — Author, Book Cover Design, Audiobooks & Editorial Studio',
  description:
    'Published literary fiction, non-fiction, educational children’s coloring books, and adult graphic novels alongside professional manuscript editing, book cover design, editing courses, and real-voice audiobook production.',
  openGraph: {
    title: 'Richard Pastor — Author, Book Cover Design, Audiobooks & Editorial Studio',
    description:
      'Published books alongside professional manuscript editing, book cover design, editing courses, and 100% real-voice audiobook production.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Richard Pastor — Author, Book Cover Design, Audiobooks & Editorial Studio',
    description:
      'Published books alongside professional manuscript editing, book cover design, editing courses, and real-voice audiobook production.',
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const savedLocale = cookieStore.get('richard-pastor-locale')?.value;
  const initialLocale = resolveLocale(savedLocale);

  return (
    <html
      lang={initialLocale}
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${jakarta.variable} ${ibmMono.variable}`}
      suppressHydrationWarning
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#F8F9FA] text-slate-900 antialiased transition-colors dark:bg-[#0B0F14] dark:text-slate-100"
      >
        <Providers initialLocale={initialLocale}>
          <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
