import axios from "axios";

const DEFAULT_API_URL = import.meta.env.VITE_API_URL || "https://customer-churn-prediction-production-29a8.up.railway.app";

const api = axios.create();

api.interceptors.request.use((config) => {
  const stored = localStorage.getItem("api_base_url");
  config.baseURL = stored && stored.trim() !== "" ? stored.trim() : DEFAULT_API_URL;
  return config;
});

export default api;
