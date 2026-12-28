# Yousef Martaa — portfolio V3

Four HTML pages share CSS, local fonts and native JavaScript modules. The frontend runs directly from `public/` with no bundler. The existing serverless contact function lives in `api/contact.js`.

## Local preview

Use Node.js 22 or newer and run these commands from the repository root.

```sh
npm ci
npm test
npm run check
npm run preview:mock
```

Open [the portfolio](http://127.0.0.1:8765/). The four pages are [Selected work](http://127.0.0.1:8765/index.html), [All projects](http://127.0.0.1:8765/projects.html), [Experience](http://127.0.0.1:8765/skills.html) and [Contact](http://127.0.0.1:8765/contact.html).

Both preview commands use the live public GitHub API. Both keep mail disabled. `npm run preview:mock` validates the request and simulates success. `npm run preview` returns HTTP 503 for form submissions. Only one preview can listen on each port. In Git Bash, use `PORT=8766 npm run preview:mock` if port 8765 is already busy.

## Adding a project

Create a public, non-fork repository on [Yousef-martaa](https://github.com/Yousef-martaa) or in an organization returned by the account’s public GitHub memberships. On the next load of **All projects**, the browser requests the current catalogue. No edit to this portfolio or new build is required. GitHub’s visibility rules, cache and API availability affect how soon a change appears.

- `public/discovery.mjs` requests all pages for the owner, public organizations and each organization’s repositories. It excludes the portfolio itself, private repositories and forks. It deduplicates by numeric ID and sorts by most recent update, then full repository name.
- Each request times out after 12 seconds. Up to three organization requests run concurrently. When a source fails, the page keeps successful results, offers a retry and retains a direct GitHub link. No access token or persistent inventory is stored.
- `public/catalogue.mjs` and `public/render.mjs` render 12 entries at a time. Show more reveals the next group. New repositories work with a name alone. Their text comes from GitHub and is inserted as plain text. Archived, disabled and template repositories retain status labels.
- `public/projects.mjs` uses a verified site override when present, then a valid project homepage. The repository link remains available. Only HTTP(S) links without embedded credentials are accepted. GitHub profile, documentation and badge URLs are excluded from app links.
- `public/project-data.mjs` adds optional context by exact `owner/repository` identity. Local case studies without a matching public result stay in a separate section. No repository must be added to this file to appear in the catalogue.

## Editing the six selected projects

The home sequence is StorePath, Vilvia, Sukna Collection, AutoOps, StaffSync and AR&MF. Its illustrations and case studies work even when GitHub is unavailable. Edit the existing `curated` entries in `public/project-data.mjs` to change their copy, colors, case studies or order. The first entry presents StorePath under “Indoor navigation”, with BeetleSense AB as client.

`public/reel.mjs` controls the opening, project changes and expandable index. A horizontal drag on the illustration, buttons and focused arrow keys change projects. The browser handles vertical scrolling and pinch zoom. The short drag hint disappears on use. The project details and mobile menu use native dialogs with focus return and Escape. Reduced motion skips the animated reveals. Shared styles live in `public/style.css`, with page-specific layouts in `cinematic.css`, `catalogue.css` and `interior.css`.

The illustrations in `public/cover-art.mjs` use local SVG compositions and the existing public screenshots. DM Sans and Instrument Serif are served from `public/fonts/`, alongside their OFL licenses. [Project links and provenance](docs/PROJECT-LINKS.md) records the source of the existing destinations. The earlier fidelity and validation reports in `docs/` describe V2.

## Verification

`npm test` checks discovery, pagination, links, rendering, retry, mocked contact handling and the four local routes. `npm run check` validates JavaScript syntax and JSON configuration.

For the optional browser checks, start a separate local Chromium instance with a temporary profile, `--remote-debugging-address=127.0.0.1` and `--remote-debugging-port=9223`. Keep the mock preview running, then run the following from the repository root.

```sh
node scripts/browser-check.mjs
node scripts/interaction-check.mjs
node scripts/fidelity-check.mjs
```

These checks use controlled responses. They exercise unlisted projects, recovery, contact states, pointer and keyboard interactions, scrolling, reduced motion and case studies. Set `PREVIEW_URL` for a different local port. Captures go under `portfolio-v3-validation` in the OS temporary directory. Optional `node scripts/compare-reference.mjs` pairs captures with a trusted local V3 reference supplied through `REFERENCE_HTML`.

## Contact and hosting

The form sends JSON to `/api/contact` containing name, email, optional subject and message. The browser checks fields, blocks duplicate in-flight submissions, retains drafts on failure and announces status. The server validates the data independently. Direct email, phone, LinkedIn and GitHub links are also available.

Keep `EMAIL_USER` and `EMAIL_PASS` on the server. Gmail SMTP uses TLS on port 465 with the visitor’s address as the reply-to. Never commit credentials or include them in `public/`. The existing `vercel.json` selects `public/` for static output. Keep `api/contact.js` at the repository root under `api/`. A local preview does not exercise SMTP or Vercel dashboard settings.
