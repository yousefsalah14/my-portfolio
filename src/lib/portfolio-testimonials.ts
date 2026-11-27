import testimonials from "@data/testimonials.json";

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
  video?: TestimonialVideo;
  name: string;
  role: string | null;
  company: string | null;
};

const entries: readonly {
  id: string;
  quote: string | null;
  video?: TestimonialVideo;
  author_name: string;
  author_role: string | null;
  author_company: string | null;
  verified: boolean;
  attribution_consent: boolean;
}[] = testimonials.items;

export const visibleTestimonials: Testimonial[] = entries
  .filter(({ verified, attribution_consent }) => verified === true && attribution_consent === true)
  .map(({ id, quote, video, author_name, author_role, author_company }) => ({
    id,
    quote,
    video,
    name: author_name,
    role: author_role,
    company: author_company,
  }));
