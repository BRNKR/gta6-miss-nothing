# GTA 6: Miss nothing

A checklist for missable content, hideouts and secrets in GTA 6. Static site (SvelteKit), hosted on GitHub Pages, in German and English. Unofficial fan project, not affiliated with Rockstar Games or Take-Two Interactive.

## Run locally

```bash
npm install
npm run dev      # development server
npm test         # tests for the status logic and the progress code
npm run build    # static site in build/
npm run preview  # view the built site
```

## Publish

1. Create a repository on GitHub and push this folder to the `main` branch.
2. In the repository, go to Settings → Pages and choose "GitHub Actions" as the source.
3. Every push to `main` builds and publishes the site (`.github/workflows/deploy.yml`).

The site is then available at `https://<name>.github.io/<repo>/`. For a custom domain or a `<name>.github.io` repository, set `BASE_PATH` in the workflow to `''`.

## Content

| File | Content |
| --- | --- |
| `src/lib/data/items.ts` | Checklist entries (reward, find, how to get it, note, deadline mission) |
| `src/lib/data/missions.ts` | Story missions in order, German and English titles |
| `src/lib/data/sources.ts` | Sources; every entry points to its sources by key |
| `src/lib/i18n.ts` | Interface texts, German and English |
| `photos/` | Your screenshots, named as listed in `photos/PHOTO-LIST.txt` |

Important: entry IDs and mission numbers are permanent. They are stored in visitors' saved progress and in the progress code. Only append new entries, never renumber.

## Verification

Every entry has a `check` field (`confirmed`, `single`, `disputed`, `unverified`) and a `refs` list of source keys. The site shows both next to the entry. Last full check: 3 December 2026.

## Photos

1. Put a screenshot into `photos/` and name it exactly as listed in `photos/PHOTO-LIST.txt` (`mission-57.jpg`, `item-21.jpg`).
2. Upload it. During the build, `scripts/photos.mjs` scales every photo to 1280 px width and converts it to WebP. The site then shows it automatically.

| | |
| --- | --- |
| Aspect ratio | 16:9, landscape |
| Recommended | 1920 × 1080 px, JPG, under 1 MB |
| Maximum | 3840 × 2160 px and 5 MB per file (larger files only trigger a warning) |
| File types | .jpg, .jpeg, .png, .webp |

Photos by other people need their written permission or a licence that allows it, and an entry in `photos/credits.json` (author, link, optional licence; format in `photos/README.txt`). The site marks those photos with a footnote (*1) and lists the credits at the bottom of every page. `photos/CANDIDATES.md` lists existing screenshots by others worth asking for. `npm run review` sorts the downloaded candidates in `photos/_review/`, `npm run review:sync` copies the remaining ones into `photos/` (several photos per entry become a gallery: `item-21.jpg`, `item-21-2.jpg`, …).

Without a photo the site shows a tile in the chapter colour. Story photos stay blurred until the visitor reveals them or ticks the mission. After changing entries, `npm run photo-list` regenerates the list.

## Structure

- `src/lib/logic.ts`: status calculation (do now, still time, anytime, missed, done) and the progress code
- `src/lib/store.svelte.ts`: progress in the browser (localStorage), nothing is sent to a server
- `src/lib/photos.ts`: picks up the photos prepared from `photos/`
- `src/lib/components/`: onboarding, settings, row/card, pictograms, blurred photos
- `src/routes/[lang]/`: pages per language (`/de/`, `/en/`)
- `scripts/`: photo preparation and photo list

## Licences

Pictograms: Phosphor Icons (MIT). Typefaces: Big Shoulders Display and Instrument Sans (SIL OFL), self-hosted.
