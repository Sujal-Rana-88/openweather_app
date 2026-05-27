const { transformOpenMeteoForecast } = require("../../utils/forecastFormatter");
const { fetchProviderForecast } = require("./weatherProviderClient");

const DEFAULT_OPENMETEO_URL = "https://api.open-meteo.com/v1/forecast";

function getForecast({ lat, lon, units }) {
  return fetchProviderForecast({
    providerName: "Open-Meteo",
    codePrefix: "OPENMETEO",
    url: process.env.OPENMETEO_API_URL || DEFAULT_OPENMETEO_URL,
    params: {
      latitude: lat,
      longitude: lon,
      daily: "temperature_2m_max,temperature_2m_min",
      forecast_days: 7,
      timezone: "auto",
      temperature_unit: units === "imperial" ? "fahrenheit" : "celsius"
    },
    transformResponse: (payload) => transformOpenMeteoForecast(payload, units)
  });
}

module.exports = { getForecast };
