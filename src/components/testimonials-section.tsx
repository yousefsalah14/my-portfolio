import { SectionHeading } from "@/components/section-heading";
import { TestimonialGallery } from "@/components/testimonial-gallery";
import { labels } from "@/lib/labels";
import type { Locale } from "@/lib/locale";
import { portfolioTestimonials } from "@/lib/portfolio-testimonials";
import styles from "@/styles/work-showcase.module.css";

export function TestimonialsSection({ locale }: { locale: Locale }) {
  const items = portfolioTestimonials(locale);
  if (items.length === 0) return null;

  return (
    <section className={`container ${styles.section}`} id="testimonials" aria-labelledby="testimonials-title" tabIndex={-1} data-scroll-section>
      <span data-section-rule aria-hidden="true" />
      <SectionHeading className={styles.sectionTitle} id="testimonials-title">{labels[locale].nav.testimonials}</SectionHeading>
      <TestimonialGallery locale={locale} items={items} />
    </section>
  );
}
