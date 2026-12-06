# MATH-241 Unit 1 — Slides 1–139

This 139-slide reveal.js deck adapts the course materials to the Lapis/Paper theme. PowerPoint slides 34 and 35 become one centered Pearson-preview gallery slide.

- The cover centers `assets/cover-transparent.png` over an animated warp-speed starfield canvas.
- Slides with enough room use a navy/gold header and a thin gold footer.
- Reveal.js supplies the slide numbers in c/t format; footer numbers are not hard-coded.
- The cover has a vertical table-of-contents slide linking to the introduction and the beginning of Review Skills.
- The office-location slide uses a header only; the grade-weight slide uses the standard header and footer.
- The title and calculus transition slides omit both bars because they have no conventional slide heading.
- `css/theme.css` contains shared theme, typography, fragment, and bullet styles.
- `css/layouts.css` contains slide layouts and the shared `.placed-image` positioning system.
- Image coordinates use CSS variables such as `--x`, `--y`, `--w`, and `--h` beside each image in `index.html`.
- Slide 4 uses a simple body-only image gallery below the header; slide 6 reveals each full office photo in sequence, with captions in three independent vertical zones.
- Top-level bullet groups and lesson points fade in one at a time; nested bullets and attached formulae remain grouped with their parent, with reveal.js auto-animation enabled for compatible transitions.
- The slide 5 schedule opens in a centered, dismissible enlarged view.
- The slide 8 pie chart fills one slice at a time and highlights the hovered slice.
- Slides 15, 17, 19, and 21 use reusable centered example galleries; slides 23, 25, and 28 use the same gallery with hover, focus, and click/tap answer reveals.
- Slides 41, 46, 47, 52, and 55 use the reusable explanation-above/gallery-below template; the gallery becomes available after the explanatory bullets, and its in-card label supplies the only example counter.
- Slides 32, 33, and 35 remain keyboard-accessible practice tiles that reveal answers.
- Slides 57–59 use hover, keyboard focus, and click/tap answer tiles. The separate source answer-key slide is omitted.
- Pearson-preview images from slides 34, 60, and 72 appear one at a time in a centered gallery.
- Section 2.4, One Sided Limits, occupies slides 62–73. Its supplied homework answer key is included in the answer tiles on slides 70–71.
- Section 2.6, Limits Involving Infinity; Asymptotes, occupies slides 74–90. Practice answers are revealed in the problem tiles, and the Pearson preview is on slide 89.
- Section 2.5, Continuity and the Intermediate Value Theorem, occupies slides 91–104. Slide 94 plays the discontinuities animation on advance, homework answers are in the tiles, and slide 103 is the Pearson preview gallery.
- Section 2.1, Rates of Change and Tangent Lines to Curves, occupies slides 105–115. Slides 108 and 111 open the same velocity activity in a closeable dialog, and the Pearson preview is on slide 114.
- Tangent Lines and Derivative occupies slides 116–129. Slide 124 plays the differentiability animation with the final bullet, and slide 128 contains the Pearson preview gallery.
- The Practice Exam occupies slides 130–139 and includes 50 answer tiles for the 27 numbered questions from the Test 1 practice handout. The two graphs open at a larger size when clicked.
- Opaque raster assets use AVIF where the encoder is available and WebP for the new graph/preview assets; artwork that needs transparency remains PNG.
- `inline_assets.mjs` recursively inlines AVIF, WebP, and PNG assets into the standalone build, including gallery images and videos. The standalone build also embeds the velocity activity.

Open `index.html` in this folder for the editable source version. From the repository root, run `npm run build -- MATH_241/Unit_1` to write the single-file version next to the deck.

The source version loads both local stylesheets and reveal.js from a CDN. The standalone version embeds the local stylesheets and images, but still loads reveal.js from the CDN, so the first launch requires an internet connection.

Generated HTML, ZIP archives, and dependency folders are intentionally excluded from version control.
