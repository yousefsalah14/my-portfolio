import arabic from "@data/arabic.json";
import testimonials from "@data/testimonials.json";
import type { Locale } from "@/lib/locale";

export type TestimonialVideo = {
  path: string;
  poster: string;
  width: number;
  height: number;
  duration_seconds: number;
  captions?: { path: string; language: string; label: string };
};

export type Testimonial = {
  id: string;
  quote: string | null;
  originalLanguage: Locale;
  video?: TestimonialVideo;
  name: string;
  role: string | null;
  company: string | null;
};

const entries: readonly {
  id: string;
  quote: string | null;
  original_language?: string;
  video?: TestimonialVideo;
  author_name: string;
  author_role: string | null;
  author_company: string | null;
  verified: boolean;
  attribution_consent: boolean;
}[] = testimonials.items;

export const visibleTestimonials: Testimonial[] = entries
  .filter(({ verified, attribution_consent }) => verified === true && attribution_consent === true)
  .map(({ id, quote, original_language, video, author_name, author_role, author_company }) => ({
    id,
    quote,
    originalLanguage: original_language === "ar" ? "ar" : "en",
    video,
    name: author_name,
    role: author_role,
    company: author_company,
  }));

const arabicTestimonials: Record<string, Pick<Testimonial, "quote" | "role"> & { name?: string }> = arabic.testimonials;

export function portfolioTestimonials(locale: Locale) {
  if (locale === "en") return visibleTestimonials;
  return visibleTestimonials.map((item) => ({ ...item, ...arabicTestimonials[item.id] }));
}
