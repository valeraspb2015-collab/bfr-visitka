import axios from "axios";

export const BACKEND_URL = process.env.REACT_APP_BACKEND_URL ?? "";

export const http = axios.create({ baseURL: `${BACKEND_URL}/api`, withCredentials: true });

export const apiError = (e: unknown, fallback = "Что-то пошло не так") => {
  const detail = axios.isAxiosError(e) ? e.response?.data?.detail : null;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail[0]?.msg) return String(detail[0].msg).replace(/^Value error, /, "");
  return fallback;
};

export const isNotFound = (e: unknown) => axios.isAxiosError(e) && e.response?.status === 404;

// Uploaded photos are stored as "/api/files/..." and served by the backend.
export const assetUrl = (url: string) => (url.startsWith("/api/") ? `${BACKEND_URL}${url}` : url);

export const uploadPhoto = async (file: File) => {
  const form = new FormData();
  form.append("file", file);
  const { data } = await http.post<{ url: string }>("/uploads", form);
  return data.url;
};
