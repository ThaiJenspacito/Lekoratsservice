import React, { Suspense } from 'react';
import { HeroSection } from '@/components/HeroSection';
import { BookCatalog } from '@/components/BookCatalog';
import { EditorialServices } from '@/components/EditorialServices';
import { WordCountCalculator } from '@/components/WordCountCalculator';
import { BeforeAfterComparison } from '@/components/BeforeAfterComparison';
import { AboutAndTestimonials } from '@/components/AboutAndTestimonials';
import { NewsletterSignup } from '@/components/NewsletterSignup';
import { FaqAndContact } from '@/components/FaqAndContact';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <Suspense fallback={null}>
        <BookCatalog syncUrl showFullCatalogLink />
      </Suspense>
      <EditorialServices />
      <WordCountCalculator />
      <BeforeAfterComparison />
      <AboutAndTestimonials />
      <NewsletterSignup />
      <Suspense fallback={null}>
        <FaqAndContact />
      </Suspense>
    </>
  );
}
