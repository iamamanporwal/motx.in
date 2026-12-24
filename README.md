# MOTX.in

Bilingual (English and Hindi) travel, food and culture site. Every page is static HTML and CSS, with no framework JavaScript sent to visitors.

## Run it

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run build` then `npm start` | Production build and server |
| `npm run typecheck` | TypeScript check |
| `npm run check -- http://localhost:3000` | Crawls a running production build and fails on broken links, missing or duplicate titles, canonicals, hreflang, alt text or structured data |
| `npm run images` | Rebuilds `public/img` and `lib/images.json` from the artwork in `assets/art` |
| `node scripts/hero.mjs` | Rebuilds the homepage slides and logos |
| `npm run seed` | Writes the built-in stories to `content.ndjson` for import into Sanity |

## Before launch

1. Set the real `NEXT_PUBLIC_WHATSAPP` and `NEXT_PUBLIC_PHONE`. A button with no number is hidden.
2. Set the social links, `NEXT_PUBLIC_SITE_URL` and, for analytics, `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`.
3. Have someone cook each recipe and check each travel fact. Add real authors with real bios.
4. Submit `https://motx.in/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

`NEXT_PUBLIC_*` values are fixed at build time, so rebuild after changing them.

## Connect Sanity

Until `SANITY_PROJECT_ID` is set, the site serves the stories in `lib/seed`.

1. Create a project at sanity.io with a public dataset called `production`.
2. In `studio/`: `npm install`, copy `.env.example` to `.env`, add the project ID, then `npm run dev`. Use `npm run deploy` to host the editor. It needs Node 22.21 or newer.
3. Optional, to start from the current stories: run `npm run seed` in the main folder, then in `studio/` run `npx sanity dataset import ../content.ndjson production`.
4. Set `SANITY_PROJECT_ID`, `SANITY_DATASET` and `REVALIDATE_SECRET` on the website host and redeploy.
5. In Sanity's API settings, add a webhook:
   - URL: `https://motx.in/api/revalidate`, method POST
   - Trigger on: create, update, delete
   - Filter: `_type == "story"`
   - Projection: `{path, language, related}`
   - Secret: the same value as `REVALIDATE_SECRET`

Publishing then refreshes the story, its topic hubs and their numbered pages, its translation and its related stories. Everything else refreshes within a day.

The homepage, menu and footer link to fixed paths, such as `/food`. Keep those stories published. Homepage text is in `lib/home.ts`.

### Writing a story

- Give both translations the **same path**. That creates the language switch and hreflang tags.
- The path sets the topic: `/food/maharashtrian/misal-pav` appears on the `/food/maharashtrian` and `/food` hubs.
- Write the direct answer first: 40 to 80 words that make sense on their own.
- Publish a page only when it has something of its own to say. Thin, near-identical pages can hurt the whole site in search.

## Hosting

Use a host that supports Next.js incremental static regeneration, such as Vercel, or run `npm start` on a small server behind Cloudflare. On your own server:

- Let the CDN cache HTML and follow the `Cache-Control` header that Next.js sends.
- Bypass the cache for `/api/*`.
- A CDN in front does not hear about webhook refreshes, so keep its HTML lifetime short (about 10 minutes) or purge it when you publish.
- With more than one server, share the Next.js cache between them. A single instance needs nothing extra.

## Where things are

| Path | Contents |
| --- | --- |
| `pages/[[...path]].tsx`, `pages/hi/[[...path]].tsx` | The one page route for each language |
| `components/Home.tsx`, `components/Story.tsx` | Homepage and story layouts |
| `styles/site.css`, `styles/hero.css` | All styles. Sizes follow the original artwork, where `--u` is one artwork pixel |
| `lib/content.ts` | Reads stories from Sanity or from `lib/seed` |
| `lib/schema.ts` | Structured data |
| `studio/` | Sanity editor, installed separately |
| `assets/hero/SOURCES.md` | Credits and licences for the homepage slides |
