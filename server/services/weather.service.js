const { AppError } = require("../utils/errors");
const { getWeatherProvider } = require("./providers");

async function getSevenDayForecast({ lat, lon, units }) {
  const providerName = (process.env.WEATHER_PROVIDER || "openmeteo").toLowerCase();
  // Calling that factory function we are just giving provider name & it will fetch everything from .env file
  const provider = getWeatherProvider(providerName);

  if (!provider) {
    throw new AppError(
      500,
      "Unsupported weather provider configured.",
      "CONFIG_ERROR",
      { provider: providerName }
    );
  }

  return provider.getForecast({ lat, lon, units });
}

module.exports = { getSevenDayForecast };
