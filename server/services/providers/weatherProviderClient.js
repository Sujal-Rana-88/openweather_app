// This is shared file for all weather providers, it will handle things like network errors, calling api using axios, mapping ApppErrors,,,
const axios = require("axios");

const { AppError } = require("../../utils/errors");

async function fetchProviderForecast({
  providerName,
  codePrefix,
  url,
  params,
  transformResponse,
  statusErrorMap = {}
}) {
  try {
    const response = await axios.get(url, {
      timeout: Number(process.env.WEATHER_API_TIMEOUT_MS) || 8000,
      params
    });

    return transformResponse(response.data);
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    throw mapProviderError(error, providerName, codePrefix, statusErrorMap);
  }
}

function mapProviderError(error, providerName, codePrefix, statusErrorMap) {
  if (!axios.isAxiosError(error)) {
    return new AppError(
      500,
      `Unable to fetch the forecast from ${providerName}.`,
      "FORECAST_FETCH_FAILED"
    );
  }

  if (error.code === "ECONNABORTED") {
    return new AppError(
      504,
      `${providerName} request timed out.`,
      `${codePrefix}_TIMEOUT`
    );
  }

  if (!error.response) {
    return new AppError(
      502,
      `${providerName} is currently unreachable.`,
      `${codePrefix}_UNREACHABLE`
    );
  }

  const mappedError = statusErrorMap[error.response.status];

  if (mappedError) {
    return new AppError(502, mappedError.message, mappedError.code);
  }

  return new AppError(
    502,
    `${providerName} returned an error while fetching the forecast.`,
    `${codePrefix}_ERROR`,
    { status: error.response.status }
  );
}

module.exports = { fetchProviderForecast };
