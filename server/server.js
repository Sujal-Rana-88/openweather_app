require("dotenv").config();

const cors = require("cors");
const express = require("express");
const helmet = require("helmet");
const morgan = require("morgan");

const { errorHandler, notFoundHandler } = require("./middleware/error.middleware");
const { rateLimiter } = require("./middleware/rateLimiter.middleware");
const forecastRoutes = require("./routes/forecast.routes");

const app = express();
const port = process.env.PORT || 5000;
const apiV1Prefix = "/api/v1";

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "*" }));
app.use(express.json());
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}
app.use(rateLimiter);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Version 1 forecast API endpoint
app.use(`${apiV1Prefix}/forecast`, forecastRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Weather API listening on port ${port}`);
  });
}

module.exports = app;
