const openMeteoProvider = require("./openMeteo.provider");
const openWeatherProvider = require("./openWeather.provider");

// Using factory like pattern, to get weather provider, without worrying about underlying implementation...

const weatherProviders = {
  openmeteo: openMeteoProvider,
  openweather: openWeatherProvider
};

function getWeatherProvider(name) {
  return weatherProviders[name];
}

module.exports = { getWeatherProvider };
