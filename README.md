# Mohammad Tauhid Ibrahim — portfolio

Personal portfolio site. Next.js (App Router), TypeScript, Tailwind CSS v4, lucide-react.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run lint
npm test         # accounting calculations
```

## Where things live

| What | Where |
|---|---|
| Copy and CV facts, one module per topic | `src/content/` |
| Reconciliation rules and scenarios | `src/lib/reconciliation.ts` |
| Sample income statement figures | `src/lib/statement.ts` |
| Sections and case study visuals | `src/components/` |
| Case study pages | `src/app/work/[slug]/page.tsx` |
| Shared reconciliation time (optional Upstash Redis) | `src/app/api/recon/route.ts` |
| Design tokens | `src/app/globals.css` |
| SEO title, description, site address | `src/lib/site.ts` |
| Downloadable CV | `public/Mohammad-Tauhid-Ibrahim-CV.pdf` |
| Design notes | `design-system/tauhid-ibrahim/pages/home.md` |

To update the site after a CV change: replace the PDF in `public/`, edit the modules in `src/content/`, and set `contentUpdated` in `src/lib/site.ts`. Role dates live only in `experience.ts`; case study periods follow from them.

## Deploy (Vercel)

Push this repo to GitHub, then import it at vercel.com → Add New → Project. Vercel detects Next.js; no settings or environment variables are needed.
