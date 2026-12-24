# Green Island Cricket Club - 4K Digital Honours Board Studio

A specialized web application for **Green Island Cricket Club** that generates **4K UHD (3840 × 2160)** images of each honours board page, packaged and sequentially numbered for instant slideshow playback on a USB flash drive.

Engineered specifically for the clubroom's **Yealink MeetingDisplay TV (500 nits)** to prevent harsh glare at night while maintaining razor-sharp gold signwriting typography.

---

## Key Features

- **Genuine 4K UHD Resolution (3840 × 2160)**:
  Renders every virtual board at native 4K UHD resolution, regardless of whether you access the studio from a laptop, desktop, or tablet.
- **Strict < 5 MB File Size Guarantee**:
  Every generated image is strictly guaranteed under **5.0 MB** (typically **0.5 MB – 1.0 MB** in High-Grade 4K JPEG, or **3.5 MB – 4.2 MB** in Lossless PNG). This prevents slideshow lag or file rejection on commercial smart TV USB media players.
- **Yealink 500-Nit Anti-"Flashbang" Calibration**:
  Commercial meeting displays output 500 nits—roughly double standard consumer TVs. The night-calibrated profile uses:
  - **Low Average Picture Level (Low APL)**: Deep, aged espresso-mahogany timber (`#0d0401` to `#260e05`) with soft perimeter vignettes and no blinding varnish hotspots.
  - **Warm Burnished Antique Gold**: Replaces specular white-yellows with warm champagne gold (`#DFBE73`), antique gold (`#C59635`), and mellow brass (`#966816`), preserving high readability without night-time glare.
  - **3 Color Profiles**: *Yealink 500-Nit Clubroom (Recommended)*, *500-Nit Deep Night (Extra Subdued)*, and *Club Daylight (High Ambient)*.
- **Sequential USB-Ready File Naming**:
  Automatically zero-pads and numbers filenames in presentation order so the Yealink TV plays them in exact sequence:
  - `01_GICC_Presidents.jpg`
  - `02_GICC_Life_Members.jpg`
  - `03_GICC_Representatives.jpg`
  - `04_GICC_Batting_Centuries_Page_1_of_3.jpg`
  - `05_GICC_Batting_Centuries_Page_2_of_3.jpg`
  - `06_GICC_Batting_Centuries_Page_3_of_3.jpg`
  - `07_GICC_Bowling_Records_Page_1_of_2.jpg`
  - `08_GICC_Bowling_Records_Page_2_of_2.jpg`
  - `09_GICC_Bowling_Special_Milestones.jpg`
  - `10_GICC_Our_Proud_Sponsors.jpg`
- **One-Click USB Download & Preview Slideshow**:
  - **Download All (ZIP)**: Packages all 4K boards plus a setup readme into a single archive ready to extract onto a USB key.
  - **Download All (Files)**: Triggers sequential individual browser downloads.
  - **Single Board Download & 4K Inspector**: Inspect any board in high resolution and download individual boards on demand.
  - **Full-Screen Slideshow Preview (`?preview`)**: Preview all 4K boards in full-screen slideshow mode using the default rotation interval (`15s` per board). Supports optional query parameters:
    - `?preview` / `?preview=true` — starts slideshow at default `15s` (`BOARD_CONFIG.rotationIntervalMs`).
    - `?preview=10` (or `?speed=10`) — custom transition interval in seconds (minimum `2s`).
    - `?preset=yealinkNight|yealinkExtraDim|daylight` — selects the 500-nit colour profile.
    - Controls: auto-hiding HUD on mouse move, `←` / `→` (prev/next), `Space` (pause/play), `F` or double-click (fullscreen), `Esc` (exit).
- **Live Google Sheets Synchronization**:
  Silently pulls fresh club records from the published Google Sheet with instant offline fallback to pre-bundled club records.
- **Flanking Sponsor Plaques & Dedicated Showcase Board**:
  Cycles club sponsor logo plaques across the top header of sequential boards and concludes with the dedicated full-screen *"OUR PROUD SPONSORS"* showcase board (adaptive centered-row layout). Logos stored in `images/sponsors/` are automatically trimmed, mounted on seamless color-matched enamel plates, and anti-glare calibrated for the selected 500-nit profile.

