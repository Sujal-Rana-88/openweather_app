const { getSevenDayForecast } = require("../services/weather.service");

async function getForecast(req, res, next) {
  try {
    const { lat, lon, units } = req.validatedQuery;
    const forecast = await getSevenDayForecast({ lat, lon, units });

    res.json({
      location: { lat, lon },
      units,
      forecast
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getForecast };
