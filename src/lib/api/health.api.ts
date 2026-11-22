import { API_ENDPOINTS } from "@/config/constants";
import { publicClient } from "@/lib/http/publicClient";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface HealthData {
  status: string;
  timestamp: string;
  uptime: number;
  environment: string;
}

export async function getHealth(): Promise<HealthData> {
  const response = await publicClient.get<ApiResponse<HealthData>>(
    API_ENDPOINTS.HEALTH
  );

  return response.data.data;
}
