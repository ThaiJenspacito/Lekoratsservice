import React, { Suspense } from 'react';
import { HeroSection } from '@/components/HeroSection';
import { AutomatedLektoratHub } from '@/components/AutomatedLektoratHub';
import { ServiceCatalog } from '@/components/ServiceCatalog';
import { BookCatalog } from '@/components/BookCatalog';
import { ShopSection } from '@/components/ShopSection';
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
      <AutomatedLektoratHub />
      <ServiceCatalog />
      <Suspense fallback={null}>
        <BookCatalog syncUrl showFullCatalogLink />
      </Suspense>
      <Suspense fallback={null}>
        <ShopSection syncUrl={false} compactHomePreview showFullShopLink />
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
