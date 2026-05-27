const { AppError } = require("./errors");

const UNIT_LABELS = {
  standard: "K",
  metric: "C",
  imperial: "F"
};

function transformOpenWeatherForecast(payload, units) {
  const dailyForecasts = payload && payload.daily;
  const timezoneOffsetSeconds = Number(payload && payload.timezone_offset) || 0;

  if (!Array.isArray(dailyForecasts) || dailyForecasts.length < 7) {
    throw new AppError(
      502,
      "OpenWeather returned an incomplete daily forecast.",
      "OPENWEATHER_INCOMPLETE_RESPONSE"
    );
  }

  return dailyForecasts.slice(0, 7).map((day) => {
    if (!day.dt || !day.temp || !isFiniteNumber(day.temp.max) || !isFiniteNumber(day.temp.min)) {
      throw new AppError(
        502,
        "OpenWeather returned malformed daily forecast data.",
        "OPENWEATHER_MALFORMED_RESPONSE"
      );
    }

    const date = dateFromUnixSeconds(day.dt, timezoneOffsetSeconds);

    return {
      dayOfWeek: new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        timeZone: "UTC"
      }).format(date),
      date: formatDate(date),
      highTemperature: formatTemperature(day.temp.max, units),
      lowTemperature: formatTemperature(day.temp.min, units)
    };
  });
}

function transformOpenMeteoForecast(payload, units) {
  const daily = payload && payload.daily;
  const times = daily && daily.time;
  const highs = daily && daily.temperature_2m_max;
  const lows = daily && daily.temperature_2m_min;

  if (!Array.isArray(times) || !Array.isArray(highs) || !Array.isArray(lows) || times.length < 7) {
    throw new AppError(
      502,
      "Open-Meteo returned an incomplete daily forecast.",
      "OPENMETEO_INCOMPLETE_RESPONSE"
    );
  }

  return times.slice(0, 7).map((dateText, index) => {
    if (!isFiniteNumber(highs[index]) || !isFiniteNumber(lows[index])) {
      throw new AppError(
        502,
        "Open-Meteo returned malformed daily forecast data.",
        "OPENMETEO_MALFORMED_RESPONSE"
      );
    }

    const date = dateFromIsoDate(dateText);

    return {
      dayOfWeek: weekdayFromDate(date),
      date: formatDate(date),
      highTemperature: formatTemperature(normalizeTemperature(highs[index], units), units),
      lowTemperature: formatTemperature(normalizeTemperature(lows[index], units), units)
    };
  });
}

function dateFromUnixSeconds(unixSeconds, timezoneOffsetSeconds) {
  // OpenWeather timestamps are UTC seconds; applying the location offset formats local dates.
  return new Date((unixSeconds + timezoneOffsetSeconds) * 1000);
}

function dateFromIsoDate(dateText) {
  const [year, month, day] = String(dateText).split("-").map(Number);

  if (!year || !month || !day) {
    throw new AppError(
      502,
      "Weather provider returned an invalid forecast date.",
      "FORECAST_DATE_ERROR"
    );
  }

  return new Date(Date.UTC(year, month - 1, day));
}

function weekdayFromDate(date) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    timeZone: "UTC"
  }).format(date);
}

function formatDate(date) {
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  const year = date.getUTCFullYear();

  return `${month}/${day}/${year}`;
}

function formatTemperature(value, units) {
  return `${Number(value).toFixed(1)} ${UNIT_LABELS[units]}`;
}

function normalizeTemperature(value, units) {
  if (units === "standard") {
    return Number(value) + 273.15;
  }
  return value;
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

module.exports = {
  transformOpenMeteoForecast,
  transformOpenWeatherForecast,
  formatTemperature
};
