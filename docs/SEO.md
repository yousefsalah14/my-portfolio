# Search and launch

The portfolio uses `https://yousefsalah.com/` as its canonical origin. English is the default at `/`, and Arabic is available at `/ar/`. Each case study has the same slug under `/work/` and `/ar/work/`. Each page provides its own title, description, canonical URL and social preview, with reciprocal `hreflang` entries and English as `x-default`. The homepage identifies Yousef Salah through his full name, employer, location, education and verified GitHub and LinkedIn profiles. The case studies reference the same author. [Google Search Central on localized pages](https://developers.google.com/search/docs/specialty/international/localized-versions) · [ProfilePage structured data](https://developers.google.com/search/docs/appearance/structured-data/profile-page)

Write for the queries that distinguish this portfolio from other people named Yousef Salah. Use the role, employer, location and verified technologies naturally in the profile and case studies. Write a `seo_description` for each featured project in `data/projects.json` and its Arabic counterpart in `data/arabic.json`. Describe Yousef’s contribution using the facts shown in the case study. [Google’s SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide)

## Roles and CV

The homepages share one person identity. Only the current position belongs in `jobTitle`. The visible roles from `data/roles.json` and `data/arabic.json` appear in a separate list under `#roles`. Case studies link to the author’s profile in the same language and reference the technologies displayed on the page.

Keep `contacts.portfolio` in the profile, the CV contact details and the published origin in sync. When replacing the public PDF, check that the portfolio link is clickable and that the contact details, employment dates and education read in order as plain text.

## Preview and approved launch

The preview sends `noindex, nofollow` and lets crawlers read it. Its sitemap stays empty. The GitHub Actions workflow builds and deploys an indexable export to the VPS on every push to `main`. `npm run build` checks the generated metadata, language links, structured data and sitemap for all pages in the static export before publication.

```sh
NEXT_PUBLIC_SITE_URL=https://yousefsalah.com SITE_INDEXABLE=true PORTFOLIO_STATIC_EXPORT=1 npm run build
```

The workflow runs `scripts/deploy-portfolio.sh` with the repository secret `PORTFOLIO_DEPLOY_KEY` and verifies the VPS against the host key in `.github/portfolio-vps-known-hosts`. Each attempt checks that the commit is still the tip of `main`. Upload and verification have a combined limit of 100 seconds per attempt. Only connection failures, timeouts and temporary publisher errors are retried, up to three attempts in total.

The VPS restricts the deployment account to `/usr/local/libexec/yousef-portfolio-publish`. An administrator must update that file separately when `scripts/publish-portfolio.py` changes. The publisher gives each upload a private staging directory and 45 seconds to finish extraction. It takes the release lock only after validating the export, switches the `current` symlink atomically and restores the previous release if live verification fails.

1. Check that the homepage and a case study in both languages return `200`, use their own canonical URLs, and allow indexing in HTML and HTTP headers. Confirm `www.yousefsalah.com` redirects to the canonical origin.
2. Check that `/robots.txt` advertises `/sitemap.xml` and the sitemap lists each English and Arabic page with language alternates, the profile portrait and project covers.
3. Submit the sitemap in the verified Google Search Console property. Inspect `/` and `/ar/`, then monitor indexing and impressions for queries such as `Yousef Salah full stack developer`, `Yousef Salah Digitas ME` and `يوسف صلاح مطور ويب`. [Google Search Console guide](https://developers.google.com/search/docs/monitor-debug/search-console-start)

Keep the Google verification file in `public/` so the canonical HTTPS property stays verified across deployments. [Google’s HTML file verification requirements](https://support.google.com/webmasters/answer/9008080#html_verification)
