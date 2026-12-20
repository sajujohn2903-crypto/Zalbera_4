# Zalbera · website

Black-and-gold site for Zalbera eau de parfum.

1. **Hero:** a cinematic video. The bottle spins down into its gift box, the lid seals and the gold logo glows. It plays once, then hands over to a seamless loop of the closed box with drifting incense smoke. Phones get a portrait 1080 × 1920 version and PC a wide 1920 × 1080 one.
2. **A scent that tells a story:** Prestige King's notes on a line drawing of the bottle.
3. **The collection:** a pinned horizontal scroll through all 8 fragrances in arched cards.
4. **Find your scent, the Alfaro signature, Inner Circle sign-up and footer.**
5. **Product pages:** `product.html#alfaro`, `product.html#oud-rosara` and so on.

## Files
- `index.html`: the homepage
- `product.html`: a page for each fragrance
- `video/`: hero intro and loop for phone (`-m`) and PC (`-d`), plus still frames shown while they load
- `img/`: product photos (`img/p/` for product page galleries). `assets/`: logo mark and wordmark (SVG)

## Run locally
```
python3 -m http.server 8000
```
then open http://localhost:8000. It can be hosted as-is on GitHub Pages.

## Not connected yet
- Prices are placeholders (AED 250 / 395): edit `SIZES` in `product.html`.
- The bag is kept in the visitor's browser; checkout, reviews and the email sign-up are not connected to a service.
