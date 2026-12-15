# Ahmed Nabil — Portfolio

**Live site:** [ahmednabil9.github.io/Portfolio](https://ahmednabil9.github.io/Portfolio/)

Single-page portfolio for **Ahmed Nabil**, WordPress developer: WooCommerce stores, Elementor builds from Figma, Dokan marketplaces and corporate websites.

Static HTML, CSS and one small JS file. No build step, no dependencies, no framework. Drop the folder on any host and it works.

## Structure

```
index.html                  the whole page
assets/css/style.css        styles (colours and spacing are CSS variables at the top)
assets/js/main.js           hero animation, scroll reveals, progress bar
assets/img/                 project screenshots, AN logo, favicon, social card
assets/fonts/               Inter (self-hosted, variable weight 400-800)
PUBLISH.md                  how to put this on GitHub Pages
```

## Local preview

Open `index.html` in a browser. That is enough: every path is relative.

## Editing

- **Text** lives in `index.html`, one `<article class="card">` per project.
- **Colours** are the CSS variables at the top of `assets/css/style.css`, sampled from the AN monogram: teal `#17c3c9` to blue `#0b6fe8` on `#04080f`.
- **A project screenshot** is `assets/img/<name>.webp` at 1568×980. Replace the file and keep the name, or add a new `<article>` and point the `img src` at the new file.

## Credits

- AN monogram: Ahmed Nabil.
- Inter typeface: SIL Open Font License 1.1, see `assets/fonts/OFL.txt`.
