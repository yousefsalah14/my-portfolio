# Search foundation

The VPS build configuration provides a homepage title, description, author, Open Graph image, Twitter card and canonical URL at `https://yousefsalah.com/`. The preview serves `noindex, nofollow` in HTML and allows crawling so search engines can see that directive. The sitemap stays empty until indexable content is approved.

The social preview features a large suited pixel portrait alongside Yousef's name and job title. The generated PNG is available at `/opengraph-image.png`.

## Content targets for the eventual portfolio

- Identity. Use Yousef Salah as the primary name and use the full name or Arabic spelling where relevant to the visible content.
- Expertise: full-stack, frontend and backend development; React, Next.js, TypeScript, Node.js, NestJS, APIs, databases, deployment and the other verified skills in data.
- Domains: learning platforms/EdTech, travel, marketplaces, destination/hospitality websites, corporate/biotech websites and real-time/business applications. Explain actual contribution and link the relevant case study.

Use a single meaningful H1, readable service and domain copy, descriptive case-study titles and screenshot alt text. Prioritize helpful content, clear navigation and fast page loads.

## Before launch

1. Implement the approved content and case studies with server-rendered text and working links.
2. Verify that `NEXT_PUBLIC_SITE_URL` is `https://yousefsalah.com` and that `www.yousefsalah.com` redirects to it.
3. Build with `SITE_INDEXABLE=true` only after the completed public launch is approved. Check the VPS response for any preview `X-Robots-Tag` header.
4. Add actual implemented URLs to the sitemap; never publish speculative routes. Add `lastModified` only from an actual content update.
5. Emit the Person JSON-LD alongside corresponding visible profile information. Do not add fabricated review/rating markup.
6. Verify social preview, canonical, status codes, robots and sitemap, then submit the sitemap in Google Search Console through the owner's verified account.
7. Measure mobile Core Web Vitals after real content/assets are implemented. Installation/build success is not a performance score.

[Next.js metadata](https://nextjs.org/docs/app/api-reference/functions/generate-metadata) · [Google Search Central on noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing)
