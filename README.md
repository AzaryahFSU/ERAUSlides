# ERAU Slides

Reveal.js lecture decks organized by course and unit. The repository [home page](https://azaryahfsu.github.io/ERAUSlides/) lists courses.

- [MATH 241, Unit 1](https://azaryahfsu.github.io/ERAUSlides/MATH_241/Unit_1/) · [Unit 1 source notes](MATH_241/Unit_1/README.md)

- [MATH 241, Unit 2](https://azaryahfsu.github.io/ERAUSlides/MATH_241/Unit_2/)
- [MATH 241, Unit 3](https://azaryahfsu.github.io/ERAUSlides/MATH_241/Unit_3/) · [Unit 3 source notes](MATH_241/Unit_3/README.md)
- [MATH 241, Unit 4](https://azaryahfsu.github.io/ERAUSlides/MATH_241/Unit_4/) · [Unit 4 source notes](MATH_241/Unit_4/README.md)
- [MATH 241 Demo](https://azaryahfsu.github.io/ERAUSlides/MATH_241/Demo/) · [Starter template](MATH_241/Demo/README.md)

## Add a deck

1. Create a directory named for the course and unit, such as `MATH_241/Unit_2/`.
2. Put the deck in `index.html` in that directory. Keep its media and styles in `assets/` and `css/` beside the deck, using relative paths.
3. Add the deck's link to the course's `index.html`. For a new course, link its course page from the repository's root `index.html`.

GitHub Pages publishes the directory structure under `https://azaryahfsu.github.io/ERAUSlides/`. Older Unit 1 links with slide anchors or the `print-pdf` option redirect to the new folder. Bookmarks for slides moved from Unit 2 open the matching slide in Unit 3.

## Open or export locally

Open the chosen deck's `index.html` in your browser. To preview directory URLs like GitHub Pages, run `python -m http.server 8000` from the repository root and visit `http://localhost:8000/`.

Run the standalone build from the repository root and pass the deck directory.

```sh
npm run build -- MATH_241/Unit_1
```

The build writes its result beside the selected deck. Unit 1 uses `MATH-241_Unit1_Lapis_reveal.html`, and other decks use `standalone.html`. Running `npm run build` without a path selects Unit 1. The export embeds the deck's local styles and media. Reveal.js and MathJax still load from their CDN.
