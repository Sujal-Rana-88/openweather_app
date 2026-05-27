const { AppError } = require("../../utils/errors");
const { transformOpenWeatherForecast } = require("../../utils/forecastFormatter");
const { fetchProviderForecast } = require("./weatherProviderClient");

const DEFAULT_OPENWEATHER_URL = "https://api.openweathermap.org/data/3.0/onecall";

function getForecast({ lat, lon, units }) {
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey) {
    throw new AppError(
      500,
      "OpenWeather API key is not configured.",
      "CONFIG_ERROR"
    );
  }

  return fetchProviderForecast({
    providerName: "OpenWeather",
    codePrefix: "OPENWEATHER",
    url: process.env.OPENWEATHER_API_URL || DEFAULT_OPENWEATHER_URL,
    params: {
      lat,
      lon,
      units,
      appid: apiKey,
      exclude: "current,minutely,hourly,alerts"
    },
    transformResponse: (payload) => transformOpenWeatherForecast(payload, units),
    statusErrorMap: {
      401: {
        code: "OPENWEATHER_AUTH_FAILED",
        message: "OpenWeather rejected the configured API key."
      },
      403: {
        code: "OPENWEATHER_AUTH_FAILED",
        message: "OpenWeather rejected the configured API key."
      },
      429: {
        code: "OPENWEATHER_RATE_LIMITED",
        message: "OpenWeather rate limit was reached."
      }
    }
  });
}

module.exports = { getForecast };
