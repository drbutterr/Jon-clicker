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
- Jon Clicker Deluxe with improvements: eight click upgrades, eight auto machines, seven permanent soul upgrades, rebirth and super-rebirth progression, ascensions, twelve achievements, gems, daily gifts, four cosmetic looks, sound effects, click feedback, and offline earnings (50% production, capped at eight hours).
- Four built-in arcade games: Neon Snake, 2048, Orbit Breaker, and Match Point. Mouse, touch, and keyboard controls are included where appropriate. Games have saved personal bests and fullscreen support.
- Lime, Violet, Ocean and Daylight themes; reduced-motion and sound controls. Preferences are saved in the browser and synchronized between tabs.
- The user's original Belmont County desktop weather station is adapted under `weather/`. `wallpaper.html` is its dedicated app, and Customize can enable it as the animated site background. Includes actual radar, station observations, forecasts, forecast details, feed health, and NWS alerts. It requires internet and the upstream services to be available.

### Games that play here

The catalog has 42 games, all played within Jon Arcade. The former Drive Mad outside-site launcher was replaced by a local playable HTML build. Krillion and Happy Wheels publisher launchers remain removed. Getaway Shootout now uses the downloaded Unity build inside the site's game player.

The imported selection from the downloaded collection is Racer, Hextris, Space Invaders, Chrome Dino, Flappy Bird, BreakLock, Tic Tac Toe, Radius Raid, Stack, and Tetris. Sources and retained license files are recorded under `hosted-games/SOURCES.txt`. Wordle was excluded because the supplied copy did not render a working game; Doodle Jump was excluded because the supplied copy depends on missing external images.

Imported games use local assets and an in-page player with restart, fullscreen, and per-game controls. Their pages block third-party network resources; optional analytics and remote decorations were removed. Unity's optional analytics attempts are blocked without modifying its engine binaries. Getaway Shootout needs WebGL and a desktop keyboard; Racer, Space Invaders, Radius Raid, and Tetris also expect desktop controls. Games retain their own audio settings.

### Additional games and Jon / Forrest selection repair

Twelve more local games were added: Edge Surf, Pac-Man, Core Ball, Connect 3, Evil Glitch, A Dark Room, Tower Master, Whac-a-Mole, Fluid Playground, 2048 Cupcakes, 2048 Multitasking, and 2048: Beyond. This brings the pre-pack selection to 28 games. A Dark Room's original audio is retained, with its URLs resolved correctly when loaded inside the arcade player. Optional external decorations are removed; every added game uses local files.

Jon is the default character. A legacy save that selected Forrest without an explicit opt-in returns to Jon, with the original JSON preserved under `jonClickerBackupBeforeJonRepair`. Points, machines, souls, gems, rebirths, and unlocked looks remain intact. The visible Forrest Mode toggle is free, remembers an explicit choice across reloads, and changes the character image, background, and heading together. Restore Original Jon switches back immediately. The global typed-word shortcut is removed so unrelated keyboard input cannot switch characters. Customize can export the pre-repair backup.

Application module and stylesheet URLs include a release version so browsers fetch the repaired files after receiving the updated HTML.

### Offline pack and online cover art

A further twelve games are included from [Offline HTML Games Pack](https://github.com/CoolDude2349/Offline-HTML-Games-Pack/tree/db039c7ff23c3d986ab35aebf6feda213485a27c): 1 on 1 Soccer, 1 on 1 Tennis, Basket Random, Boxing Random, Soccer Random, Volley Random, Bloxorz, Bubble Shooter, Chess, Big Tower Tiny Square, OvO 2, and Retro Ping Pong. The full library contains 41 games. Legacy Flash games run through the pack's included Ruffle emulator and show a play triangle first. Chess supports its local modes; the original online multiplayer option is unavailable. Some games can enter their own fullscreen view; Escape returns to the arcade controls.

The pack's Blumgi Rocket, Retro Bowl, Table Tennis World Tour, and Big Ice Tower Tiny Square copies were excluded after missing-file or runtime checks. Selected source files are preserved unchanged outside the repository; hosted copies add a local-resource policy.

Every non-Jon card now uses a downloaded image sourced online. Jon's existing cover remains unchanged. Image URLs, source pages, and illustrative-art notes are recorded in `assets/covers/SOURCES.json`. Images are hosted locally, so card rendering does not depend on a third-party image server. Settings show “Created by drbutterr & ChatGPT” and retain original game/image credits.

### Drive Mad

Drive Mad is hosted under `hosted-games/drive-mad/` from the pinned BluePotato102 web build listed in game credits. Its HTML, engine, WebAssembly, data, font, and original cover are served locally. The unrelated obfuscated monetization loader is omitted and the hosted page restricts resources to local/data/blob URLs. Original Martin Magni attribution remains visible. The arcade now contains 42 games.

### PolyTrack

PolyTrack 0.6.3 is hosted locally under `hosted-games/polytrack/`, with browser assets downloaded directly from Kodub’s official versioned host. The game retains its original bundles, links, and automatic unofficial notice; its HTML adds the developer-documented reupload configuration and noindex metadata. The arcade displays Kodub attribution, an official-game link, and the terms. WASD/arrows drive, R/Enter resets, and T/Backspace restarts. WebGL is required; online services depend on Kodub and may be unavailable on this host. The cover uses Kodub’s original online artwork. The arcade now has 41 games.

### Jon Clicker Deluxe, restored

The Clicker returns to the original photo backdrop, floating Jon image, stats, three simultaneous shop columns, Buy 1/5/10 buttons, download/upload controls, Forrest toggle, and Jon Rain. It keeps the V2 save engine, original progression and save key, offline earnings, permanent upgrades, and backup protections. Achievements, skins, daily gifts, and ascensions live in an optional improvements section below the original-style shops. The current save is backed up as `jonClickerBackupBeforeClassic` before first opening the restored layout.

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
npm run test:hosted
npm run test:expansion
npm run test:offline-pack
```

On Windows the browser test defaults to the standard Microsoft Edge path. Elsewhere, set `BROWSER_EXECUTABLE` to the installed Chromium or Chrome executable. `PLAYWRIGHT_MODULE` can point to an existing Playwright Core installation. QA screenshots and JSON results are written to ignored `qa-output/`.

Checked locally: legacy save migration and backup, purchases and permanent boosts, rebirths and ascensions, offline caps, achievement rewards, 2048 merge rules, game controls, search, favorites, reload persistence, themes, fullscreen API fallback, 390px responsive layout, weather app and animated background loading. Upstream game and weather availability can change independently of this code.
