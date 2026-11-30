# MATH-241 Unit 1 — Slides 1–11

This reveal.js deck recreates the first 11 slides from the uploaded PowerPoint using the Lapis/Paper theme.

- The cover centers `assets/cover-transparent.png` over an animated warp-speed starfield canvas.
- Slides with enough room use a navy/gold header and a thin gold footer.
- The office-location slide uses a header only; the grade-weight slide uses the standard header and footer.
- The title and calculus transition slides omit both bars because they have no conventional slide heading.
- `css/theme.css` contains shared theme, typography, fragment, and bullet styles.
- `css/layouts.css` contains slide layouts and the shared `.placed-image` positioning system.
- Image coordinates use CSS variables such as `--x`, `--y`, `--w`, and `--h` beside each image in `index.html`.
- Slide 4 uses a simple body-only image gallery below the header; slide 6 reveals each full office photo in sequence, with captions in three independent vertical zones.
- Logical bullet groups use one parent fragment; nested bullets appear with that parent.
- The slide 5 schedule opens in a centered, dismissible enlarged view.
- The slide 8 pie chart fills one slice at a time and highlights the hovered slice.
- Opaque raster assets use WebP at display-appropriate dimensions; artwork that needs transparency remains PNG.

Open `index.html` for the editable source version, or run `npm run build` after editing it to generate the single-file version.

The source version loads both local stylesheets and reveal.js from a CDN. The standalone version embeds the local stylesheets and images, but still loads reveal.js from the CDN, so the first launch requires an internet connection.

Generated HTML, ZIP archives, and dependency folders are intentionally excluded from version control.
