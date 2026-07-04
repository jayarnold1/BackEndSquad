// src/Services/api.ts — Medicare Complete API Service
const API_BASE_URL = 'https://api.medicares.site/api';

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  token?: string;
  user?: any;
  error?: string;
}

// Helper: ambil token dari localStorage
const getAuthHeaders = (): HeadersInit => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const request = async <T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> => {
  const url = `${API_BASE_URL}${endpoint}`;
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...getAuthHeaders(),
        ...(options.headers || {}),
      },
    });
    const data = await response.json();
    return { success: response.ok, ...data };
  } catch (error) {
    console.error('API Error:', error);
    return { success: false, message: 'Network error. Please try again.' };
  }
};

// ==================== AUTH ====================
export const authApi = {
  login: (email: string, password: string) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (fullName: string, email: string, password: string, phone?: string, bloodType?: string) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify({ fullName, email, password, phone, bloodType }) }),
  verifyOtp: (email: string, otp: string, type: string = 'VERIFY') =>
    request('/auth/verify-otp', { method: 'POST', body: JSON.stringify({ email, otp, type }) }),
  resendOtp: (email: string, type: string = 'VERIFY') =>
    request('/auth/resend-otp', { method: 'POST', body: JSON.stringify({ email, type }) }),
  forgotPassword: (email: string) =>
    request('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (otp: string, newPassword: string) =>
    request('/auth/reset-password', { method: 'POST', body: JSON.stringify({ otp, newPassword }) }),
  loginWithGoogle: (idToken: string) =>
    request('/auth/google', { method: 'POST', body: JSON.stringify({ idToken }) }),
  getProfile: () => request('/auth/profile'),
  updateProfile: (data: any) =>
    request('/auth/profile', { method: 'PUT', body: JSON.stringify(data) }),
};

// ==================== APPOINTMENTS ====================
export const appointmentApi = {
  getAll: () => request('/appointments'),
  getById: (id: string) => request(`/appointments/${id}`),
  create: (data: any) =>
    request('/appointments', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) =>
    request(`/appointments/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  cancel: (id: string) =>
    request(`/appointments/${id}/cancel`, { method: 'PATCH' }),
  delete: (id: string) =>
    request(`/appointments/${id}`, { method: 'DELETE' }),
};

// ==================== DOCTORS / PUBLIC ====================
export const publicApi = {
  getDoctors: (params?: { specialty?: string; search?: string }) => {
    const qs = params ? '?' + new URLSearchParams(params as any).toString() : '';
    return request(`/public/doctors${qs}`);
  },
  getDoctorById: (id: string) => request(`/public/doctors/${id}`),
  getHospitals: () => request('/public/hospitals'),
  getHospitalById: (id: string) => request(`/public/hospitals/${id}`),
  getProducts: (params?: { category?: string; search?: string }) => {
    const qs = params ? '?' + new URLSearchParams(params as any).toString() : '';
    return request(`/public/products${qs}`);
  },
  getHealthTips: () => request('/public/health-tips'),
  getServices: () => request('/public/services'),
};

// ==================== HEALTH RECORDS ====================
export const healthRecordApi = {
  getAll: () => request('/health-records'),
  getById: (id: string) => request(`/health-records/${id}`),
  create: (data: any) =>
    request('/health-records', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) =>
    request(`/health-records/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) =>
    request(`/health-records/${id}`, { method: 'DELETE' }),
};

