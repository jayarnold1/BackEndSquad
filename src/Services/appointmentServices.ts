// src/Services/appointmentServices.ts
import { appointmentApi } from './api';

export interface AppointmentPayload {
  doctorId: string;
  doctorName: string;
  doctorSpecialty: string;
  date: string; // ISO string
  time: string;
  department: string;
  reason: string;
  location: string;
  notes?: string;
}

export const AppointmentService = {
  getAll: () => appointmentApi.getAll(),
  getById: (id: string) => appointmentApi.getById(id),
  create: (data: AppointmentPayload) => appointmentApi.create(data),
  cancel: (id: string) => appointmentApi.cancel(id),
  delete: (id: string) => appointmentApi.delete(id),
  update: (id: string, data: Partial<AppointmentPayload>) => appointmentApi.update(id, data),
};

export default AppointmentService;
