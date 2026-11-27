import arabic from "@data/arabic.json";
import context from "@data/portfolio-context.json";
import profile from "@data/profile.json";
import type { Locale } from "@/lib/locale";

const { display_name: arabicName, ...localizedProfile } = arabic.profile;

export function portfolioProfile(locale: Locale) {
  return locale === "ar"
    ? { ...profile, ...localizedProfile, localName: arabicName }
    : { ...profile, localName: profile.display_name, greeting: context.design_direction.character.greeting.message };
}
