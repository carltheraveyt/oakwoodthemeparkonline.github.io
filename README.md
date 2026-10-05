# Oakwood Theme Park Online

A responsive community website for the Roblox group **Oakwood Theme Park Online**, made with plain HTML, CSS and JavaScript. The original supplied logo is preserved in `assets/logo.png`.

## Run locally

Install Node.js 18 or newer. No dependencies need to be installed.

Open PowerShell in this folder and run:

```powershell
npm.cmd run dev
```

Visit **http://localhost:4173**. The server binds to your computer only. Press **Ctrl+C** to stop it. Reload the browser after editing a source file.

The Windows examples use `npm.cmd` so they work when PowerShell blocks `npm.ps1`. On macOS or Linux, use `npm` in place of `npm.cmd`.

If port 4173 is already in use, select another port in PowerShell:

```powershell
$env:PORT = '4174'
npm.cmd run dev
```

## Edit the website

- `index.html`: homepage.
- `rides.html`: rides and attractions.
- `plan-your-visit.html`: joining and visit guidance.
- `community.html`: Roblox community information.
- `news.html`: park journal with editorial ride spotlights and visit guides.
- `styles.css`: colours, typography, layout and responsive styling.
- `app.js`: shared interactions and editable website data.
- `assets/`: the original logo and website artwork. Keep `assets/logo.png` unchanged.

Edit text and page structure in the HTML files. Edit ride, journal and other shared data in `app.js`. Check official group announcements before adding news or operational information.

The official ride roster was supplied for this website. Use these exact displayed names: Treetops; Speed No Limits; Drenched; Scorches Flying school; Waterfall; Dizzy Disk; Megaphobia; Bounce; Vertigo. The catalogue contains nine attractions; the screenshot gallery contains four official images, covering the entrance and three rides. Additional cards use labelled concept artwork or branded ride graphics.

Saved favourites and the visit checklist use the visitor's browser storage. There is no backend, and the website does not collect newsletter signups.

The official Roblox destinations are:

- Group: https://www.roblox.com/communities/17078700/Oakwood-Theme-Park-Online
- Game: https://www.roblox.com/games/130094160358660/Oakwood-Theme-Park-Online

## Check and build

```powershell
npm.cmd run check
npm.cmd run build
npm.cmd run preview
```

The check validates required pages, local links, assets, HTML anchors and JavaScript syntax. It does not verify external services or replace a browser accessibility review.

The build copies the HTML pages, `styles.css`, `app.js` and the complete `assets` folder into `dist/`. Source files are preserved. It never recursively deletes existing files, so remove obsolete output files yourself when retiring a page or asset. `npm.cmd run preview` serves `dist/` at **http://localhost:4173**.

## Publish

Run the check and build, then upload the **contents** of `dist/` to any static website host. `index.html` should be at the host's website root, with the other HTML files and `assets/` beside it. On a host with build settings, use `npm run build` as the build command and `dist` as the publish directory. No server-side code, account keys or package installation are required.

Keep the HTML filenames when uploading because the navigation uses those filenames. The project also works from a subfolder when its relative file structure is preserved.

## Content and artwork

This is a website for the Roblox park community. Inspiration comes from the clear navigation, prominent attraction artwork and visit planning used by theme park websites. No association with another park operator is implied.

Artwork sources:

- `assets/logo.png`: the original user-supplied logo, saved byte for byte without changes.
- `assets/park-hero.png`: conceptual park illustration generated with the built-in image generation tool, labelled as an illustration on the website. Its generation prompt is saved in `assets/park-hero-prompt.txt`.
- `assets/game-1.png`: official Roblox game screenshot showing the entrance.
- `assets/game-2.png`: official Roblox game screenshot showing Treetops.
- `assets/game-3.png`: official Roblox game screenshot showing Dizzy Disk.
- `assets/game-4.png`: official Roblox game screenshot showing Waterfall.

The official screenshots come from the game's Roblox listing linked above. Preserve the distinction between the conceptual illustration and actual gameplay images when updating the site.

The self-hosted Barlow Condensed and DM Sans fonts use the SIL Open Font License. Their license texts are included in `assets/barlow-OFL.txt` and `assets/dm-sans-OFL.txt`.

- `assets/speed-concept.png`: generated steel coaster concept artwork. The prompt is saved in `assets/speed-concept-prompt.txt`.
- `assets/park-hero.webp` and `assets/speed-concept.webp`: compressed copies used by the site; PNG originals are retained.

Roblox content was verified on 5 October 2026 through the [group API](https://groups.roblox.com/v1/groups/17078700), [experience API](https://games.roblox.com/v1/games?universeIds=8365017423) and [official thumbnail API](https://thumbnails.roblox.com/v1/games/multiget/thumbnails?universeIds=8365017423&countPerUniverse=10&defaults=true&size=768x432&format=Png&isCircular=false). The website does not imply live opening times, ride operation, event dates or ticket prices.

## Private published site

https://oakwood-theme-park-online.carl232488.chatgpt.site

If you host this site on another domain, update the canonical and Open Graph URL metadata in each HTML page to that domain.