// ==================== LAB RESULTS ====================
export const labResultApi = {
  getAll: () => request('/lab-results'),
  getById: (id: string) => request(`/lab-results/${id}`),
  create: (data: any) =>
    request('/lab-results', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) =>
    request(`/lab-results/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) =>
    request(`/lab-results/${id}`, { method: 'DELETE' }),
};

// ==================== PRESCRIPTIONS ====================
export const prescriptionApi = {
  getAll: () => request('/prescriptions'),
  getById: (id: string) => request(`/prescriptions/${id}`),
  create: (data: any) =>
    request('/prescriptions', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) =>
    request(`/prescriptions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
};

// ==================== CHAT ====================
export const chatApi = {
  getConversations: () => request('/chats'),
  getMessages: (doctorId: string) => request(`/chats/${doctorId}`),
  sendMessage: (doctorId: string, message: string) =>
    request(`/chats/${doctorId}`, { method: 'POST', body: JSON.stringify({ message }) }),
  deleteMessage: (messageId: string) =>
    request(`/chats/messages/${messageId}`, { method: 'DELETE' }),
};

// ==================== CART ====================
export const cartApi = {
  get: () => request('/cart'),
  addItem: (productId: string, quantity: number) =>
    request('/cart/add', { method: 'POST', body: JSON.stringify({ productId, quantity }) }),
  updateItem: (itemId: string, quantity: number) =>
    request(`/cart/${itemId}`, { method: 'PUT', body: JSON.stringify({ quantity }) }),
  removeItem: (itemId: string) =>
    request(`/cart/${itemId}`, { method: 'DELETE' }),
  clear: () =>
    request('/cart/clear', { method: 'DELETE' }),
};

// ==================== ORDERS ====================
export const orderApi = {
  getAll: () => request('/orders'),
  getById: (id: string) => request(`/orders/${id}`),
  create: (data: any) =>
    request('/orders', { method: 'POST', body: JSON.stringify(data) }),
  updateStatus: (id: string, status: string) =>
    request(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  cancel: (id: string) =>
    request(`/orders/${id}/cancel`, { method: 'PATCH' }),
};

// ==================== PAYMENTS ====================
export const paymentApi = {
  initiate: (data: { orderId?: string; appointmentId?: string; amount: number; method: string }) =>
    request('/payments/initiate', { method: 'POST', body: JSON.stringify(data) }),
  verify: (paymentId: string, token: string) =>
    request('/payments/verify', { method: 'POST', body: JSON.stringify({ paymentId, token }) }),
  getHistory: () => request('/payments/history'),
  getById: (id: string) => request(`/payments/${id}`),
};

// ==================== DONATIONS ====================
export const donationApi = {
  getAll: () => request('/donations'),
  create: (data: any) =>
    request('/donations', { method: 'POST', body: JSON.stringify(data) }),
  getStats: () => request('/donations/stats'),
  getMyDonations: () => request('/donations/mine'),
};

// ==================== FORUM (COMMUNITY) ====================
export const forumApi = {
  getAll: (params?: { search?: string; category?: string }) => {
    const qs = params ? '?' + new URLSearchParams(params as any).toString() : '';
    return request(`/forums${qs}`);
  },
  getById: (id: string) => request(`/forums/${id}`),
  create: (data: any) =>
    request('/forums', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) =>
    request(`/forums/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) =>
    request(`/forums/${id}`, { method: 'DELETE' }),
  addReply: (forumId: string, content: string) =>
    request(`/forums/${forumId}/replies`, { method: 'POST', body: JSON.stringify({ content }) }),
  likePost: (forumId: string) =>
    request(`/forums/${forumId}/like`, { method: 'POST' }),
};

// ==================== EMERGENCY ====================
export const emergencyApi = {
  trigger: (data: { location?: string; type?: string; notes?: string }) =>
    request('/emergency/trigger', { method: 'POST', body: JSON.stringify(data) }),
  getNearby: (lat: number, lng: number) =>
    request(`/emergency/nearby?lat=${lat}&lng=${lng}`),
};

// ==================== REFERRALS ====================
export const referralApi = {
  getAll: () => request('/referrals'),
  create: (data: any) =>
    request('/referrals', { method: 'POST', body: JSON.stringify(data) }),
  getMyCode: () => request('/referrals/my-code'),
  applyCode: (code: string) =>
    request('/referrals/apply', { method: 'POST', body: JSON.stringify({ code }) }),
};

// ==================== REVIEWS ====================
export const reviewApi = {
  getByDoctor: (doctorId: string) => request(`/reviews/doctor/${doctorId}`),
  create: (data: any) =>
    request('/reviews', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) =>
    request(`/reviews/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) =>
    request(`/reviews/${id}`, { method: 'DELETE' }),
};

// ==================== SCHEDULES ====================
export const scheduleApi = {
  getByDoctor: (doctorId: string) => request(`/schedules/doctor/${doctorId}`),
  getAvailableSlots: (doctorId: string, date: string) =>
    request(`/schedules/available?doctorId=${doctorId}&date=${date}`),
  create: (data: any) =>
    request('/schedules', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) =>
    request(`/schedules/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) =>
    request(`/schedules/${id}`, { method: 'DELETE' }),
};

// ==================== HOSPITALS ====================
export const hospitalApi = {
  getAll: () => request('/hospitals'),
  getById: (id: string) => request(`/hospitals/${id}`),
  getOutlet: (hospitalId: string) => request(`/hospitals/${hospitalId}/outlet`),
  getProducts: (hospitalId: string) => request(`/hospitals/${hospitalId}/products`),
};

// ==================== HEALTH CHECK ====================
export const healthCheckApi = {
  submit: (data: any) =>
    request('/health-check', { method: 'POST', body: JSON.stringify(data) }),
  getHistory: () => request('/health-check/history'),
  getById: (id: string) => request(`/health-check/${id}`),
};

// ==================== LOGS ====================
export const logApi = {
  getAll: () => request('/logs'),
  getByUser: () => request('/logs/mine'),
};

// ==================== ADMIN ====================
export const adminApi = {
  getStats: () => request('/admin/stats'),
  getUsers: () => request('/admin/users'),
  updateUserRole: (userId: string, role: string) =>
    request(`/admin/users/${userId}/role`, { method: 'PATCH', body: JSON.stringify({ role }) }),
  getInventory: () => request('/admin/inventory'),
  updateInventory: (id: string, data: any) =>
    request(`/admin/inventory/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  sendNotification: (data: { userId: string; title: string; message: string; link?: string }) =>
    request('/admin/notifications', { method: 'POST', body: JSON.stringify(data) }),
  getHealthTips: () => request('/admin/health-tips'),
  createHealthTip: (data: any) =>
    request('/admin/health-tips', { method: 'POST', body: JSON.stringify(data) }),
  updateHealthTip: (id: string, data: any) =>
    request(`/admin/health-tips/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteHealthTip: (id: string) =>
    request(`/admin/health-tips/${id}`, { method: 'DELETE' }),
  getDoctorSchedules: () => request('/admin/schedules'),
};

// Backward-compat default export (hanya auth, seperti sebelumnya)
export const api = {
  request: (endpoint: string, options: RequestInit = {}) => request(endpoint, options),
  login: authApi.login,
  verifyOtp: authApi.verifyOtp,
  forgotPassword: authApi.forgotPassword,
  resetPassword: (email: string, newPassword: string) =>
    request('/auth/reset-password', { method: 'POST', body: JSON.stringify({ email, newPassword }) }),
  register: (fullName: string, email: string, password: string, phone?: string, bloodType?: string) =>
    authApi.register(fullName, email, password, phone, bloodType),
};

export default api;
