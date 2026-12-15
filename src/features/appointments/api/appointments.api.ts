import { API_ENDPOINTS } from "@/config/constants";
import { clinicClient } from "@/lib/http/clinicClient";

import type { ApiSuccess, PaginatedApiSuccess } from "@/types/api.types";

import type {
  Appointment,
  AppointmentDetails,
  AppointmentAction,
  AppointmentsQueryParams,
  CreateAppointmentInput,
  UpdateAppointmentInput,
} from "../types/appointments.types";

const ACTION_ENDPOINTS = {
  confirm: API_ENDPOINTS.APPOINTMENTS.CONFIRM,
  cancel: API_ENDPOINTS.APPOINTMENTS.CANCEL,
  complete: API_ENDPOINTS.APPOINTMENTS.COMPLETE,
  "no-show": API_ENDPOINTS.APPOINTMENTS.NO_SHOW,
} as const;

export const appointmentsApi = {
  async getAll(
    params: AppointmentsQueryParams = {}
  ): Promise<PaginatedApiSuccess<Appointment>> {
    const response = await clinicClient.get<PaginatedApiSuccess<Appointment>>(
      API_ENDPOINTS.APPOINTMENTS.LIST,
      { params }
    );

    return response.data;
  },

  async getById(id: string): Promise<AppointmentDetails> {
    const response = await clinicClient.get<ApiSuccess<AppointmentDetails>>(
      API_ENDPOINTS.APPOINTMENTS.DETAIL(id)
    );

    return response.data.data;
  },

  async create(payload: CreateAppointmentInput): Promise<Appointment> {
    const response = await clinicClient.post<ApiSuccess<Appointment>>(
      API_ENDPOINTS.APPOINTMENTS.LIST,
      payload
    );

    return response.data.data;
  },

  async update(
    id: string,
    payload: UpdateAppointmentInput
  ): Promise<Appointment> {
    const response = await clinicClient.patch<ApiSuccess<Appointment>>(
      API_ENDPOINTS.APPOINTMENTS.DETAIL(id),
      payload
    );

    return response.data.data;
  },

  async performAction(
    id: string,
    action: AppointmentAction
  ): Promise<Appointment> {
    const endpoint = ACTION_ENDPOINTS[action];

    const response = await clinicClient.patch<ApiSuccess<Appointment>>(
      endpoint(id)
    );

    return response.data.data;
  },
};
