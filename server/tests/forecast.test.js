const nock = require("nock");
const request = require("supertest");

process.env.NODE_ENV = "test";

const app = require("../server");

const OPENWEATHER_BASE_URL = "https://api.openweathermap.org";
const OPENMETEO_BASE_URL = "https://api.open-meteo.com";
const FORECAST_PATH = "/api/v1/forecast";

function buildDailyForecast(count = 8) {
  return Array.from({ length: count }, (_value, index) => ({
    dt: 1717200000 + index * 86400,
    temp: {
      max: 25 + index,
      min: 15 + index
    }
  }));
}

beforeEach(() => {
  process.env.OPENWEATHER_API_KEY = "test-api-key";
  process.env.OPENWEATHER_API_URL = `${OPENWEATHER_BASE_URL}/data/3.0/onecall`;
  process.env.OPENMETEO_API_URL = `${OPENMETEO_BASE_URL}/v1/forecast`;
  process.env.WEATHER_PROVIDER = "openweather";
});

afterEach(() => {
  nock.cleanAll();
  delete process.env.OPENWEATHER_API_KEY;
  delete process.env.OPENMETEO_API_URL;
  delete process.env.WEATHER_PROVIDER;
});

test("returns seven transformed daily forecasts from OpenWeather", async () => {
  nock(OPENWEATHER_BASE_URL)
    .get("/data/3.0/onecall")
    .query((query) => (
      query.lat === "40.7128"
      && query.lon === "-74.006"
      && query.units === "metric"
      && query.appid === "test-api-key"
    ))
    .reply(200, {
      timezone_offset: -14400,
      daily: buildDailyForecast()
    });

  const response = await request(app)
    .get(FORECAST_PATH)
    .query({ lat: 40.7128, lon: -74.006, units: "metric" })
    .expect(200);

  expect(response.body.forecast).toHaveLength(7);
  expect(response.body.forecast[0]).toEqual({
    dayOfWeek: expect.any(String),
    date: expect.stringMatching(/^\d{2}\/\d{2}\/\d{4}$/),
    highTemperature: "25.0 C",
    lowTemperature: "15.0 C"
  });
});

test("returns seven transformed daily forecasts from Open-Meteo without an API key", async () => {
  process.env.WEATHER_PROVIDER = "openmeteo";
  delete process.env.OPENWEATHER_API_KEY;

  nock(OPENMETEO_BASE_URL)
    .get("/v1/forecast")
    .query((query) => (
      query.latitude === "40.7128"
      && query.longitude === "-74.006"
      && query.daily === "temperature_2m_max,temperature_2m_min"
      && query.forecast_days === "7"
      && query.temperature_unit === "fahrenheit"
    ))
    .reply(200, {
      daily: {
        time: [
          "2026-05-27",
          "2026-05-28",
          "2026-05-29",
          "2026-05-30",
          "2026-05-31",
          "2026-06-01",
          "2026-06-02"
        ],
        temperature_2m_max: [78, 79, 80, 81, 82, 83, 84],
        temperature_2m_min: [65, 66, 67, 68, 69, 70, 71]
      }
    });

  const response = await request(app)
    .get(FORECAST_PATH)
    .query({ lat: 40.7128, lon: -74.006, units: "imperial" })
    .expect(200);

  expect(response.body.forecast).toHaveLength(7);
  expect(response.body.forecast[0]).toEqual({
    dayOfWeek: "Wednesday",
    date: "05/27/2026",
    highTemperature: "78.0 F",
    lowTemperature: "65.0 F"
  });
});

test("rejects invalid latitude and unit input", async () => {
  const response = await request(app)
    .get(FORECAST_PATH)
    .query({ lat: 120, lon: -74.006, units: "celsius" })
    .expect(400);

  expect(response.body.error.code).toBe("VALIDATION_ERROR");
  expect(response.body.error.details).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ field: "lat" }),
      expect.objectContaining({ field: "units" })
    ])
  );
});

test("maps OpenWeather auth failures to a handled API error", async () => {
  nock(OPENWEATHER_BASE_URL)
    .get("/data/3.0/onecall")
    .query(true)
    .reply(401, { message: "Invalid API key" });

  const response = await request(app)
    .get(FORECAST_PATH)
    .query({ lat: 40.7128, lon: -74.006, units: "imperial" })
    .expect(502);

  expect(response.body.error.code).toBe("OPENWEATHER_AUTH_FAILED");
});
