import { SectionHeading } from "@/components/section-heading";
import { TestimonialGallery } from "@/components/testimonial-gallery";
import { visibleTestimonials } from "@/lib/portfolio-testimonials";
import styles from "@/styles/work-showcase.module.css";

export function TestimonialsSection() {
  if (visibleTestimonials.length === 0) return null;

  return (
    <section className={`container ${styles.section}`} id="testimonials" aria-labelledby="testimonials-title" tabIndex={-1} data-scroll-section>
      <span data-section-rule aria-hidden="true" />
      <SectionHeading className={styles.sectionTitle} id="testimonials-title">Testimonials</SectionHeading>
      <TestimonialGallery items={visibleTestimonials} />
    </section>
  );
}
