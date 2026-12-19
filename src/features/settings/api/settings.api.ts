import { API_ENDPOINTS } from "@/config/constants";
import { clinicClient } from "@/lib/http/clinicClient";
import type { ApiSuccess } from "@/types/api.types";
import type {
  ClinicSettings,
  UpdateClinicSettingsInput,
} from "../types/settings.types";

export const settingsApi = {
  async get(): Promise<ClinicSettings> {
    const response = await clinicClient.get<ApiSuccess<ClinicSettings>>(
      API_ENDPOINTS.CLINIC_SETTINGS
    );

    return response.data.data;
  },

  async update(payload: UpdateClinicSettingsInput): Promise<ClinicSettings> {
    const response = await clinicClient.patch<ApiSuccess<ClinicSettings>>(
      API_ENDPOINTS.CLINIC_SETTINGS,
      payload
    );

    return response.data.data;
  },
};
