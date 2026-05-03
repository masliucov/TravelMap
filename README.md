# TravelMap

An interactive 3D globe to track countries you've visited and places you want to go.

## Features

- **Interactive globe** — click any country to mark it as visited or add it to your wishlist
- **Two map styles** — terrain (satellite) and minimal (flat colour)
- **Sidebar** — searchable list of all your destinations, filterable by status
- **Persistent storage** — data is saved in `localStorage` and restored on every visit
- **Stats** — live count of visited countries and percentage of the world explored

## Tech stack

- [React](https://react.dev/) + [Vite](https://vitejs.dev/)
- [globe.gl](https://github.com/vasturiano/globe.gl) for the 3D WebGL globe
- [Natural Earth GeoJSON](https://github.com/vasturiano/react-globe.gl) for country borders

## Getting started

```bash
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173).

## Build

```bash
npm run build
```
