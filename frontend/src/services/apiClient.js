import axios from "axios";

const API_BASE_URL = process.env.REACT_APP_API_URL || "/api";

const STORAGE_KEYS = {
  ACCESS: "estora_access_token",
  REFRESH: "estora_refresh_token",
};

export function getStoredTokens() {
  try {
    return {
      access: localStorage.getItem(STORAGE_KEYS.ACCESS),
      refresh: localStorage.getItem(STORAGE_KEYS.REFRESH),
    };
  } catch {
    return { access: null, refresh: null };
  }
}

export function setStoredTokens({ access, refresh }) {
  try {
    if (access) localStorage.setItem(STORAGE_KEYS.ACCESS, access);
    if (refresh) localStorage.setItem(STORAGE_KEYS.REFRESH, refresh);
  } catch {
    // Ignore storage quota errors
  }
}

export function clearStoredTokens() {
  try {
    localStorage.removeItem(STORAGE_KEYS.ACCESS);
    localStorage.removeItem(STORAGE_KEYS.REFRESH);
  } catch {
    // Ignore
  }
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

apiClient.interceptors.request.use((config) => {
  const { access } = getStoredTokens();
  if (access && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${access}`;
  }
  return config;
});

let refreshPromise = null;

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/auth/login/") &&
      !originalRequest.url?.includes("/auth/refresh/")
    ) {
      const { refresh } = getStoredTokens();
      if (!refresh) {
        clearStoredTokens();
        return Promise.reject(error);
      }

      originalRequest._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = axios
            .post(`${API_BASE_URL}/auth/refresh/`, { refresh })
            .then((res) => {
              const nextTokens = {
                access: res.data.access,
                refresh: res.data.refresh || refresh,
              };
              setStoredTokens(nextTokens);
              return nextTokens.access;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }
        const newAccess = await refreshPromise;
        originalRequest.headers.Authorization = `Bearer ${newAccess}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        clearStoredTokens();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export function extractApiError(err, fallback = "Unable to complete your request.") {
  const data = err?.response?.data;
  if (!data) return err?.message || fallback;
  if (typeof data.message === "string" && data.message.trim()) return data.message;
  if (typeof data.detail === "string" && data.detail.trim()) return data.detail;
  if (typeof data === "object") {
    const firstKey = Object.keys(data)[0];
    if (firstKey) {
      const val = data[firstKey];
      if (Array.isArray(val) && val.length) return `${firstKey}: ${val[0]}`;
      if (typeof val === "string") return `${firstKey}: ${val}`;
    }
  }
  return fallback;
}

export default apiClient;
