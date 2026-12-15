import axios from "axios";

import { env } from "@/config/env";
import { ApiError, toApiError } from "@/lib/http/apiError";

export const publicClient = axios.create({
  baseURL: env.API_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

publicClient.interceptors.response.use(
  (response) => {
    if (
      response.data &&
      typeof response.data === "object" &&
      response.data.success === false
    ) {
      throw new ApiError({
        message: response.data.message || "Request failed.",
        status: response.status,
        errors: response.data.errors ?? [],
      });
    }

    return response;
  },

  (error) => Promise.reject(toApiError(error))
);
