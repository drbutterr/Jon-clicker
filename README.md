# Jon Arcade

A buildless browser arcade designed for GitHub Pages. The original Jon Clicker has been expanded without changing its `jonClickerSave` storage key. No production npm dependencies or API keys are required.

## Run locally

Use Node.js 20 or newer:

```sh
node server.mjs
```

Open http://127.0.0.1:4173. Use HTTP rather than opening `index.html` directly: browser modules need an HTTP origin.

## Current implementation

- Responsive arcade library with categories, search, sorting, favorites and recently played games.
- Jon Clicker V2: eight click upgrades, eight auto machines, seven permanent soul upgrades, rebirth and super-rebirth progression, ascensions, twelve achievements, gems, daily gifts, four cosmetic looks, sound effects, click feedback, and offline earnings (50% production, capped at eight hours).
- Four additional games hosted entirely in this repository: Neon Snake, 2048, Orbit Breaker, and Match Point. Mouse, touch, and keyboard controls are included where appropriate. Games have saved personal bests and fullscreen support.
- Lime, Violet, Ocean and Daylight themes; reduced-motion and sound controls. Preferences are saved in the browser and synchronized between tabs.
- The user's original Belmont County desktop weather station is adapted under `weather/`. `wallpaper.html` is its dedicated app, and Customize can enable it as the animated site background. Includes actual radar, station observations, forecasts, forecast details, feed health, and NWS alerts. It requires internet and the upstream services to be available.

### Exact third-party games: integration blocker

The requested Krillion, Drive Mad, Happy Wheels and Getaway Shootout currently have explicitly labeled publisher launchers, not fake embedded players. **This does not yet meet the later requirement that every named game run inside the GitHub Pages site.**

On December 15, 2026, the official endpoints returned these restrictions:

| Game | Official endpoint | Observed restriction |
| --- | --- | --- |
| Krillion | https://krillion.io/ | `X-Frame-Options: SAMEORIGIN`, `frame-ancestors 'self'` |
| Drive Mad | https://poki.com/en/g/drive-mad | CSP frame ancestors exclude GitHub Pages |
| Getaway Shootout | https://poki.com/en/g/getaway-shootout | CSP frame ancestors exclude GitHub Pages |
| Happy Wheels | https://totaljerkface.com/happy_wheels.tjf | `X-Frame-Options: SAMEORIGIN` |

GitHub Pages is a static host and cannot override another site's frame policy. These four require publisher-approved embed URLs or authorized self-hostable builds to preserve the exact games. Alternatively, independently created games can be hosted locally under distinct names after that scope is accepted. Do not strip domain locks, proxy around these restrictions, or describe the outbound launchers as locally playable.

Sources: [Krillion](https://krillion.io/), [Drive Mad on Poki](https://poki.com/en/g/drive-mad), [Getaway Shootout on Poki](https://poki.com/en/g/getaway-shootout), [Happy Wheels](https://totaljerkface.com/happy_wheels.tjf).

## Save compatibility and restoration

The site automatically loads the original Deluxe save on the same browser origin. It preserves points, raw click and auto production, souls, existing item counts and prices, rebirth costs, and rebirth counts. Additional entries are appended to the original upgrade order.

- Before first migration, the untouched JSON is copied to `jonClickerBackupBeforeV2`.
- Before an import, the current JSON is copied to `jonClickerBackupBeforeImport`.
- Customize can export either restoration backup as well as the current save.
- Imports accept original Deluxe JSON and V2 JSON. Invalid saves do not replace the current game. An unreadable stored save pauses autosaving to protect the original value.
- Autosaving runs every five seconds while visible, on hide, and on page exit. Export before moving browsers or clearing site data.
- Localhost and GitHub Pages are different origins. Export from the old site and import into the new one when changing hostnames. Keeping the original Pages hostname preserves automatic discovery.

The original website source is retained verbatim at `backups/index.original.html.txt`. To restore the old website, copy that file over `index.html` and import an exported original backup if you also want to revert game progress. Other V2 source files can remain unused.

The web wallpaper is a copy; the installed Wallpaper Engine project was not changed. The web copy replaces the precise private home marker with Belmont town center and omits personal commute overlays. Leaflet and SunCalc license notices are retained in `weather/vendor/`.

## GitHub Pages deployment

The `.github/workflows/pages.yml` workflow validates the code on pull requests. Pushes to `main` or a manual run on `main` deploy a staged static artifact. In repository Settings → Pages, select GitHub Actions as the source. The expected project-site path is `https://drbutterr.github.io/Jon-clicker/`; deployment still needs to succeed before treating that as a live result.

All application and asset paths are relative, including the weather app, so a GitHub project subdirectory is supported. The deploy artifact excludes developer tests, original-source backups, and generation scripts. `.nojekyll` is included for branch-based Pages hosting as well.

[GitHub Pages custom workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Validation

No dependency install is needed for unit and asset checks:

```sh
node --test tests/core.test.mjs tests/static.test.mjs
```

Browser regression checks use `playwright-core` and a locally installed browser. Install development dependencies, start the server, then run:

```sh
npm install
npm run test:browser
```

On Windows the browser test defaults to the standard Microsoft Edge path. Elsewhere, set `BROWSER_EXECUTABLE` to the installed Chromium or Chrome executable. `PLAYWRIGHT_MODULE` can point to an existing Playwright Core installation. QA screenshots and JSON results are written to ignored `qa-output/`.

Checked locally: legacy save migration and backup, purchases and permanent boosts, rebirths and ascensions, offline caps, achievement rewards, 2048 merge rules, game controls, search, favorites, reload persistence, themes, fullscreen API fallback, 390px responsive layout, weather app and animated background loading. Upstream game and weather availability can change independently of this code.
