# Search and launch

The portfolio uses `https://yousefsalah.com/` as its canonical origin. English is the default at `/`, and Arabic is available at `/ar/`. Each case study has the same slug under `/work/` and `/ar/work/`. Each page provides its own title, description, canonical URL and social preview, with reciprocal `hreflang` entries and English as `x-default`. The homepage identifies Yousef Salah through his role, location, portrait and verified GitHub and LinkedIn profiles. [Google Search Central on localized pages](https://developers.google.com/search/docs/specialty/international/localized-versions) · [ProfilePage structured data](https://developers.google.com/search/docs/appearance/structured-data/profile-page)

Write for the queries that distinguish this portfolio from other people named Yousef Salah. Use the role, employer, location and verified technologies naturally in the profile and case studies. The homepage covers full-stack development in Cairo, and project pages describe the specific product and contribution. [Google’s SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide)

## Preview and approved launch

The preview sends `noindex, nofollow` and lets crawlers read it. Its sitemap stays empty. The GitHub Actions workflow builds and deploys an indexable export to the VPS on every push to `main`.

```sh
NEXT_PUBLIC_SITE_URL=https://yousefsalah.com SITE_INDEXABLE=true PORTFOLIO_STATIC_EXPORT=1 npm run build
```

The workflow uses the repository secret `PORTFOLIO_DEPLOY_KEY` and verifies the VPS against the host key in `.github/portfolio-vps-known-hosts`. The VPS installs `scripts/publish-portfolio.py` as `/usr/local/libexec/yousef-portfolio-publish` and restricts the deployment account to that command. It switches the `current` symlink only after validating the export and restores the previous release if live verification fails.

1. Check that the homepage and a case study in both languages return `200`, use their own canonical URLs, and allow indexing in HTML and HTTP headers. Confirm `www.yousefsalah.com` redirects to the canonical origin.
2. Check that `/robots.txt` advertises `/sitemap.xml` and the sitemap lists every public English and Arabic page with language alternates.
3. Submit the sitemap in the verified Google Search Console property. Inspect `/` and `/ar/`, then monitor indexing and impressions for queries such as `Yousef Salah full stack developer`, `Yousef Salah Digitas ME` and `يوسف صلاح مطور ويب`. [Google Search Console guide](https://developers.google.com/search/docs/monitor-debug/search-console-start)
