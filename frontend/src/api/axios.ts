import axios from "axios";
import { store } from "../store/store";

const raw = import.meta.env.VITE_API_URL;
const baseURL =
  typeof raw === "string" && raw.trim() !== "" ? raw.trim().replace(/\/+$/, "") : undefined;

export const api = axios.create({
  baseURL,
});

api.interceptors.request.use((config) => {
  const token = store.getState().auth.token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
