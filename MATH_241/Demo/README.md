# MATH 241 Demo

[Launch Lab](https://azaryahfsu.github.io/ERAUSlides/MATH_241/Demo/) demonstrates the slide patterns in a short calculus lesson. [Open the starter deck](https://azaryahfsu.github.io/ERAUSlides/MATH_241/Demo/template.html) to see the same layouts with editable prompts.

## Start a new deck

1. Copy the `Demo` folder to the new deck directory, such as `MATH_241/Unit_2/`.
2. Replace the copied `index.html` with the contents of `template.html`. Edit the title, table-of-contents links, slides, and answer text in `index.html`.
3. Put new media and activities beside the deck in `assets/`. Keep the paths relative, and delete the sample assets once you have replaced their references.
4. Link to the new deck from `MATH_241/index.html`.

The two HTML files use the same `css/theme.css`, `css/layouts.css`, and `js/deck.js`. Copy them with the deck. The slide numbers come from Reveal.js.

## Reuse a layout

| Pattern | Where to edit |
| --- | --- |
| Cover and contents | Update the cover text and links in the vertical cover stack. Give linked slides unique section IDs. |
| Section divider and lesson | Copy a divider or a `.standard-slide`. Keep the header and footer with the body styles used in the template. |
| Sequential bullets | Add `data-reveal-bullets` to the top-level list. Put supporting text, equations, and sub-bullets inside their parent bullet. |
| Timed media | Set `data-reveal-with="1"`, `"last"`, or `"after"` on a sibling element to show it with a bullet or one step afterward. A figure with `data-reveal-video` plays when it appears. Keep the video controls available. |
| Image zoom and activity | An image inside a button with `data-zoom-image` opens in the shared dialog. To embed a calculator or other HTML activity, set the dialog iframe’s `data-src` and use a `data-open-activity` button. The iframe stays loaded between opens. |
| Example and Pearson galleries | Use `data-gallery-item` for text examples, or list the image paths in `data-sources` for a preview. Supply one description per image in `data-image-alts`, separated by `|`. At either end, the corresponding arrow resumes ordinary Reveal navigation. |
| Homework | Copy an `.answer-tile`, give its answer a unique ID, and match that ID in `aria-controls`. Hover, tap, or activate the button with Enter or Space. Set `--columns` on the tile grid to fit the questions. |
| Group work | Copy the question cards and give groups a prompt for what to share. |
| Pie animation | Change the button labels, positive `data-value` entries, and `--series-color` values. The chart calculates percentages from the values. |

In your own activity, a child iframe can support Escape by sending `window.parent.postMessage('close-deck-activity', '*')`. The slide deck only accepts this close message from its activity iframe.

## Preview and build

Open `index.html` or `template.html` in a browser. From the repository root, export the showcase with `npm run build -- MATH_241/Demo`. The resulting `standalone.html` embeds the local stylesheet, controls, and media. Reveal.js and MathJax still load from their CDN.
