const Joi = require("joi");

const { AppError } = require("../utils/errors");

const forecastQuerySchema = Joi.object({
  lat: Joi.number().min(-90).max(90).required().messages({
    "number.base": "Latitude must be a number.",
    "number.min": "Latitude must be greater than or equal to -90.",
    "number.max": "Latitude must be less than or equal to 90.",
    "any.required": "Latitude is required."
  }),
  lon: Joi.number().min(-180).max(180).required().messages({
    "number.base": "Longitude must be a number.",
    "number.min": "Longitude must be greater than or equal to -180.",
    "number.max": "Longitude must be less than or equal to 180.",
    "any.required": "Longitude is required."
  }),
  units: Joi.string().valid("standard", "metric", "imperial").required().messages({
    "any.only": "Units must be one of standard, metric, or imperial.",
    "any.required": "Units are required."
  })
}).unknown(false);

function validateForecastQuery(req, _res, next) {
  // Convert query-string numbers before they reach the service layer.
  const { value, error } = forecastQuerySchema.validate(req.query, {
    abortEarly: false,
    convert: true
  });

  if (error) {
    const details = error.details.map((detail) => ({
      field: detail.path.join("."),
      message: detail.message
    }));

    return next(
      new AppError(
        400,
        "Invalid forecast request parameters.",
        "VALIDATION_ERROR",
        details
      )
    );
  }

  req.validatedQuery = value;
  return next();
}

module.exports = { validateForecastQuery };
