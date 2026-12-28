# Colour Atlas

A world of colour, one palette at a time.

**[Open Colour Atlas](https://harutokutoda.github.io/colour-atlas/)**

Colour Atlas is a library of colour palettes, by experts and original, with tools for exploring and using them. It runs entirely in your browser, with no account, no tracking and no server.

## What you can do

- Search and filter palettes by name, HEX value, colour, mood, category and size
- Require colours, ask for any one of several, or leave colours out
- Copy HEX, RGB and HSL values, or export as CSS variables, JSON and PNG
- Generate and edit your own palettes with colour harmony rules
- Check text contrast against WCAG AA and AAA
- Preview palettes on websites, branding, print and interiors
- Keep favourites and collections, and back them up as a file

Saved items live in your browser. Clearing site data removes them, so export a backup if they matter to you. Colour names are approximate.

## Credits

- Combinations from Sanzo Wada's *A Dictionary of Colour Combinations*, using the [dataset](https://github.com/mattdesl/dictionary-of-colour-combinations) by Matt DesLauriers and Dain M. Blodorn Kim. Colours are converted from print values and may differ from the book.
- This product includes color specifications and designs developed by [Cynthia Brewer](https://colorbrewer.org/).

Neither has endorsed this project. Licence texts are in `THIRD-PARTY-LICENSES.txt`.

## Running it yourself

The site is plain HTML, CSS and JavaScript.

```
python3 build.py https://USER.github.io/REPO/
```

This writes the finished site to `dist/`, including a page per palette, a sitemap and social preview images. Publish the contents of `dist/` with any static host.

To add your own palettes, edit `data.js`. Each line is `name|colours|categories|moods|description`.
