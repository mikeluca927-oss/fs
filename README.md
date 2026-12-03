# Carolina Finance Scholars

Website for the Carolina Finance Scholars program at the Darla Moore School of Business: current scholars by class, alumni by graduation year, the program, placements by firm, and how to apply.

Not an official University of South Carolina website.

## Run locally

```bash
npm install
npm run dev
```

Then open the localhost link it prints.

## Build

```bash
npm run build
```

The static site is written to `dist/`.

## Data

- `public/data.json`: scholars and alumni, with photos in `public/photos/`
- `public/logos/`: firm logos
- `scripts/`: the scripts that build `data.json` (class years, placements, bios)
