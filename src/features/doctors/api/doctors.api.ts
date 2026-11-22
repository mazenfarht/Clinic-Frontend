import { API_ENDPOINTS } from "@/config/constants";
import { clinicClient } from "@/lib/http/clinicClient";
import type { ApiSuccess } from "@/types/api.types";
import type { Doctor, UpdateDoctorInput } from "../types/doctors.types";

export const doctorsApi = {
  async getAll(): Promise<Doctor[]> {
    const response = await clinicClient.get<ApiSuccess<Doctor[]>>(
      API_ENDPOINTS.DOCTORS.LIST
    );

    return response.data.data;
  },

  async update(id: string, payload: UpdateDoctorInput): Promise<Doctor> {
    const response = await clinicClient.patch<ApiSuccess<Doctor>>(
      API_ENDPOINTS.DOCTORS.DETAIL(id),
      payload
    );

    return response.data.data;
  },
};
