import axios from "axios";
import { baseURL } from "../config/config";
import { store } from "../redux/store"; 

const api = axios.create({
  baseURL,
  timeout: 5000,
});

// Dev-only request/response logging. Every slice and screen goes through this
// instance, so one pair of interceptors covers the whole app's API traffic.
// Payloads are truncated: some responses (pre-booking items) are ~270KB and
// dumping those whole stalls the Metro console.
const MAX_LOG_CHARS = 2000;

const preview = (data) => {
  if (data === undefined || data === null) {
    return data;
  }
  try {
    const text = JSON.stringify(data);
    if (text.length <= MAX_LOG_CHARS) {
      return data;
    }
    const size = Array.isArray(data) ? ` ${data.length} items,` : "";
    return `${text.slice(0, MAX_LOG_CHARS)}… (truncated —${size} ${text.length} chars)`;
  } catch (error) {
    // Circular or non-serialisable body: log it as-is.
    return data;
  }
};

const label = (config) =>
  `${config?.method?.toUpperCase() || "GET"} ${config?.baseURL || ""}${
    config?.url || ""
  }`;

api.interceptors.request.use(
  (config) => {
    try {
      const state = store.getState(); 
      const token = state.Auth?.token; 

      if (token) {
        config.headers["Authorization"] = `Bearer ${token}`;
      }
    } catch (error) {
      console.error("Error retrieving auth token from Redux:", error);
    }

    if (__DEV__) {
      config.metadata = { startedAt: Date.now() };
      console.log(`→ API ${label(config)}`, {
        params: config.params,
        body: preview(config.data),
      });
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => {
    if (__DEV__) {
      const ms = Date.now() - (response.config?.metadata?.startedAt || Date.now());
      console.log(
        `← API ${response.status} ${label(response.config)} (${ms}ms)`,
        preview(response.data)
      );
    }
    return response;
  },
  (error) => {
    if (__DEV__) {
      const config = error.config || {};
      const ms = Date.now() - (config.metadata?.startedAt || Date.now());
      if (error.response) {
        console.log(
          `✖ API ${error.response.status} ${label(config)} (${ms}ms)`,
          preview(error.response.data)
        );
      } else {
        // No response at all: timeout (the instance allows 5s) or no network.
        console.log(`✖ API ${label(config)} (${ms}ms)`, error.message);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
