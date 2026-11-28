# Visible Clinic

Marketing site for visibleclinic.com, built with Next.js as a static export and deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.

## Run locally

```bash
npm ci
npm run dev
```

## Checks

```bash
npm run typecheck
npm run build
```

## Configuration

`NEXT_PUBLIC_GOOGLE_APPS_SCRIPT_URL` is the Google Apps Script web app that stores waitlist signups. It is read at build time; in CI it comes from the repository variable of the same name. Without it the waitlist form tells visitors the list is not open yet.
