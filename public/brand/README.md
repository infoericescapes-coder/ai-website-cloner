# Eric Escapes Brand Kit

Updated December 2026.

Every Eric Escapes product is a file pulled from an archive, not a boxed product: a dark folder holds
museum-style window mounts, and the photograph is the artefact the folder merely sleeves.
Machine-set monospace metadata sits against warm human photography, which is the whole idea: ghost in the machine.

**SHEET: `index.html` / live at `/brand/`.** That is the visual brand sheet. Open it first. This README is the
index for humans and agents who need the file paths, the URLs and the rules in text form.

---

## Folder map

```
public/brand/
├── index.html                    the brand sheet (live at /brand/)
├── README.md                     this file
├── MANIFEST.sha256               checksums for every kit file
├── brand-kit.zip                 the whole kit, minus the sheet and this zip
├── logos/                        6 svg
│   ├── ee-monogram-white.svg     primary mark on dark
│   ├── ee-monogram-black.svg     mark on light
│   ├── ee-monogram-green.svg     accent mark, bound by the green law
│   ├── ee-lockup-horizontal.svg  mark plus wordmark
│   ├── ee-registry-plate.svg     archive registry plate
│   ├── ee-favicon.svg
│   ├── png/                      11 png, raster fallbacks 16 to 512
│   └── reference/
│       └── clear-space.png       clear space diagram, 800x500
├── favicons/                     6 files, favicon-16/32/48/180/512 png plus ee-favicon.svg
├── social/                       6 png
│   ├── og-image-1200x630.png     Open Graph card
│   ├── ig-story-1080x1920.png    Instagram story
│   ├── substack-header-1200x300.png
│   └── 01-board.png, 02-board.png, 03-board.png   cropped layout references, not for posting
├── covers/                       3 jpg, 700x1050, q85
│   ├── ee-01-chaos-to-calm.jpg   CAT. EE-CTC-01, 2 looks
│   ├── ee-02-visual-diary.jpg    CAT. EE-VDC-02, 3 looks, free
│   └── ee-03-sydney-chrome.jpg
├── photography/                  6 jpg, 1200px longest edge, q82
│   ├── 01-the-archivist.jpg      the portrait
│   ├── 02-neon-face.jpg
│   ├── 03-first-light.jpg
│   ├── 04-quiet-streets.jpg
│   ├── 05-after-dark.jpg
│   └── 06-neon-grey.jpg
└── tokens/
    ├── ericescapes-brand.css     CSS custom properties, both palettes
    └── ericescapes-brand.json    same data, W3C DTCG flavoured
```

Covers are encoded as JPEG and named `.jpg`. The kit carries display-weight copies only.
Full resolution 1400x2100 originals stay in the Design Folder and are not mirrored here.

## Live URLs

Every folder is served straight from the site root.

| What | URL form |
|---|---|
| Sheet | `https://www.ericescapes.com/brand/` |
| This README | `https://www.ericescapes.com/brand/README.md` |
| Logos | `https://www.ericescapes.com/brand/logos/{name}.svg` |
| Logo raster | `https://www.ericescapes.com/brand/logos/png/{name}.png` |
| Clear space | `https://www.ericescapes.com/brand/logos/reference/clear-space.png` |
| Favicons | `https://www.ericescapes.com/brand/favicons/{name}` |
| Social | `https://www.ericescapes.com/brand/social/{name}.png` |
| Covers | `https://www.ericescapes.com/brand/covers/{name}.jpg` |
| Photography | `https://www.ericescapes.com/brand/photography/{name}.jpg` |
| Tokens CSS | `https://www.ericescapes.com/brand/tokens/ericescapes-brand.css` |
| Tokens JSON | `https://www.ericescapes.com/brand/tokens/ericescapes-brand.json` |
| Zip | `https://www.ericescapes.com/brand/brand-kit.zip` |
| Manifest | `https://www.ericescapes.com/brand/MANIFEST.sha256` |

## The rules, one screen

