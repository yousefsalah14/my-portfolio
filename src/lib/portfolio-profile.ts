import arabic from "@data/arabic.json";
import context from "@data/portfolio-context.json";
import profile from "@data/profile.json";
import type { Locale } from "@/lib/locale";

const { display_name: arabicName, title: arabicTitle, ...localizedProfile } = arabic.profile;

export function portfolioProfile(locale: Locale) {
  return locale === "ar"
    ? { ...profile, ...localizedProfile, localName: arabicName, localTitle: arabicTitle }
    : { ...profile, localName: profile.display_name, localTitle: profile.title, greeting: context.design_direction.character.greeting.message };
}
