import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000",
  timeout: 10000
});

export async function fetchForecast(params) {
  const response = await api.get("/api/v1/forecast", { params });
  return response.data;
}
