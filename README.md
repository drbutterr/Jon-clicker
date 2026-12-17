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
- Jon Clicker Deluxe with improvements: eight click upgrades, eight auto machines, seven permanent soul upgrades, rebirth and super-rebirth progression, ascensions, twelve achievements, gems, daily gifts, six cosmetic looks, sound effects, click feedback, and offline earnings (50% production, capped at eight hours).
- Four built-in arcade games: Neon Snake, 2048, Orbit Breaker, and Match Point. Mouse, touch, and keyboard controls are included where appropriate. Games have saved personal bests and fullscreen support.
- Lime, Violet, Ocean and Daylight themes; reduced-motion and sound controls. Preferences are saved in the browser and synchronized between tabs.
- The user's original Belmont County desktop weather station is adapted under `weather/`. `wallpaper.html` is its dedicated app, and Customize can enable it as the animated site background. Includes actual radar, station observations, forecasts, forecast details, feed health, and NWS alerts. It requires internet and the upstream services to be available.

### Games that play here

The catalog has 98 games, all played within Jon Arcade. The former Drive Mad outside-site launcher was replaced by a local playable HTML build. The old outside-site launchers are replaced by locally hosted Happy Wheels classic demo and a clearly labeled Krillion fan edition. Getaway Shootout now uses the downloaded Unity build inside the site's game player.

The imported selection from the downloaded collection is Racer, Hextris, Space Invaders, Chrome Dino, Flappy Bird, BreakLock, Tic Tac Toe, Radius Raid, Stack, and Tetris. Sources and retained license files are recorded under `hosted-games/SOURCES.txt`. Wordle was excluded because the supplied copy did not render a working game; Doodle Jump was excluded because the supplied copy depends on missing external images.

Imported games use local assets and an in-page player with restart, fullscreen, and per-game controls. Their game assets are local; Krillion Online Play additionally uses the hosted HTTPS room service. Other pages block third-party network resources; optional analytics and remote decorations were removed. Unity's optional analytics attempts are blocked without modifying its engine binaries. Getaway Shootout needs WebGL and a desktop keyboard; Racer, Space Invaders, Radius Raid, and Tetris also expect desktop controls. Games retain their own audio settings.

### Additional games and Jon / Forrest selection repair

Twelve more local games were added: Edge Surf, Pac-Man, Core Ball, Connect 3, Evil Glitch, A Dark Room, Tower Master, Whac-a-Mole, Fluid Playground, 2048 Cupcakes, 2048 Multitasking, and 2048: Beyond. This brings the pre-pack selection to 28 games. A Dark Room's original audio is retained, with its URLs resolved correctly when loaded inside the arcade player. Optional external decorations are removed; every added game uses local files.

Jon is the default character. A legacy save that selected Forrest without an explicit opt-in returns to Jon, with the original JSON preserved under `jonClickerBackupBeforeJonRepair`. Points, machines, souls, gems, rebirths, and unlocked looks remain intact. The visible Forrest Mode toggle is free, remembers an explicit choice across reloads, and changes the character image, background, and heading together. Restore Original Jon switches back immediately. The global typed-word shortcut is removed so unrelated keyboard input cannot switch characters. Customize can export the pre-repair backup.

Application module and stylesheet URLs include a release version so browsers fetch the repaired files after receiving the updated HTML.

### Offline pack and online cover art

