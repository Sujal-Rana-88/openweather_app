# Weather Forecast

Full-stack JavaScript app that accepts latitude, longitude, and temperature units, then returns a seven-day forecast. It supports Open-Meteo for free local demos and OpenWeather One Call 3.0 for the original assignment requirement.

## Requirements

- Node.js 20+
- OpenWeather One Call API key only when `WEATHER_PROVIDER=openweather` 
- Docker, if running with Compose

## Backend

```bash
cd server
cp .env.example .env
# Default WEATHER_PROVIDER=openmeteo does not need an API key.
# To use OpenWeather, set WEATHER_PROVIDER=openweather and OPENWEATHER_API_KEY.
npm install
npm run dev
```

API:

```http
GET /api/v1/forecast?lat=40.7128&lon=-74.0060&units=imperial
```

Supported units are `standard`, `metric`, and `imperial`.

Providers:

```env
WEATHER_PROVIDER=openmeteo
```

Uses Open-Meteo without an API key.

```env
WEATHER_PROVIDER=openweather
OPENWEATHER_API_KEY=your_openweather_api_key
```

Uses OpenWeather One Call 3.0.

## Frontend

```bash
cd client
npm install
npm run dev
```

The Vite app defaults to `http://localhost:5000` for the API. Override it with `VITE_API_BASE_URL`.

## Tests

```bash
cd server
npm test
```

## Docker Compose

From the project root:

```bash
docker compose up --build
```

Client: `http://localhost:3000`

Server: `http://localhost:5000`
