/** Every backend endpoint, grouped by feature. Add yours here. */
import { api } from './client';

const query = (params) => {
  const used = Object.entries(params).filter(([, value]) => value);
  return used.length ? `?${new URLSearchParams(used)}` : '';
};

export const authApi = {
  me: () => api.get('/auth/me'),
  providers: () => api.get('/auth/providers'),
  login: (form) => api.post('/auth/login', form),
  register: (form) => api.post('/auth/register', form),
  logout: () => api.post('/auth/logout'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (form) => api.post('/auth/reset-password', form),
};

export const patientsApi = {
  list: (filters = {}) => api.get(`/patients${query(filters)}`),
  get: (id) => api.get(`/patients/${encodeURIComponent(id)}`),
  history: (id) => api.get(`/patients/${encodeURIComponent(id)}/history`),
  screenings: (id) => api.get(`/patients/${encodeURIComponent(id)}/screenings`),
  create: (form) => api.post('/patients', form),
  uploadPhoto: (id, file) => {
    const body = new FormData();
    body.append('photo', file);
    return api.post(`/patients/${id}/photo`, body);
  },
};

export const appointmentsApi = {
  list: (filters = {}) => api.get(`/appointments${query(filters)}`),
  create: (form) => api.post('/appointments', form),
  update: (id, changes) => api.patch(`/appointments/${id}`, changes),
};

export const dashboardApi = {
  get: () => api.get('/dashboard'),
};

/** Patient portal: everything is about the logged-in patient (/api/me/...). */
export const patientApi = {
  dashboard: () => api.get('/me/dashboard'),
  profile: () => api.get('/me/profile'),
  saveProfile: (form) => api.put('/me/profile', form),
  medicalSchema: () => api.get('/me/medical-schema'),
  doctors: () => api.get('/doctors'),
  screenings: () => api.get('/me/screenings'),
  /** Uploads the photo; the server runs the trained AI model and saves the real result. */
  analyze: (file, clinical) => {
    const body = new FormData();
    body.append('image', file);
    body.append('clinical', JSON.stringify(clinical));
    return api.post('/me/screenings', body);
  },
  appointments: (filters = {}) => api.get(`/me/appointments${query(filters)}`),
  book: (form) => api.post('/me/appointments', form),
  changeAppointment: (id, changes) => api.patch(`/me/appointments/${id}`, changes),
};

export const aiApi = {
  status: () => api.get('/ai/status'),
};
