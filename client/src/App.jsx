import { useState } from "react";
import { CloudSun, Loader2, Search } from "lucide-react";

import { fetchForecast } from "./api";

const DEFAULT_FORM = {
  lat: "40.7128",
  lon: "-74.0060",
  units: "imperial"
};

const UNIT_OPTIONS = [
  { value: "imperial", label: "°F" },
  { value: "metric", label: "°C" },
  { value: "standard", label: "K" }
];

function App() {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [forecast, setForecast] = useState([]);
  const [location, setLocation] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const data = await fetchForecast(form);
      setForecast(data.forecast);
      setLocation(data.location);
    } catch (requestError) {
      const apiMessage = requestError.response?.data?.error?.message;
      setForecast([]);
      setLocation(null);
      setError(apiMessage || "Unable to retrieve the forecast.");
    } finally {
      setIsLoading(false);
    }
  }

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  return (
    <main className="app-shell">
      <section className="forecast-workspace">
        <header className="page-header">
          <div className="brand-mark" aria-hidden="true">
            <CloudSun size={28} />
          </div>
          <div>
            <p className="eyebrow">OpenWeather One Call</p>
            <h1>Seven-Day Forecast</h1>
          </div>
        </header>

        <form className="forecast-form" onSubmit={handleSubmit}>
          <label>
            Latitude
            <input
              name="lat"
              inputMode="decimal"
              value={form.lat}
              onChange={updateField}
              placeholder="40.7128"
              required
            />
          </label>

          <label>
            Longitude
            <input
              name="lon"
              inputMode="decimal"
              value={form.lon}
              onChange={updateField}
              placeholder="-74.0060"
              required
            />
          </label>

          <fieldset className="unit-picker">
            <legend>Units</legend>
            <div className="unit-options">
              {UNIT_OPTIONS.map((option) => (
                <label key={option.value}>
                  <input
                    type="radio"
                    name="units"
                    value={option.value}
                    checked={form.units === option.value}
                    onChange={updateField}
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <button className="submit-button" type="submit" disabled={isLoading}>
            {isLoading ? <Loader2 className="spin" size={18} /> : <Search size={18} />}
            Get Forecast
          </button>
        </form>

        {error && <div className="error-banner">{error}</div>}

        {location && (
          <p className="location-line">
            Forecast for {location.lat}, {location.lon}
          </p>
        )}

        <section className="forecast-grid" aria-live="polite">
          {forecast.map((day) => (
            <article className="forecast-card" key={day.date}>
              <p className="weekday">{day.dayOfWeek}</p>
              <p className="date">{day.date}</p>
              <div className="temperature-row">
                <span>
                  <strong>{day.highTemperature}</strong>
                  High
                </span>
                <span>
                  <strong>{day.lowTemperature}</strong>
                  Low
                </span>
              </div>
            </article>
          ))}
        </section>
      </section>
    </main>
  );
}

export default App;
