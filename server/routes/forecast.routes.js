const express = require("express");

const { getForecast } = require("../controllers/forecast.controller");
const { validateForecastQuery } = require("../validators/forecast.validator");

const router = express.Router();

router.get("/", validateForecastQuery, getForecast);

module.exports = router;