**Palette roles.** Two palettes, never interchangeable. ARCHIVE PRINT (`--ee-archive-*`) is for fixed-canvas
artwork: covers, mounts, exports. SITE UI (`--ee-*`) is the ericescapes.com shell and mirrors
`src/app/globals.css` exactly. A cover using `--ee-canvas` reads wrong next to the mats; a page using
`--ee-archive-desk` reads muddy next to real photographs.

**One role, two greys.** The dimmest print grey is `#666b60` (`--ee-archive-dim`) and stays that way on artwork.
As small text on a web page it is too dark to read, so use `#8b9085` (`--ee-archive-dim-screen`) there.

**Type roles.** Space Grotesk for titles only, uppercase, tight tracking, always left aligned and never centred.
IBM Plex Mono for labels, file and catalogue numbers, captions, conservation stamps and cover footers. On covers and
archive pieces it is uppercase with wide tracking at 400/500. Those two are the whole of a cover. The website and documents add one more, for anything
read as sentences, the reader's own system font:

```
-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif
```

Space Grotesk and IBM Plex Mono are free from Google Fonts. The font files are not in this kit.

**Website sizes.** These mirror `src/app/signal.css`. Covers have their own fixed sizes.

| Used for | Phone to desktop | Line height |
|---|---|---|
| Page title | 38 to 92 px, Space Grotesk 700 | 1.02 |
| Section title | 26 to 44 px, Space Grotesk 700 | 1.02 |
| Small title | 20 to 26 px, Space Grotesk 700 | 1.02 |
| Body | 16.5 to 17 px, system sans 400 | 1.7 |
| Labels and captions | 13 px, IBM Plex Mono 400 | 1.5 |
| Footer | 12 px, Space Grotesk 500 | 1.9 |

Reading columns stop at 720 px.

**Website labels.** On the website, labels and captions stay in sentence case: 13 px, letter-spacing 0.02em,
`#a3a79c` (`--ee-label`). Spaced capitals belong to covers and archive pieces.

**The green law.** Green appears in at most two roles per surface, never a third. On an archive cover those two
roles are fixed by the spec: the payline rule and the payload text. If a third green thing appears, one of the
first two was decoration and belongs in `--ee-muted` or a hairline. The reason is the whole brand: photography
must be the only saturated, living element on the page.

On the website the two roles are the main button and live signals, like the blinking dot. Four more things keep
their green there: the footer icons, terminal prompts, the line under the current menu item or tab, and hover
effects.

**No text over a photo.** Captions live on the mat, never on the image. One exception: the place names on the
homepage tiles sit on the photo, over a dark fade. Nowhere else.

**The vocabulary.** Five elements build every surface. Use two or three, never all five at once.

- Folder tab: slanted right edge, names the file
- Corner brackets: frame a panel like a viewfinder
- Specimen mat: pale border `#e9e7dc`, caption printed on the mat
- Catalogue numbers: `FILE · EE-nn` and `CAT. EE-XXX-nn`
- Conservation stamps: "Conservation copy", "Do not discard"

**Voice.** Australian, conversational, honest. Short paragraphs. A mate talking over coffee, not a committee.
Self-deprecating but confident underneath. Anti-gatekeeping without being angry about it. Never marketing
superlatives; always ground an idea in a real place, camera or moment. The register in one line: "the door, not
the destination."

**Terminal voice.** For prompts and status lines only. Lowercase, short, always true: `ls hidden`,
`1 of 6 recovered`. A command always sits beside a plain link that says where it goes.

**Motion.** Motion is a photo arriving, never decoration on top of one. The glitch tears a new photo in as scan
lines and is gone in under a second. The code render builds a photo from green characters as you scroll to it,
once. The ring stands photos in a dark room with a reflection. Never loop an effect over a photo someone is
looking at, never play sound until it is asked for, and with reduced motion show the finished photo straight away.

**Em dash ban.** No em dashes in published copy. Use colons, commas, semicolons or separate sentences.
Australian English spelling throughout: favourite, colour, realised, organised.

