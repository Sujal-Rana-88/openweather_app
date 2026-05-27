const { AppError } = require("../utils/errors");

function notFoundHandler(req, _res, next) {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`, "NOT_FOUND"));
}

function errorHandler(error, _req, res, _next) {
  const statusCode = error instanceof AppError ? error.statusCode : 500;
  const response = {
    error: {
      code: error.code || "INTERNAL_SERVER_ERROR",
      message: statusCode === 500 && !(error instanceof AppError)
        ? "Internal server error."
        : error.message
    }
  };

  if (error.details) {
    response.error.details = error.details;
  }

  if (process.env.NODE_ENV !== "test" && statusCode >= 500) {
    console.error(error);
  }

  res.status(statusCode).json(response);
}

module.exports = {
  errorHandler,
  notFoundHandler
};
