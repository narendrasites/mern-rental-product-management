// src/lib/api/axiosInstance.ts
import axios, { InternalAxiosRequestConfig } from "axios";
import { getRole, getToken, clearAuth } from "@/lib/auth";

// Create axios instance with baseURL from .env
const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  maxContentLength: Infinity,
  maxBodyLength: Infinity,
});

//  Request interceptor
axiosInstance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  console.log(" Request Config:", {
    url: config.url,
    method: config.method,
    headers: config.headers,
    data: config.data instanceof FormData ? "[FormData]" : config.data,
  });

  // Add token automatically if available
  const token = getToken();
  if (token) {
    config.headers["Authorization"] = `Bearer ${token}`;
  }

  // Handle FormData uploads
  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
    delete (config.headers as Record<string, unknown>)["content-type"];
    config.headers["Accept"] = "application/json";
  } else if (!config.headers["Content-Type"]) {
    config.headers["Content-Type"] = "application/json";
  }

  return config;
});

// Response interceptor
axiosInstance.interceptors.response.use(
  (res) => res,
  (err) => {
    if (!err?.response) {
      console.warn("⚠ Network error or CORS issue:", err.message || err);
      return Promise.reject(err);
    }

    const { status, data } = err.response;
    const code = data?.code;
    const role = getRole();

    console.error("API Error:", {
      status,
      code,
      message: data?.message || err.message,
    });

    if (status === 503 || code === 503) {
      clearAuth();
      return Promise.reject(err);
    }

    if (status === 401 || code === 401) {
      console.log(" Logging out: expired/invalid token");
      clearAuth();
      window.location.href = `/${role || "admin"}/auth/login`;
      return Promise.reject(err);
    }

    return Promise.reject(err);
  }
);

export default axiosInstance;