**Catalogue numbering.** Tab reads `FILE · EE-nn`, incrementing per release. Header right reads
`CAT. EE-{PRODUCT INITIALS}-nn`, for example Chaos to Calm becomes `CAT. EE-CTC-01`. Footer right reads
`ARCHIVE ENVELOPE / EE-nn`. Used so far: EE-01 Chaos to Calm, EE-02 Visual Diary, EE-03 Sydney Chrome,
EE-04 Simple Social. The kit holds covers for the first three.

## Using the kit

Use the logos to link to Eric Escapes or to write about it, and keep them as they are.
The photos, product covers included, are Eric's. Ask before you use one: info.ericescapes@gmail.com

## Using the marks

- Never rotate, skew, outline, or add effects to any mark
- Never recolour beyond the three colourways: white, black and accent green
- Never set the monogram over a photograph's subject

**Clear space.** One monogram width on every side of the mark. See `logos/reference/clear-space.png`.

**Smallest sizes.** Under 32 px the monogram's lines get too thin to hold. Switch to the favicon mark: same drawing,
twice the weight. It sits on its own black tile, so it is for dark surfaces; on a pale one, keep the black monogram
at 32 px or more. The print sizes are starting points: test on the real paper.

| Mark | Screen | Print |
|---|---|---|
| Monogram | 32 px | 10 mm |
| Favicon mark | 16 px | 5 mm |
| Horizontal lockup | 180 px wide | 40 mm wide |
| Registry plate | 320 px wide | 80 mm wide |

**Colours in the files.** The logo files carry the site palette (`#F2EFE6`, `#050605`, `#5FB53C`). Use them as they
are. The lettering in the lockup and the registry plate is drawn as shapes, so neither needs a font.

---

## Covers

The full cover layout, with canvas coordinates and mount positions, is in `archive-cover-design.md`. That file is not
in this kit: ask Eric for it before building a cover. It was locked on 12 July 2026. The two sections below come from
it, because they get broken most often, and they apply to covers.

### Cover rules

- Photography must be the only saturated, living element; folder and desk stay near-black and quiet
- **No photo over text, ever.** Captions live on the mat, never on the image
- Green appears exactly twice (payline rule + payload)
- No 3D box, no spine, no skeuomorphic packaging, no rotation on mounts (mats sit square)
- No extra ornament: no icons, no emoji, no rounded accent cards
- Title left-aligned; footer is the only full-width closing element
- Keep the payload line short (one line)

### Crop law (subject-preserving, non-negotiable)

Every mat window must hold the photo's main subject, centred or deliberately placed:

- Tune `object-position` per image; never accept a default crop.
- If the subject sits too far off-centre for `object-position` to reach (no slack on that axis
  in a cover fit), **pre-crop a strip from the native file** at the window's exact aspect ratio
  with the subject centred, and mount the crop instead (e.g. `_qs-strip-crop.jpg`, cut 1200x354
  at native resolution for the 1044x308 window).
- Avoid motion-blurred frames at large mat sizes: a soft subject on a sharp mat reads as an
  error, not a pan (learned on the Enoden tram; swapped for the Vespa/café frame).
- Reference subjects, current releases: Opera House + seated figure (First Light) ·
  scooter rider dead-centre (Quiet Streets) · chef in the lit window (After Dark) ·
  cat billboard tight headroom + visible foreground (Neon & Grey) ·
  Vespa + café corner (Warm Afternoon).

---

## About the zip

`brand-kit.zip` holds every folder above plus this README and the token files. It deliberately **excludes
`index.html` (the sheet) and the zip itself**, so the download stays a pure asset bundle and the sheet stays a
live URL rather than a stale local copy.

`logo-white.png` is a legacy asset that predates this kit and is not part of it, so it is excluded too.

Regenerate after changing any asset, from `public/brand/`:

```
rm -f brand-kit.zip MANIFEST.sha256
zip -X -r brand-kit.zip . \
  -x "index.html" "brand-kit.zip" "MANIFEST.sha256" "logo-white.png" ".DS_Store" "*/.DS_Store"
find . -type f ! -name brand-kit.zip ! -name MANIFEST.sha256 \
  ! -name index.html ! -name logo-white.png \
  | sort | xargs shasum -a 256 > MANIFEST.sha256
```

Verify with `shasum -c MANIFEST.sha256` from this folder.