---

## Managing Sponsor Logos

Sponsor logo images live in `images/sponsors/` and are mapped by filename in the Google Sheet **`Sponsors`** tab (`Logo` column) as well as offline fallback config in `js/config.js`.

- **Supported formats**: `.svg`, `.webp`, `.png`, `.jpg` / `.jpeg` (`.gif` and `.avif` also served locally).
- **Recommended workflow**:
  1. Place the logo file in `images/sponsors/` (e.g. `new-sponsor.png`).
  2. Add a row to the `Sponsors` Google Sheet tab with the sponsor `Name` and `Logo` filename (`new-sponsor.png`).
  3. Optionally mirror the entry in `BOARD_CONFIG.sponsors.list` and `BOARD_CONFIG.initialData.Sponsors` in `js/config.js` for instant offline loading.
- **Image-only plaques**: When a logo loads, only the logo is displayed (no text name). If a logo file is missing or fails to load, the plaque falls back cleanly to engraved gold text.
- **Local server requirement**: Because browsers restrict 4K `<canvas>` exports (`canvas.toBlob()`) for local image files opened via `file://`, always run via `npm start`, VS Code Live Server, or GitHub Pages when exporting boards.

---


## Running Locally

You can run the 4K studio locally using any of the following methods:

### Method 1: Using Node.js (Quickest - zero dependencies)
Run the built-in lightweight local server from the project directory:
```bash
npm start
# or
node server.js
```
This automatically launches your default web browser to `http://localhost:3000`.

### Method 2: Using VS Code Live Server
If you use VS Code:
1. Right-click `index.html`.
2. Click **"Open with Live Server"**.

### Method 3: Using Python
If you have Python installed:
```bash
python -m http.server 8000
```
Then open `http://localhost:8000` in your web browser.

### Method 4: Directly Opening `index.html`
You can double-click `index.html` to open it in Chrome, Edge, or Safari directly. The studio includes pre-bundled offline club records so it displays instantly even without a local web server (though running via `npm start` / HTTP server is recommended for live Google Sheets syncing).

---

## Yealink MeetingDisplay TV USB Setup Guide

1. **Generate and Download Images**:
   - Open `index.html` (or your GitHub Pages deployment).
   - Click **Download All (ZIP)** in the top toolbar.
2. **Copy to USB Flash Drive**:
   - Insert a USB flash drive (FAT32 or exFAT formatted) into your computer.
   - Extract the downloaded ZIP archive and copy the numbered image files (`01_...`, `02_...`, etc.) into a folder on the USB key.
3. **Plug into Yealink TV**:
   - Insert the USB drive into any available USB port on the Yealink MeetingDisplay TV.
4. **Start Slideshow**:
   - On the Yealink TV home screen, open the **Media Player** or **Files** app.
   - Select your USB flash drive and navigate to the honours board folder.
   - Tap **Play / Slideshow**.
   - Set the transition interval to **15 seconds** (or your preferred duration).
   - Because of the numerical prefix, the TV will smoothly rotate through all boards in exact sequence.

---

## File Structure

- `index.html`: 4K Image Studio interface with responsive gallery, 500-nit profile selector, format picker, and USB setup guide.
- `css/styles.css`: Mahogany and antique-gold studio dashboard styling, 16:9 responsive canvas preview cards, and full-screen 4K inspector modal.
- `js/canvas4k.js`: Core 4K (3840 × 2160) canvas rendering engine, 500-nit luminance palettes, procedural hardwood timber, beveled framing, and strict < 5MB compression logic.
- `js/jszip.min.js`: Self-contained, zero-dependency offline ZIP packaging library.
- `js/app.js`: Studio orchestration, background Google Sheets syncing, batch rendering, and USB download workflows.
- `js/board.js`: Pagination and multi-column balancing engine.
- `js/config.js`: Honours board categories configuration and pre-bundled club data.
- `js/sheets.js`: RFC-4180 CSV parser and Google Sheets live data fetcher.
