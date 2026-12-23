# Colour Palette Generator

Generate accessible colour palettes from a single base colour, built by **Rishi Singh (RAZY)**.

![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-f7df1e)
![Tests](https://img.shields.io/badge/tests-node%3Atest-43853d)
![License](https://img.shields.io/badge/license-MIT-blue)

## Features

- Five harmony modes: analogous, complementary, triadic, split complementary and monochromatic
- Pick a base colour with the colour picker, type a hex value, or generate a random base
- Every swatch shows HEX, RGB and HSL — tap any value to copy it
- WCAG contrast ratio against white on every swatch, with an AA badge at 4.5:1 or higher
- Readable text colour chosen automatically for each swatch
- One-click export as CSS custom properties (`--palette-1` … `--palette-5`)
- Fully local: no account, no uploads, no dependencies

## Run locally

```bash
npm start        # serves the folder at http://localhost:3000
```

Or open `index.html` through any static file server. No build step required.

## Test

```bash
npm test         # node --test
```

Colour conversion, harmony generation and contrast maths live in `src/color.js` as pure functions with unit tests.

## Project structure

```text
index.html          Page markup
styles.css          Responsive dark UI
src/color.js        Colour conversion, palettes, WCAG contrast (pure, tested)
src/app.js          Controls, rendering and copy-to-clipboard
tests/              node:test unit tests
```

## Author

Rishi Singh — Full Stack Developer | Product & Brand Designer, Ranchi, Jharkhand, India.
GitHub: [@itsmerishisingh](https://github.com/itsmerishisingh)

## License

MIT — see [LICENSE](LICENSE).
