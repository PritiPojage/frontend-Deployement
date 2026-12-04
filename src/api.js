import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000/api",
});

api.interceptors.request.use((config) => {
  const method = config.method?.toLowerCase();
  const endpoint = config.url?.split("?")[0] || "";
  const isDestinationEndpoint = /^\/?destinations(?:\/|$)/.test(endpoint);

  if (
    isDestinationEndpoint &&
    (method === "put" || method === "delete") &&
    localStorage.getItem("userRole")?.toLowerCase() !== "admin"
  ) {
    return Promise.reject(
      new Error("Only admins can update or delete destinations.")
    );
  }

  const token = localStorage.getItem("jwtToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
