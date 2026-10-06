# Oakwood Theme Park Online

A responsive bilingual community website for the Roblox group **Oakwood Theme Park Online**, made with plain HTML, CSS and JavaScript. English is the default, with complete Welsh versions of all six pages in `cy/`. The original supplied logo is preserved in `assets/logo.png`.

Use the **Cymraeg** language switch to open the Welsh version of the current page. The **English** switch returns to its English version. Both preserve the current page and fragment anchor, including links to the gallery, FAQs or saved visit plan.

## Design reference

The website recreates the layout and style of the official Oakwood website [archived on 21 August 2018](https://web.archive.org/web/20180821183729/https://www.oakwoodthemepark.co.uk/): the Nilland typography, purple navigation and star title bars, large image carousel, blue coaster background and six-tile homepage. Interior pages use the same white content panel and left image sidebar. The supplied logo, Roblox screenshots, nine official rides, 24/7 opening, group-member operation, team roster and Welsh translation remain part of the recreation. Historical ticket, event and contact destinations are adapted to the online park’s working pages and Roblox links.

`assets/2018-background.jpg`, `assets/2018-stars.png` and the Nilland WOFF2 fonts were retrieved from the archived theme. Exact source URLs are recorded in `assets/2018-design-sources.txt`. Shared layout and the accessible carousel are in `app.js`; homepage slides and tiles are in the English and Welsh `index.html` files. The slideshow pauses for keyboard focus, pointer hover or reduced-motion preference; visitors can also pause it and select a slide.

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
- `meet-the-team.html`: every Management-and-above Roblox group member, with usernames, roles and avatar images.
- `cy/`: Welsh versions of those same six HTML pages, with matching filenames.
- `styles.css`: colours, typography, layout and responsive styling.
- `app.js`: shared interactions and editable website data.
- `assets/locale-cy-ui.json`: Welsh shared interface text, accessibility labels and status messages.
- `assets/locale-cy-content.json`: Welsh dynamic ride and editorial content.
- `i18n.js`: generated localisation script, loaded before `app.js` on both language versions.
- `assets/`: the original logo and website artwork. Keep `assets/logo.png` unchanged.

Edit English page text and structure in the root HTML files and the matching Welsh content in `cy/`. Edit English ride, journal and other shared data in `app.js`; maintain the matching Welsh text in the two locale JSON files. Check official group announcements before adding news or operational information.

After changing a locale JSON file, regenerate `i18n.js` and reload the browser:

```powershell
node scripts/locales.mjs
```

The build also regenerates `i18n.js`. Edit the JSON sources instead of the generated script.

The official ride roster was supplied for this website. Use these exact displayed names: Treetops; Speed: No Limits; Drenched; Scorch’s Flying School; Waterfall; Dizzy Disk; Megaphobia; Bounce; Vertigo. The catalogue contains nine attractions. Speed: No Limits, Drenched and Megaphobia are marked Coming Soon (Ar ddod yn fuan in Welsh), as supplied by the user. Their statuses appear in ride cards, details, saved plans and relevant homepage/journal previews. The park remains open 24/7. The gallery contains four official Roblox listing images plus four additional user-supplied park screenshots. Speed: No Limits uses the user-supplied Roblox screenshot. All nine ride cards now use park screenshots. Megaphobia uses the user-supplied Roblox screenshot.

The park is open **24/7**, and anyone who joins its Roblox group can operate available rides. Both language versions state these details and include the requested recreation/non-affiliation footer notice.

Saved favourites and the visit checklist use the visitor's browser storage and are shared between the English and Welsh versions on the same website. Switching languages keeps the same saved rides and checklist. There is no backend, and the website does not collect newsletter signups.

The official Roblox destinations are:

- Group: https://www.roblox.com/communities/17078700/Oakwood-Theme-Park-Online
- Game: https://www.roblox.com/games/130094160358660/Oakwood-Theme-Park-Online

## Refresh the team

```powershell
npm.cmd run refresh-team
```

This explicitly fetches Roblox’s official public role list, finds the Management rank and fetches every role at or above it through all pages. It deduplicates members with multiple roles, retains the highest role, downloads current full-avatar PNGs, and updates `assets/team.json` plus both team pages. No Roblox sign-in or key is needed. The current roster has 13 distinct members, checked on 5 October 2026. Each page shows its snapshot date; avatars and memberships update when this command is run, rather than automatically on each visitor request. Run the check and build, then publish the refreshed output.

`scripts/team-pages.mjs` generates cards between the HTML `TEAM` markers. Edit the surrounding page copy freely. Complete role pagination and avatar sources are recorded in `assets/team.json`.

## Check and build

```powershell
npm.cmd run check
npm.cmd run build
npm.cmd run preview
```

The check validates required pages, local links, assets, HTML anchors and JavaScript syntax. It does not verify external services or replace a browser accessibility review.

The build regenerates `i18n.js` and both team pages from saved data, then copies all 12 HTML pages (six English and six Welsh), `styles.css`, `app.js`, `i18n.js` and the complete `assets` folder into `dist/`, preserving the `cy/` directory. Source files are preserved. It never recursively deletes existing files, so remove obsolete output files yourself when retiring a page or asset. `npm.cmd run preview` serves `dist/` at **http://localhost:4173**.

## Publish

Run the check and build, then upload the **contents** of `dist/` to any static website host. English `index.html` should be at the host's website root, with the other English HTML files, shared scripts, `assets/` and `cy/` beside it. Keep the six Welsh pages inside `cy/`. On a host with build settings, use `npm run build` as the build command and `dist` as the publish directory. No server-side code, account keys or package installation are required.

Keep the HTML filenames and the complete `cy/` structure when uploading because navigation and language switches use those paths. The project also works from a subfolder when its relative file structure is preserved.

## Content and artwork

This is a website for the Roblox park community. Inspiration comes from the clear navigation, prominent attraction artwork and visit planning used by theme park websites. No association with another park operator is implied.

Artwork sources:

- `assets/logo.png`: the original user-supplied logo, saved byte for byte without changes.
- `assets/park-hero.png`: earlier conceptual park illustration, retained in the project archive and no longer displayed on the website. Its generation prompt is saved in `assets/park-hero-prompt.txt`.
- `assets/game-1.png`: official Roblox game screenshot showing the entrance.
- `assets/game-2.png`: official Roblox game screenshot showing Treetops.
- `assets/game-3.png`: official Roblox game screenshot showing Dizzy Disk.
- `assets/game-4.png`: official Roblox game screenshot showing Waterfall.
- `assets/drenched-drop.png`, `assets/drenched-boat.png`, `assets/scorches-flying-school.png`, `assets/dizzy-disk.png`: additional user-supplied Roblox park screenshots, preserved unchanged.
- `assets/vertigo.png`: the exact user-supplied Roblox Vertigo screenshot, preserved unchanged and used on its ride card and ride details in both languages.
- `assets/bounce.png`: the exact user-supplied Roblox Bounce screenshot, preserved unchanged and used on its ride card and ride details in both languages.
- `assets/megaphobia.png`: the exact user-supplied Roblox wooden coaster screenshot, preserved unchanged and used on the Megaphobia ride card, ride details and journal story.
- `assets/speed-no-limits.png`: the exact user-supplied Roblox Speed: No Limits screenshot, preserved unchanged and used on its ride card, ride details, homepage carousel and thrill-rides tile in both languages.
- `assets/speed-placeholder.png`: the former real-world photograph, retained in the project archive and no longer displayed on the website.
- `assets/team/`: current original full Roblox avatar thumbnails; member and source details are in `assets/team.json`.
- `assets/wales.svg`: the unmodified Welsh flag from Wikimedia Commons, provided under CC0/public domain. Its source, attribution and licence details are recorded in `assets/wales-LICENSE.txt`.

The official screenshots come from the game's Roblox listing linked above. The additional ride screenshots were supplied by the user. Megaphobia’s former conceptual artwork is retained only in the project archive.

The earlier Barlow Condensed and DM Sans fonts remain in the asset archive with their SIL Open Font License texts. The current design uses the archived Nilland fonts; their source details are in `assets/2018-design-sources.txt`.

- `assets/speed-concept.png` and `.webp`: earlier steel coaster concept artwork, retained in the project archive. The Speed card now uses the supplied Roblox screenshot. The old prompt is saved in `assets/speed-concept-prompt.txt`.
- `assets/park-hero.webp`: compressed version of the former conceptual artwork, retained in the project archive with its PNG original.

Roblox content was verified on 5 October 2026 through the [group API](https://groups.roblox.com/v1/groups/17078700), [experience API](https://games.roblox.com/v1/games?universeIds=8365017423) and [official thumbnail API](https://thumbnails.roblox.com/v1/games/multiget/thumbnails?universeIds=8365017423&countPerUniverse=10&defaults=true&size=768x432&format=Png&isCircular=false). The 24/7 opening and group-member ride operation information was supplied by the user. Team membership and avatars come from official public Roblox APIs. The website does not claim live individual ride statuses, event dates or ticket prices.

## Private published site

https://oakwood-theme-park-online.carl232488.chatgpt.site

If you host this site on another domain, update the canonical, Open Graph and language-alternate (`hreflang`) URLs in all 12 HTML pages to that domain, keeping the English and Welsh paths paired.
