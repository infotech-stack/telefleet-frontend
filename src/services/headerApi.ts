import axios from "axios";

// Use environment variable instead of local config files
export const environment = {
  backendUrl: import.meta.env.VITE_BACKEND_URL, // must be set in .env or Vercel Dashboard
};

const api = axios.create({
  baseURL: environment.backendUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach token to all requests
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("token");
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