A further twelve games are included from [Offline HTML Games Pack](https://github.com/CoolDude2349/Offline-HTML-Games-Pack/tree/db039c7ff23c3d986ab35aebf6feda213485a27c): 1 on 1 Soccer, 1 on 1 Tennis, Basket Random, Boxing Random, Soccer Random, Volley Random, Bloxorz, Bubble Shooter, Chess, Big Tower Tiny Square, OvO 2, and Retro Ping Pong. The full library contains 41 games. Legacy Flash games run through the pack's included Ruffle emulator and show a play triangle first. Chess supports its local modes; the original online multiplayer option is unavailable. Some games can enter their own fullscreen view; Escape returns to the arcade controls.

The pack's Blumgi Rocket, Retro Bowl, Table Tennis World Tour, and Big Ice Tower Tiny Square copies were excluded after missing-file or runtime checks. Selected source files are preserved unchanged outside the repository; hosted copies add a local-resource policy.

Every non-Jon card now uses a downloaded image sourced online. Jon's existing cover remains unchanged. Image URLs, source pages, and illustrative-art notes are recorded in `assets/covers/SOURCES.json`. Images are hosted locally, so card rendering does not depend on a third-party image server. Settings show “Created by drbutterr & ChatGPT” and retain original game/image credits.

### Browser-sized player, Happy Wheels, and Krillion

Games open in a player that fills the browser viewport without calling the Fullscreen API. A compact header offers Controls, Windowed/Fill browser, Fullscreen, and Close. Controls reveals instructions and Restart. Fullscreen is a separate opt-in: hosted games fullscreen the iframe itself; native games fullscreen their game mount. Escape returns from true fullscreen to the browser-sized player. Games retain their own aspect ratio and internal responsive behavior.

Happy Wheels is the classic v1.10 demo, hosted through the shared Ruffle HTML player. Its included featured levels and original credits are retained; this is not the current full HTML5 release or its online user-level service. The original SWF was extracted unchanged from the supplied offline pack after checking its Git blob hash. Sources: hosted-games/happy-wheels/SOURCE.json.

Krillion — Fan Edition is sammypars’s independent question bank and game implementation, clearly separated from the official krillion.io daily game. The hosted copy uses local assets, local progress, and a visible fan-edition notice. The source project’s external leaderboard adapter and service worker registration are disabled in this copy; single-player nicknames and scores stay on this device. Nearby Play shares names, answers and scores only with the joined room. The original source README and font licenses are preserved. Source commit: 65ce7701772c57b244e07e0fd93b43dafcd2026e at https://github.com/sammypars/Krillion.

### Racing games and Block Blast

Parking Master 5.0 was removed at the user’s request, with restoration backups outside the repo and in Git history. Six classic racers were added: American Racing, American Racing 2, Formula Racer 2012, Grand Prix Go, Grand Prix Go 2, and Heat Rush USA. Original SWFs are unchanged and run in a local Ruffle HTML player; publisher art is downloaded locally. These are stock-car/circuit/road racing games, not official NASCAR games or verified Coolmath-hosted builds. Sources and hashes are in hosted-games/racing/*/SOURCE.json.

Block Blast — Classic is negriniainda’s MIT-licensed independent HTML fan edition, separate from the official mobile app. It retains original drag/drop puzzle logic, touch input, local scores, pause and restart, with namespaced browser storage. Source commit 632c7b148c83776caa91a203c9f160f9234052c1; source README and MIT license retained.

### Online rooms, game controls and clear covers

Krillion Fan Edition now uses **Online Play** for 2–8 devices across different networks. Create a room and share its 8-character code. Everyone sees the active player type live, only that player can submit, and first-player order rotates each round. The host chooses 3/5/7 rounds, 15/25/40/60 seconds per turn, and optional 1/3/5 lives (off by default). Misses/timeouts cost a life; valid duplicate answers cancel points but keep lives. Eliminated players spectate. Last survivor wins; otherwise survivors rank by points. Local single-player modes and history remain intact.

The old direct WebRTC/STUN transport is replaced by an owned Cloudflare Worker + D1 room service on HTTPS port 443. It works without peer-to-peer connectivity, TURN credentials or a player account. This avoids NAT traversal failures between Wi-Fi, mobile data and separate home networks. Both devices need to reach the service, and the host must keep the tab open; networks blocking the site and hosting outages can still prevent play. Two independent clients were tested with RTCPeerConnection disabled against the public service, including live typing, scoring, optional lives and a real timeout. Source, expiry and authentication details are in services/krillion-room-relay/README.md. Single-player makes no connection to this service.

The game’s top bar has a saved **WASD: On/Off** toggle, synchronized with Customize. It takes effect immediately for built-in and accessible embedded games, maps key press/release and legacy key codes, and leaves ordinary HTML text fields and modifier shortcuts alone. Games with trusted-event requirements, inaccessible frames or text fields drawn on a canvas may behave differently. Turning it off releases held mapped keys.

Covers remain unobstructed, with favorite buttons below their artwork. Subway Surfers remains the local Havana classic browser build, retaining original game data, credits and age selection.

### Collection edition and visual refresh

The arcade now contains 98 games. The new Discover page features Drive Mad, a dedicated Jon Clicker card, collection shortcuts, recent games, and an organized library with live counts. Collection/category filters combine with search, favorites, sorting, and history. The responsive layout uses a compact navigation rail on tablets and a drawer on phones; Daylight and the existing color themes remain available. Original Clicker controls and save migrations are preserved.

**Papa’s collection (17):** all 14 original restaurant web games — Pizzeria, Burgeria, Taco Mia!, Freezeria, Pancakeria, Wingeria, Hot Doggeria, Cupcakeria, Pastaria, Donuteria, Cheeseria, Bakeria, Sushiria, and Scooperia — plus Papa Louie 1, 2, and 3. Flipline explicitly supplies these games for other sites at https://www.flipline.com/freegames.html. Their original SWFs and gameinfo files are unchanged. A local HTML player uses shared Ruffle 0.8.0, with its MIT/Apache licenses and verified npm package integrity. Start game enables audio; original splash screens, credits, and game menus remain intact. These are classic web editions, not the newer paid mobile or Deluxe releases. Progress is local to the browser and the game’s own save slots.

**Classics collection (20):** Duck Life 1–4; Bloons Tower Defense 1–5; Learn to Fly 1–3; Achievement Unlocked; Bad Ice Cream; Edge Not Found; Just One Boss; Veloce; Bouncy Basketball; Fireboy and Watergirl: Forest Temple; and Run 2. Original downloads remain outside the repository. Hosted HTML removes optional remote decorations/analytics and restricts resource loading to local/data/blob URLs. Flash titles reuse the local Ruffle player; game binaries retain their original credits. Builds with missing resources or runtime errors were excluded from the public catalog.

**BitLife:** a locally hosted legacy Unity browser build from the supplied collection. It is separate from the current mobile app. The engine and game data are unchanged; the wrapper omits unrelated advertising/analytics and broken loading decorations.

**PolyTrack:** switched from 0.6.3 to the older 0.5.2 release at the user’s request. Original files were downloaded from Kodub’s versioned host. The previous 0.6.3 copy is preserved outside the repository, and the pre-update Git backup also retains it. Original creator links and the arcade’s unofficial-version notice remain. PolyTrack saves belong to the version/browser; don’t assume newer tracks or profiles are backward-compatible.

All non-Jon covers are downloaded online images with provenance in assets/covers/SOURCES.json. The homepage uses higher-resolution Drive Mad publisher art. Jon now has a new logo, three supplied photo looks, and a bidirectional Forrest Mode.

### Drive Mad

Drive Mad is hosted under `hosted-games/drive-mad/` from the pinned BluePotato102 web build listed in game credits. Its HTML, engine, WebAssembly, data, font, and original cover are served locally. The unrelated obfuscated monetization loader is omitted and the hosted page restricts resources to local/data/blob URLs. Original Martin Magni attribution remains visible. The arcade now contains 42 games.

### PolyTrack

PolyTrack 0.5.2 is hosted locally under `hosted-games/polytrack-0.5.2/`, with browser assets downloaded directly from Kodub’s official versioned host. The game retains its original bundles, links, and automatic unofficial notice; its HTML adds the developer-documented reupload configuration and noindex metadata. The arcade displays Kodub attribution, an official-game link, and the terms. WASD/arrows drive, R/Enter resets, and T/Backspace restarts. WebGL is required; online services depend on Kodub and may be unavailable on this host. The cover uses Kodub’s original online artwork. The arcade now has 80 games.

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

### Jon photo archive and complete Forrest swap

Jon Clicker is the only clicker allowed in future additions (AGENTS.md). Its new SVG badge and wordmark also appear on the library cover. Three original user-supplied photos are preserved unchanged in assets/jon-lore/: The Board Meeting, Saxophone CEO, and Bluetooth Bumper. Each has a friendly caption, full-photo viewer and free cosmetic look; no production or prices change. Vehicle jokes do not refer to injuries.

Forrest Mode is independent of the equipped look and swaps whole Jon/Forrest names in both directions throughout the clicker, including shops, achievements, captions and accessible labels. Solo portraits, reciprocal cast portraits, rain, backgrounds and the wordmark follow the mode. Group photos and the car remain their original photographs. Mode/Restore controls keep their literal operational names. Repeated refreshes do not swap already-rendered text again. Opt-in survives reload, original saves remain compatible, and the pre-change raw save is exportable in Customize.

### More games from the supplied discovery sites

Eight additional local games bring the catalog to 98: Yellow, Henry Stickmin: Escaping the Prison, Portal: The Flash Version, The World’s Hardest Game, Age of War, Minesweeper, Missile Game, and n-gon. The first five are unchanged classic Flash binaries, not mobile/remastered editions, running through the existing local Ruffle player. The others retain their source licenses and source links. Core play needs no external host. Optional external online extensions/community services are not included in the local-play guarantee.

Chromebook Unlocked was used as a directory of links to separate game builds; its restricted website code, wrappers, and thumbnails were not copied. Shooym discovery led to independently credited source builds. A stuck Stealing the Diamond loader, missing downloads, a redirecting Retro Bowl build, and all other clickers were excluded. Local-game SOURCE.json files record pinned URLs/commits and modifications; online cover provenance is in assets/covers/SOURCES.json.
