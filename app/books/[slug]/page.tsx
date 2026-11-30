import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BOOKS } from '@/lib/books';
import { BookDetailView } from '@/components/BookDetailView';

interface BookDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return BOOKS.map((book) => ({ slug: book.slug }));
}

export async function generateMetadata({
  params,
}: BookDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const book = BOOKS.find((b) => b.slug === slug);
  if (!book) {
    return { title: 'Buch nicht gefunden — Richard Pastor' };
  }
  return {
    title: `${book.title.de} — Richard Pastor`,
    description: book.shortHook.de,
  };
}

export default async function BookDetailPage({ params }: BookDetailPageProps) {
  const { slug } = await params;
  const book = BOOKS.find((b) => b.slug === slug);

  if (!book) {
    notFound();
  }

  return <BookDetailView book={book} />;
}
