# Where2

Where2 helps you discover nearby places and events, save ideas, and put together an itinerary. The interface is in English and combines a searchable results panel with an interactive map.

## Screenshots

### Explore places and events

![Where2 desktop view with search, filters, nearby results, and map](docs/screenshots/desktop-overview.png)

### Create a community event

Select **Create event**, then click the map to choose its location.

![Community event form and map location picker](docs/screenshots/create-event.png)

### Responsive mobile layout

![Where2 responsive mobile layout with the map and navigation](docs/screenshots/mobile-overview.png)

## Features

### Find places

- Search 56 place categories, organized into:
  - **Food & Drink:** Cafes, restaurants, fast food, bakeries, ice cream shops, bars, pubs, beer gardens, and food courts.
  - **Culture:** Cinemas, theaters, museums, art galleries, libraries, and community centers.
  - **Entertainment:** Bowling alleys, arcades, escape rooms, casinos, theme parks, water parks, zoos, aquariums, and nightclubs.
  - **Outdoors & Sports:** Parks, playgrounds, swimming pools, sports centers, fitness centers, golf courses, mini golf, picnic areas, viewpoints, tourist attractions, and beaches.
  - **Shopping:** Supermarkets, convenience stores, shopping malls, clothing stores, bookstores, florists, gift shops, and electronics stores.
  - **Lodging & Transport:** Hotels, motels, hostels, guest houses, campgrounds, and gas stations.
  - **Services:** Pharmacies, banks, ATMs, clinics, dentists, hospitals, and coworking spaces.
- Search by city, or use **Near me** and allow the browser to access your location.
- Search places by name, activity, or address. Place results are ordered by distance, with favorite categories prioritized.
- Adjust the search radius from 1 to 20 km and set a smaller maximum distance for displayed results.
- Save favorite categories to make them easier to find and prioritize their results.

### Discover events

- Browse events from SeatGeek alongside nearby places and community events.
- Filter SeatGeek events by any date, a specific day, the upcoming weekend, or the next 7, 14, or 30 days.
- Search event names using the same search field.
- Hide SeatGeek or community events from the current results. **Refresh results** restores hidden events.

### Create and save plans

- Create a community event by selecting **Create event**, choosing a point on the map, and entering its name, date/time, and optional address.
- Save places or events to **Saved**. Saved plans remain in this browser.
- Add results to **Itinerary**, reorder or remove stops, and clear the itinerary.
- See the estimated distance between itinerary stops and share the plan via WhatsApp. Distances are straight-line estimates, not turn-by-turn routes.

### Explore the map

- Pan and zoom an OpenTopoMap map with markers for places, SeatGeek events, and community events.
- Select a result to focus its map marker; select a marker to highlight its result.
- When creating a community event, click the map to set its location.
- The responsive map frame includes a result count, loading indicator, marker legend, and map attribution.

## Getting started

### Requirements

- Node.js and npm versions supported by Vite 8.
- A SeatGeek client ID to load SeatGeek events.

### Install and run

```powershell
npm ci
Copy-Item .env.example .env
```

Edit `.env` and set your SeatGeek client ID:

```dotenv
VITE_SEATGEEK_CLIENT_ID=your_seatgeek_client_id
```

Then start the development server:

```powershell
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

The SeatGeek client ID is needed for event search; place discovery and the map use OpenStreetMap services. Browser geolocation requires permission and a secure context, such as `localhost` or HTTPS. Vite variables prefixed with `VITE_` are included in client-side code; do not put private secrets in them.

## Data and services

- Place search uses OpenStreetMap data through Overpass, with Nominatim as a fallback. City lookup uses Nominatim.
- Map tiles are provided by OpenTopoMap and use Leaflet.
- SeatGeek supplies ticketed event listings and requires the client ID configured above.
- Saved plans, itinerary stops, favorite categories, and community events are stored in the browser's `localStorage`. There is no account or application database.
- Map and place data availability depends on the external services and their coverage or rate limits.

The map opens near Dacula, Georgia by default. Use **Explore by city** or **Near me** to search another area.

## Development commands

```powershell
npm run dev       # Start the Vite development server
npm run lint      # Run ESLint
npm run build     # Create a production build in dist/
npm run preview   # Preview the production build locally
```

## Project structure

```text
src/
  App.jsx                  App state, search, filters, saved plans, and itinerary
  App.css                  Application layout and responsive styles
  components/
    LeafletMap.jsx         Interactive map and place/event markers
  data/
    placeCategories.js     Searchable place categories
  services/
    communityEvents.js     Community events and local persistence
    places0sm.js           OpenStreetMap search and city geocoding
    seatgeekEvents.js      SeatGeek event search
    planStorage.js         Saved plans and itinerary storage
    categoryFavorites.js   Favorite category storage
docs/
  screenshots/             README screenshots
```
