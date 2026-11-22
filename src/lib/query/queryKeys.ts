export const queryKeys = {
  auth: {
    all: ["auth"] as const,
    me: () => [...queryKeys.auth.all, "me"] as const,
  },

  dashboard: {
    all: ["dashboard"] as const,
    overview: (params?: object) =>
      [...queryKeys.dashboard.all, "overview", params] as const,
    today: (params?: object) =>
      [...queryKeys.dashboard.all, "today", params] as const,
    queue: (params?: object) =>
      [...queryKeys.dashboard.all, "queue", params] as const,
    analytics: (params?: object) =>
      [...queryKeys.dashboard.all, "analytics", params] as const,
  },

  doctors: {
    all: ["doctors"] as const,
    lists: () => [...queryKeys.doctors.all, "list"] as const,
    list: (params?: object) => [...queryKeys.doctors.lists(), params] as const,
    detail: (id: string) => [...queryKeys.doctors.all, "detail", id] as const,
  },

  patients: {
    all: ["patients"] as const,
    lists: () => [...queryKeys.patients.all, "list"] as const,
    list: (params?: object) => [...queryKeys.patients.lists(), params] as const,
    detail: (id: string) => [...queryKeys.patients.all, "detail", id] as const,
    visits: (patientId: string, params?: object) =>
      [...queryKeys.patients.all, patientId, "visits", params] as const,
  },

  appointments: {
    all: ["appointments"] as const,
    lists: () => [...queryKeys.appointments.all, "list"] as const,
    list: (params?: object) =>
      [...queryKeys.appointments.lists(), params] as const,
    detail: (id: string) =>
      [...queryKeys.appointments.all, "detail", id] as const,
  },

  queue: {
    all: ["queue"] as const,
    lists: () => [...queryKeys.queue.all, "list"] as const,
    list: (params?: object) => [...queryKeys.queue.lists(), params] as const,
    status: (params?: object) =>
      [...queryKeys.queue.all, "status", params] as const,
    statistics: (params?: object) =>
      [...queryKeys.queue.all, "statistics", params] as const,
    detail: (id: string) => [...queryKeys.queue.all, "detail", id] as const,
  },

  visits: {
    all: ["visits"] as const,
    lists: () => [...queryKeys.visits.all, "list"] as const,
    list: (params?: object) => [...queryKeys.visits.lists(), params] as const,
    detail: (id: string) => [...queryKeys.visits.all, "detail", id] as const,
  },

  settings: {
    all: ["settings"] as const,
    clinic: () => [...queryKeys.settings.all, "clinic"] as const,
  },

  users: {
    all: ["users"] as const,
    lists: () => [...queryKeys.users.all, "list"] as const,
    list: (params?: object) => [...queryKeys.users.lists(), params] as const,
  },

  public: {
    all: ["public"] as const,
    doctors: (clinicId: string) =>
      [...queryKeys.public.all, "doctors", clinicId] as const,
    availability: (clinicId: string, doctorId: string, date: string) =>
      [
        ...queryKeys.public.all,
        "availability",
        clinicId,
        doctorId,
        date,
      ] as const,
    waitingScreen: (clinicId: string, doctorId?: string) =>
      [...queryKeys.public.all, "waiting-screen", clinicId, doctorId] as const,
  },

  admin: {
    all: ["admin"] as const,
    me: () => [...queryKeys.admin.all, "me"] as const,
    stats: () => [...queryKeys.admin.all, "stats"] as const,
    clinics: (params?: object) =>
      [...queryKeys.admin.all, "clinics", params] as const,
    clinic: (id: string) => [...queryKeys.admin.all, "clinic", id] as const,
  },
  health: ["health"] as const,
} as const;
