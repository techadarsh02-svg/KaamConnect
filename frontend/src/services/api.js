import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

API.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

API.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) { localStorage.clear(); window.location.href = '/login'; }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: d  => API.post('/auth/register', d),
  login:    d  => API.post('/auth/login', d),
  getMe:    () => API.get('/auth/me'),
};

export const laborAPI = {
  search:       params => API.get('/labor/search', { params }),
  getById:      id     => API.get(`/labor/${id}`),
  getByUserId:  userId => API.get(`/labor/user/${userId}`),
  saveProfile:  fd     => API.post('/labor/profile', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getMyProfile: ()     => API.get('/labor/profile/me'),
  toggleAvail:  ()     => API.patch('/labor/availability'),
};

export const bookingAPI = {
  create:           d            => API.post('/bookings', d),
  myBookings:       ()           => API.get('/bookings/my'),
  assignedBookings: ()           => API.get('/bookings/assigned'),
  updateStatus:     (id, status) => API.patch(`/bookings/${id}/status`, { status }),
};

export const reviewAPI = {
  add:         d  => API.post('/reviews', d),
  getForLabor: id => API.get(`/reviews/labor/${id}`),
};

export const adminAPI = {
  dashboard:   ()        => API.get('/admin/dashboard'),
  pending:     ()        => API.get('/admin/labors/pending'),
  allLabors:   ()        => API.get('/admin/labors'),
  approve:     (id, d)   => API.patch(`/admin/labors/${id}/approval`, d),
  remove:      (id)      => API.delete(`/admin/labors/${id}`),
  allBookings: ()        => API.get('/admin/bookings'),
};

export default API;
