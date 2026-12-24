# joplin_notes_page

![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)

**Live site → [https://jaca230.github.io/joplin_notes_page/](https://jaca230.github.io/joplin_notes_page/)**

Vite + React + TypeScript site that surfaces exported Joplin work logs and Google Slides/PDF decks.

## What's inside

- `src/` – React app (bundled by Vite) styled with Tailwind.
- `public/resources/work_logs/` – exported Joplin HTML files; linked assets live under `public/resources/_resources/`.
- `public/resources/presentations/` – downloaded Google Slides/PDF decks.
- `scripts/` – helper scripts:
  - `build_site_data.py` writes `src/data/content.json` (metadata).
  - `build_search_index.py` writes `src/data/search-index.json` (full-text search).
  - `download_presentations/` fetches Google Slides (`credentials.json`/`token.json` stay local).
- `.github/workflows/pages.yml` – builds from the committed resources and publishes `dist/` to GitHub Pages.

## Publishing updates

In **Settings → Pages → Build and deployment**, select **GitHub Actions** as the source once. Each branch push and pull request targeting `main` builds the site. Only pushes to `main` and manual runs on `main` deploy. Use the Actions tab to rerun a deployment.

1. Unpack Joplin exports locally. The repository ignores `.context/`. Copy weekly HTML and any required plugin assets to `public/resources/work_logs/` and linked attachments to `public/resources/_resources/`.
2. For new decks, run the downloader locally after the setup below. Save Google OAuth desktop client credentials as `scripts/download_presentations/credentials.json`. The first sign-in creates `token.json`. Run `python3 scripts/download_presentations/download_presentations.py` and add `--overwrite` to refresh existing decks.
3. Commit the files under `public/resources/` and push to `main`. Actions regenerates the metadata and full-text index before building. The workflow needs no Google credentials. Everything in `public/` is published.

## Local development

Use Node.js 22 and Python 3.12 to match CI. The full requirements include the optional Google Drive downloader. For a site-only build, use `scripts/requirements-build.txt` instead.

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r scripts/requirements.txt
npm ci
npm run index
npm run dev
```

Run `npm run index` after changing local resources to refresh the development data. Run `npm run build` to regenerate both indexes and build `dist/`, then `npm run preview` to check the production site.

## Searching the archive

Press `/` to focus search and Escape to clear it. The home page searches all words across filenames, dates, titles, indexed log and slide text, and manual descriptions. Wrap phrases in double quotes to match them exactly. Copy the URL to share the current query, filters, and sort order.

The Manuals page (`#/manuals`) links to external documentation. Edit titles, links, and descriptions in `src/data/archive.ts`. The refresh scripts leave these entries intact.
