import { ArrowLeft } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { CtaButton } from '../components/CtaButton';

export function NotFoundPage() {
  return (
    <>
      <SeoHead
        title="Page Not Found (404) | Cambrian Research Park Foundation"
        description="The page you requested could not be found."
      />
      <section className="bg-ice pt-32 pb-24">
        <div className="mx-auto max-w-2xl px-4">
          <div className="crpf-swiss-grid overflow-hidden rounded-2xl shadow-editorial">
            <div className="crpf-swiss-cell px-8 py-4 text-[11px] font-bold uppercase tracking-[0.2em] text-electric-dark">
              404 / Route Directory
            </div>
            <div className="crpf-swiss-cell px-8 py-12 text-center">
              <h1 className="font-serif text-4xl font-semibold text-midnight sm:text-5xl">
                Page Not Found
              </h1>
              <p className="mt-4 text-base text-ink-muted">
                The requested page does not exist or may have been moved. Return to the CRPF homepage to continue exploring our research and innovation verticals.
              </p>
              <div className="mt-8">
                <CtaButton to="/" variant="electric" className="px-6 py-3 text-sm font-semibold">
                  <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />
                  <span>Back to Homepage</span>
                </CtaButton>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
