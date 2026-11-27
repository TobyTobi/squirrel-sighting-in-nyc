# squirrel_sightings

An interactive map of the 2020 NYC Squirrel Sightings data (the #MakeOverMonday dataset), built with D3.

Each dot is one squirrel, colored by primary fur color. Click a legend entry to hide or show a fur color, use the area dropdown to focus on one part of the city, and hover a dot for its details. The bars on the right count sightings per park for whatever is currently shown.

## Run it

`data.json` is loaded with `fetch`, so open the folder through a local web server rather than double-clicking `index.html`:

```
python -m http.server 8000
```

Then browse to http://localhost:8000.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure |
| `styles.css` | Styling |
| `app.js` | Map, legend, filter and park bars |
| `data.json` | 433 squirrel records exported from the Tableau workbook |
| `Tableau-Public-helper.csv` | One row per park (count and average position), handy for joining in Tableau Public |
| `world-geometry.js` | Simplified NYC borough boundaries used as the basemap |
| `d3-array.min.js`, `d3-geo.min.js` | D3 modules (see `THIRD-PARTY-NOTICES.txt`) |

## Data notes

- 92 of the 433 records have no latitude/longitude. They are kept in `data.json` and counted in the legend, but they cannot be placed on the map. The page says so.
- `Tableau-Public-helper.csv` averages positions only over records that have coordinates.
- Field names in `data.json` are shortened from the workbook's (for example `Primary Fur Color` is `furColor`, `Squirrel Latitude (DD.DDDDDD)` is `lat`).

## Sources

- Squirrel data: the `squirrel-data` source in the Tableau workbook "Squirrel Sightings in NYC 2020 #MakeOverMonday".
- Borough boundaries: NYC Department of City Planning borough boundaries, via https://github.com/dwillis/nyc-maps, simplified for the web.
