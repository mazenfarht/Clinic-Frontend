import { API_ENDPOINTS } from "@/config/constants";
import { clinicClient } from "@/lib/http/clinicClient";

import type { ApiSuccess, PaginatedApiSuccess } from "@/types/api.types";

import type {
  CreatePatientInput,
  Patient,
  PatientDetails,
  PatientsQueryParams,
  UpdatePatientInput,
} from "../types/patients.types";

export const patientsApi = {
  async getAll(
    params: PatientsQueryParams = {}
  ): Promise<PaginatedApiSuccess<Patient>> {
    const response = await clinicClient.get<PaginatedApiSuccess<Patient>>(
      API_ENDPOINTS.PATIENTS.LIST,
      { params }
    );

    return response.data;
  },

  async getById(id: string): Promise<PatientDetails> {
    const response = await clinicClient.get<ApiSuccess<PatientDetails>>(
      API_ENDPOINTS.PATIENTS.DETAIL(id)
    );

    return response.data.data;
  },

  async create(payload: CreatePatientInput): Promise<Patient> {
    const response = await clinicClient.post<ApiSuccess<Patient>>(
      API_ENDPOINTS.PATIENTS.LIST,
      payload
    );

    return response.data.data;
  },

  async update(id: string, payload: UpdatePatientInput): Promise<Patient> {
    const response = await clinicClient.patch<ApiSuccess<Patient>>(
      API_ENDPOINTS.PATIENTS.DETAIL(id),
      payload
    );

    return response.data.data;
  },

  async remove(id: string): Promise<void> {
    await clinicClient.delete(API_ENDPOINTS.PATIENTS.DETAIL(id));
  },

  async restore(id: string): Promise<void> {
    await clinicClient.patch(API_ENDPOINTS.PATIENTS.RESTORE(id));
  },
};
