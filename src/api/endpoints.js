import apiClient from './client';

export const authApi = {
  register: (payload) => apiClient.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => apiClient.post('/auth/login', payload).then((r) => r.data),
  me: () => apiClient.get('/auth/me').then((r) => r.data),
};

export const centreApi = {
  getAll: (params = {}) => apiClient.get('/centres', { params }).then((r) => r.data),
  getById: (id) => apiClient.get(`/centres/${id}`).then((r) => r.data),
  getServices: (id) => apiClient.get(`/centres/${id}/services`).then((r) => r.data),
};

export const queueApi = {
  getPublicStatus: (serviceId, date) =>
    apiClient.get('/queues/status', { params: { serviceId, date } }).then((r) => r.data),
};

export const appointmentApi = {
  book: (payload) => apiClient.post('/appointments', payload).then((r) => r.data),
  getMy: () => apiClient.get('/appointments/my').then((r) => r.data),
  getById: (id) => apiClient.get(`/appointments/${id}`).then((r) => r.data),
  cancel: (id) => apiClient.put(`/appointments/${id}/cancel`).then((r) => r.data),
};

export const staffApi = {
  getQueues: (date) => apiClient.get('/staff/queues', { params: { date } }).then((r) => r.data),
  getQueueDetails: (queueId) => apiClient.get(`/staff/queues/${queueId}/details`).then((r) => r.data),
  callNext: (queueId) => apiClient.post(`/staff/queues/${queueId}/call-next`).then((r) => r.data),
  completeAppointment: (appointmentId) =>
    apiClient.post(`/staff/appointments/${appointmentId}/complete`).then((r) => r.data),
  skipAppointment: (appointmentId) =>
    apiClient.post(`/staff/appointments/${appointmentId}/skip`).then((r) => r.data),
};

export const adminApi = {
  getStats: () => apiClient.get('/admin/stats').then((r) => r.data),
  getCentres: () => apiClient.get('/admin/centres').then((r) => r.data),
  createCentre: (payload) => apiClient.post('/admin/centres', payload).then((r) => r.data),
  updateCentre: (id, payload) => apiClient.put(`/admin/centres/${id}`, payload).then((r) => r.data),
  toggleCentreStatus: (id, active) =>
    apiClient.patch(`/admin/centres/${id}/status`, { active }).then((r) => r.data),

  getServices: (centreId) =>
    apiClient.get('/admin/services', { params: centreId ? { centreId } : {} }).then((r) => r.data),
  createService: (payload) => apiClient.post('/admin/services', payload).then((r) => r.data),
  updateService: (id, payload) => apiClient.put(`/admin/services/${id}`, payload).then((r) => r.data),
  toggleServiceStatus: (id, active) =>
    apiClient.patch(`/admin/services/${id}/status`, { active }).then((r) => r.data),

  getStaff: () => apiClient.get('/admin/staff').then((r) => r.data),
  createStaff: (payload) => apiClient.post('/admin/staff', payload).then((r) => r.data),
  updateStaff: (id, payload) => apiClient.put(`/admin/staff/${id}`, payload).then((r) => r.data),

  getAppointments: (params = {}) => apiClient.get('/admin/appointments', { params }).then((r) => r.data),
  getQueues: (params = {}) => apiClient.get('/admin/queues', { params }).then((r) => r.data),
  openOrCreateQueue: (payload) => apiClient.post('/admin/queues/open', payload).then((r) => r.data),
  openQueue: (id) => apiClient.patch(`/admin/queues/${id}/open`).then((r) => r.data),
  closeQueue: (id) => apiClient.patch(`/admin/queues/${id}/close`).then((r) => r.data),
  assignStaff: (id, staffId) =>
    apiClient.patch(`/admin/queues/${id}/assign-staff`, { staffId }).then((r) => r.data),
};
