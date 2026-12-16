# CK3-Inspired Game Prototype

A small browser-based proof of concept for a character-driven historical strategy game.

## First prototype goals
- A compact 2D map of the Bronze Age Cradle of Civilization, centered around c. 2000 BC.
- Selectable regions with concise historical context and clear notes where evidence is uncertain.
- A flow from choosing a region and people to creating and previewing a character.
- A small starter set of appearance options and personality traits.
- Colorful, atmospheric pixel-art presentation, with historically grounded Bronze Age clothing and details.

## Scope
This is an early visual and interaction prototype, not a complete simulation. It does not attempt to model the full world, all historical periods, or the full character and political systems.

## Run locally
Open `index.html` in a modern browser. If your browser restricts local files, run a simple local server from this folder:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Historical framing
The map represents regions and cultural/political landscapes around 2000 BC. It does not project modern nation-state borders or identities onto the Bronze Age. Labels and boundaries are approximate where evidence is uncertain.

## Geographic data
The rebuilt physical basemap in `map-data.js` is derived from [Natural Earth 1:10m Physical Vectors](https://www.naturalearthdata.com/downloads/10m-physical-vectors/), including land polygons, islands, and river/lake centerlines. Natural Earth provides modern physical geography as a geographic reference; it is not used as a source for Bronze Age political borders or settlement claims. The game's visual terrain treatment is rendered separately from these geographic outlines.
