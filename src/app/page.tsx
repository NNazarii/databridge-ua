import Navbar        from '@/components/marketing/navbar';
import Hero          from '@/components/marketing/hero';
import Features      from '@/components/marketing/features';
import HowItWorks    from '@/components/marketing/how-it-works';
import PricingPreview from '@/components/marketing/pricing-preview';
import Footer        from '@/components/marketing/footer';

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <PricingPreview />
      </main>
      <Footer />
    </>
  );
}
