# Nährwerte Generator Pro

A lightweight, fully client-side tool for generating EU-compliant nutrition facts tables for Shopify product pages — as inline-styled HTML, as a Figma-ready table, as an Excel-transposed table, as a normal copy-paste table, or as a raw table snippet. Built to speed up the daily catalog work of creating and maintaining product nutrition labels.

No backend, no database, no build step — everything runs in the browser and your data stays on your machine.

## Overview

Nährwerte Generator Pro connects directly to a local folder on your computer (via the browser's File System Access API) and stores every product as a plain `.json` file. For each product you enter the name, SKU, ingredients, and the standard EU nutrition values (energy, fat, saturated fat, carbohydrates, sugar, fiber, protein, salt), then style the resulting table (borders, header line, inner lines, row-by-row dividers, spacing) exactly the way it needs to appear on the storefront.

From there, the same data can be exported in whatever format the task at hand needs:

- **Inline-styled HTML** — ready to paste straight into a Shopify product description
- **A live visual preview** — see exactly how the table will render before copying anything
- **A copy-paste table** — normal or transposed, with or without labels, copied to the clipboard as both rich HTML and TSV so it pastes cleanly into Excel, Google Sheets, or Figma

## Screenshots

**Product editor** — enter product data, nutrition values, and fine-tune table styling (borders, header line, inner lines, per-row dividers) while the live preview updates on the right.

![Product editor](resources/Bildschirmfoto%202026-08-04%20um%2009.29.04.png)

**Live preview (Echtansicht)** — a true-to-storefront rendering of the generated table.

![Live preview](resources/Bildschirmfoto%202026-08-04%20um%2009.30.05.png)

**HTML code view** — the same table as copy-ready, inline-styled HTML for pasting into Shopify.

![HTML code view](resources/Bildschirmfoto%202026-08-04%20um%2009.29.56.png)

**Table view** — a plain data table (normal or transposed) for pasting into Excel, Sheets, or Figma.

![Table view](resources/Bildschirmfoto%202026-08-04%20um%2009.30.11.png)

## Features

### Local, file-based product management
- Connects to any local folder via the File System Access API — no server, no account, no cloud storage
- Each product is stored as an individual, human-readable `.json` file inside that folder
- The last connected folder is remembered (via IndexedDB) and reconnects automatically on the next visit
- Search and sort products alphabetically or by last modified
- Create, edit, and delete products from a sidebar list
- Required-field validation with instant visual feedback (green/red) on every mandatory field

### Nutrition data entry
- Full EU nutrition table per 100 g: energy (kJ/kcal), fat, of which saturates, carbohydrates, of which sugars, fiber, protein, salt
- Free-text ingredients list and footnotes field
- Adjustable spacing between the ingredients block and the nutrition table

### Table styling control
- Toggle horizontal divider lines row by row (header, energy, fat, saturates, carbs, sugar, fiber, protein, salt)
- Independent styling for outer frame (width, corner radius, color), header underline (width, color), and inner lines (width, color)
- Toggle left/middle/right vertical borders
- **Apply styling globally** — push the current design (borders, colors, spacing) to every saved product in one click, so the whole catalog stays visually consistent

### Triple preview & export
- **Echtansicht (live view)** — renders the table exactly as it will appear
- **HTML code** — inline-styled HTML, one click to copy for pasting into a Shopify product description
- **Tabellen (table)** — a plain data table with a toggle for transposing rows/columns and a toggle for including labels; copies to the clipboard as rich HTML *and* TSV simultaneously, so it pastes correctly into Excel, Google Sheets, or Figma tables

### Data safety
- One-click backup of all products into a timestamped JSON file inside a `backups/` subfolder
- Import/restore products from a previously created backup file
- Unsaved-changes protection: warns before switching products, creating a new one, or closing the tab while there are unsaved edits

## Tech stack

Plain HTML, CSS, and vanilla JavaScript — no framework, no package manager, no build step.

- [File System Access API](https://developer.mozilla.org/en-US/docs/Web/API/File_System_Access_API) for reading/writing product files directly on disk
- `IndexedDB` for remembering the connected folder between sessions
- Google Fonts (Inter, Outfit)

## Browser requirements

The File System Access API is required for folder access and is currently only supported in **Chromium-based browsers** (Google Chrome, Microsoft Edge, Opera, Brave, etc.). Firefox and Safari are not supported.

## Getting started

No installation or dependencies required.

1. Clone or download this repository.
2. Open `index.html` directly in a Chromium-based browser, or serve the folder locally, e.g.:
   ```bash
   npx serve .
   # or
   python3 -m http.server
   ```
3. Click **"Ordner wählen"** (Choose folder) and grant read/write access to a local folder where your products should be stored.

## Usage

1. **Connect a folder** — this becomes your product database; every product is saved there as a `.json` file.
2. **Create or select a product** from the sidebar (search and sort are available).
3. **Fill in the product data**: name, SKU, ingredients, and all nutrition values.
4. **Adjust the table styling** — borders, header line, inner lines, per-row dividers, spacer height — or reuse a previous product's look via **"Design global anwenden"**.
5. **Preview** the result in the *Echtansicht* tab, check the markup in *HTML Code*, or switch to *Tabellen* for a plain data table.
6. **Copy** what you need — "HTML kopieren" for the storefront, "Tab. kopieren" for Excel/Sheets/Figma.
7. **Save** the product, and periodically use **Backup** to export a snapshot of the whole catalog, or **Import** to restore one.

## Data & storage

- Every product is one JSON file, named after the product, inside the folder you selected.
- Backups are written to a `backups/` subfolder as `backup_<timestamp>.json`, containing the full product catalog.
- No data ever leaves your machine — there is no server component and no network request involved in storing or generating data.

## Project structure

```
.
├── index.html      # App shell / markup
├── script.js       # Application logic (NutritionApp)
├── styles.css      # Styling
└── resources/      # Screenshots used in this README
```

## License

This project is licensed under the **MIT License** with the **Commons Clause** condition — see the [LICENSE](LICENSE) file for details.

- **Allowed:** Free use, modification, and distribution for personal or internal business purposes (e.g., generating nutrition tables for your own storefront).
- **Not allowed:** Selling the software, offering it as a hosted service (SaaS), or providing paid consulting/support services based primarily on its functionality.

*Disclaimer: This tool is provided "as is" without warranty of any kind. Users are responsible for verifying the legal accuracy and compliance of generated nutrition labels before publishing.*
