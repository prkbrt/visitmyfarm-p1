# Visit My Farm — Phase 1 content, static export

This repository builds the 17 Phase 1 pages of the Visit My Farm content pack
into a small static site for AWS Amplify Hosting.

## What this is, and is not

- It **is** a faithful static export of the cleared content pack: one routed HTML
  page per launch page, at the planned paths (`/regions`, `/regions/nsw`, and so
  on). The page text is copied verbatim from the pack; no facts are changed here.
- It **is not** the production Visit My Farm platform (search, bookings, real
  templates). That is a separate technical build. This export is the content,
  presented as plain pages.

## Status: draft, not cleared for go-live

Every page ships with `<meta name="robots" content="noindex">`, and `robots.txt`
disallows all crawling. This is deliberate. Publishing to a live domain and the
hosting spend both need Prakash's decision recorded in `state/decisions.md` first
(see the Go-Live Sign-Off Package). Do not relax `noindex` or `robots.txt` until
that record exists and a final verifier pass has run.

## Build locally

    npm install
    npm run build

Output is written to `dist/`. Open `dist/index.html` (it redirects to
`/regions`) through a local static server to preview.

## Deploy with Amplify (for the AWS account holder, after sign-off)

1. Push this repository to GitHub (or CodeCommit).
2. In the AWS console, open **Amplify Hosting** and create an app from the Git
   repository. Amplify reads `amplify.yml`, runs `npm ci && node build.js`, and
   serves `dist/`.
3. **Before the app is reachable, set an AWS Budgets alarm** at your agreed
   monthly ceiling, so the free tier cannot quietly become a charge.
4. Add the domain under **Domain management** and set the DNS records Amplify
   shows at the registrar.
5. Only at the recorded go-live: remove `noindex` from `build.js`'s page template
   and relax `robots.txt`, then rebuild.

## Pages

17 pages: `/regions`, `/regions/nsw`, `/regions/vic`, `/regions/qld`,
`/regions/sa`, `/regions/wa`, `/regions/tas`, `/from/sydney`,
`/regions/nsw/hunter-valley`, `/regions/nsw/hawkesbury`,
`/regions/nsw/southern-highlands`, and the six `/from/sydney/...` audience guides.
