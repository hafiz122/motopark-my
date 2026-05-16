# MotoPark MY

MotoPark MY is a web application that helps Malaysian motorcyclists find safe, legal, and convenient parking spots across Malaysia.

## The Problem

- **46.6%** of all registered vehicles in Malaysia are motorcycles
- **3.3 million+** motorcycles in the Klang Valley alone
- Each shopping mall provides limited motorcycle parking, often poorly signposted
- No centralized, crowdsourced platform exists for discovering motorcycle parking in Malaysia

## Features

- **Interactive Map** - OpenStreetMap-powered map with dark theme showing parking spot locations
- **Spot Search** - Search by area, mall name, or street name
- **Feature Filters** - Filter by Free, Covered, 24 Hours, Near Transit, or Shaded
- **Spot Cards** - Displays fee, address, features, star rating, and review count
- **Card-Map Sync** - Click a card to center the map, click a marker to scroll the card
- **Map Zoom & Pan** - Mouse wheel zoom, click-and-drag pan, reset view
- **Submit Spot** - Crowdsourced form to add new spots
- **Dark Theme** - Charcoal canvas with amber accents

## Tech Stack

- [React 19](https://react.dev/) - UI framework
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [Vite](https://vitejs.dev/) - Build tool
- [Tailwind CSS 3.4](https://tailwindcss.com/) - Styling
- [shadcn/ui](https://ui.shadcn.com/) - UI components
- [Leaflet](https://leafletjs.com/) - Interactive maps (open source)
- [React-Leaflet](https://react-leaflet.js.org/) - React bindings for Leaflet
- [OpenStreetMap](https://www.openstreetmap.org/) - Map tile data (open data)
- [CartoDB](https://carto.com/) - Dark map tiles
- [Lucide React](https://lucide.dev/) - Icons

## Data Sources

### Statistics (computed from raw government data)

All statistics are calculated at runtime from verified government sources.

| Display Value | Raw Data | Source | How Computed |
|---|---|---|---|
| 46.6% | 8,219,715 motorcycles / 17,645,391 total | [MOT.gov.my](https://www.mot.gov.my/en/land/reports/quarterly-statistics-of-land-transport) | `(motorcycles / total) * 100` |
| 3.3M+ | 3,341,802 (WP KL + Selangor) | [data.gov.my](https://data.gov.my/dashboard/car-popularity) | `count / 1,000,000` |
| 12 | 12 spots in dataset | This app | `PARKING_SPOTS.length` |

Note: Vehicle registration data originates from JPJ (Road Transport Department) and is published by MOT in their Quarterly Statistics of Land Transport reports. Since 1 Oct 2016, JPJ data is no longer displayed directly on MOT's portal; it is accessed via [data.gov.my](https://data.gov.my/).

### Parking Spot Data

| Field | Source | Verification |
|---|---|---|
| Coordinates (lat, lng) | Google Maps | Searched each location name |
| Fees (RM) | Publicly available mall info | Approximate; cross-referenced where possible |
| Features | Google Maps Street View | Visual verification of covered areas, CCTV, etc. |
| Ratings | Seeded data | Initial ratings for launch; intended to be replaced by community reviews |

### Map

- Tiles: [OpenStreetMap](https://www.openstreetmap.org/) data via [CartoDB](https://carto.com/) Dark Matter
- Library: [Leaflet](https://github.com/Leaflet/Leaflet) (open source)

## File Structure

```
src/
  data/
    parkingSpots.ts     # Dataset with 12 spots + map projection
    stats.ts            # Statistics with raw data + computations
  index.css             # Global styles + Leaflet dark theme
  main.tsx              # Entry point
  App.tsx               # Main app component
public/
  marker-icon.png       # Leaflet marker (from node_modules/leaflet/dist/images/)
  marker-shadow.png     # Leaflet shadow (from node_modules/leaflet/dist/images/)
```

## Getting Started

### Prerequisites

- Node.js 20+
- npm

### Install

```bash
npm install
```

### Development

```bash
npm run dev
```

Opens at `http://localhost:5173`

### Production Build

```bash
npm run build
```

Output in `dist/`

## Contributing

Contributions are welcome. If you know a parking spot that should be added, open an issue or submit a PR with the spot data following the existing format in `src/data/parkingSpots.ts`.

Areas that need help:

- Expanding coverage to Penang, Johor Bahru, Kota Kinabalu, and other cities
- Adding real user ratings and reviews
- Photo upload for each spot
- Progressive Web App (PWA) support

## License

MIT

## Credits

- Map: [OpenStreetMap](https://www.openstreetmap.org/) contributors
- Tiles: [CartoDB](https://carto.com/)
- Stats: [Ministry of Transport Malaysia](https://www.mot.gov.my/), [data.gov.my](https://data.gov.my/)
