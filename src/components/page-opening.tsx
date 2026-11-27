import { labels } from "@/lib/labels";
import type { Locale } from "@/lib/locale";
import { portfolioProfile } from "@/lib/portfolio-profile";
import styles from "@/styles/page-opening.module.css";

const decimalReel = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
const reels = [
  { className: styles.hundreds, digits: [0, 1] },
  { className: styles.tens, digits: decimalReel },
  { className: styles.ones, digits: decimalReel },
];

export function PageOpening({ locale }: { locale: Locale }) {
  const profile = portfolioProfile(locale);
  return (
    <div className={styles.screen} data-page-opening aria-hidden="true">
      <div className={styles.frame}>
        <div className={styles.metadata}>
          <bdi className={styles.name} lang="en">{profile.display_name}</bdi>
          <span className={styles.status}>{labels[locale].home.loading}</span>
        </div>
        <div className={styles.count} dir="ltr">
          {reels.map(({ className, digits }) => (
            <span className={styles.reel} key={className}>
              <span className={className}>
                {digits.map((digit, index) => <span key={index}>{digit}</span>)}
              </span>
            </span>
          ))}
          <span className={styles.unit}>%</span>
        </div>
        <div className={styles.meter}>
          <span className={styles.track} />
          <div className={styles.metadata}>
            <bdi lang="en">{profile.title}</bdi>
            <span>{profile.location.city}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
