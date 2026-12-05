# bgit Website

Documentation, product marketing, and release-history site for [bgit](https://github.com/byterings/bgit).

## What Lives Here

- `/` product overview and install entry points
- `/desktop/` Desktop product page, interactive preview, and downloads
- `/docs/` guided documentation and FAQ
- `/commands/` command reference
- `/changelog/` release history sourced from changelog data
- `/support/` support and contribution links

This repo should keep project-level documentation in `README.md`. Avoid adding new standalone top-level markdown guides unless they are genuinely required.

## Stack

- Next.js 16 App Router
- TypeScript
- Tailwind CSS v4
- Static export via `output: "export"`

## Development

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

The build runs `scripts/fetch-release-data.js` first. It tries to refresh both the current bgit `version.txt` and `changelog.json` from the main `bgit` repository, then regenerates local release metadata files. If the network fetch fails, it falls back to the committed local copies.

## Deployment

The site deploys as static files from `out/`.

- Build command: `npm run build`
- Output directory: `out`
- Canonical production domain: `https://bgitcli.com`

This works on Cloudflare Pages, Netlify, GitHub Pages, Vercel static output, or any other static host.

The home page download counters read the public bgit repository feed at
`download-stats.json` on `main` by default. Set `NEXT_PUBLIC_BGIT_DOWNLOAD_STATS_URL`
before building if the feed is published elsewhere. The feed must allow browser
requests from the site and return `cli_downloads` and `desktop_downloads` as
nonnegative integer totals.

## Analytics

The site loads GTM container `GTM-MBLMJXSR` after analytics consent. The website
pushes these custom events to `dataLayer`:

| Event | Variables |
| --- | --- |
| `bgit_page_view` | `page_path`, `page_location` (without query or fragment) |
| `cli_download_click`, `desktop_download_click` | `page_path`, `operating_system`, `package_format`, `file_name` |

Configure matching Custom Event triggers and Data Layer Variables in GTM to send
these events to the existing analytics destination. Map `bgit_page_view` to
`page_view` and set `send_page_view` to `false` on the existing Google tag when
publishing the custom page-view tag. Disable history-based page views and automatic
file-download measurement in the stream when the equivalent custom tags take over.
Keep analytics tags behind `analytics_storage` consent and turn off user-provided
data capabilities in the existing Google tag. See
[Google's page-view configuration](https://developers.google.com/analytics/devguides/collection/ga4/views?client_type=gtm)
and [Google tag settings](https://support.google.com/analytics/answer/12131703?hl=en).

## Content and Maintenance

Primary update surfaces:

- Home page: `app/page.tsx`
- Desktop page and interactive preview: `app/desktop/`
- Docs page: `app/docs/page.tsx`
- Commands page: `app/commands/page.tsx`
- Changelog UI: `app/changelog/ChangelogContent.tsx`
- Release data sync: `scripts/fetch-release-data.js`
- Cached changelog data: `public/data/changelog.json`
- Generated version source: `app/lib/generated-release.ts`
- Shared site config: `app/lib/config.ts`
- Shared SEO helpers: `app/lib/seo.ts`
- Generated crawl files: `app/robots.ts` and `app/sitemap.ts`
- LLM metadata: `public/llms.txt`

Recommended update flow when `bgit` changes:

1. Update the main `bgit` repository behavior and docs first.
2. Sync the website copy in `/docs` and `/commands`.
3. Update `version.txt` and changelog data in `bgit`, or confirm the prebuild fetch will pull the latest release metadata.
4. Run `npm run build`.
5. Spot-check `/`, `/desktop/`, `/docs/`, `/commands/`, `/changelog/`, and `/support/`.

## SEO Notes

The canonical host is owned by `app/lib/config.ts` and consumed through `app/lib/seo.ts`.

- Do not hardcode absolute site URLs in page metadata or JSON-LD.
- Keep sitemap and robots generation in the App Router metadata routes.
- If the domain ever changes, update the shared config first and verify the generated output in `out/`.

## Verification

Useful local checks:

```bash
npm run build
rg -n "bgitcli.com" app public out README.md
```

## License

MIT License. Site content and code maintained for the bgit project by ByteRings.
