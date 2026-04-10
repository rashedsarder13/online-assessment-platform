import axios from "axios";
import type { ApiResponse } from "@/lib/types";

export const apiClient = axios.create({
  headers: {
    "Content-Type": "application/json",
  },
});

export async function apiGet<T>(url: string) {
  const response = await apiClient.get<ApiResponse<T>>(url);

  if (!response.data.success || response.data.data === undefined) {
    throw new Error(response.data.error || "Request failed");
  }

  return response.data.data;
}

export async function apiPost<T, TBody = unknown>(url: string, body?: TBody) {
  const response = await apiClient.post<ApiResponse<T>>(url, body);

  if (!response.data.success || response.data.data === undefined) {
    throw new Error(response.data.error || "Request failed");
  }

  return response.data.data;
}

export function getApiErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError<ApiResponse<unknown>>(error)) {
    return error.response?.data?.error || error.message || fallback;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}