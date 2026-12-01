import { userApi } from './client';

export function fetchMe() {
  return userApi.get('/api/users/me').then((r) => r.data);
}

export function updateMe(payload) {
  return userApi.put('/api/users/me', payload).then((r) => r.data);
}

export function fetchPublicProfile(userId) {
  return userApi.get(`/api/users/${userId}`).then((r) => r.data);
}

export function verifyGst(gstNumber) {
  return userApi.post('/api/users/me/verify-gst', { gstNumber }).then((r) => r.data);
}

// ----- Admin -----
export function adminListUsers(role) {
  return userApi.get('/api/admin/users', { params: role ? { role } : {} }).then((r) => r.data);
}

export function adminSetUserEnabled(userId, enabled) {
  return userApi
    .patch(`/api/admin/users/${userId}/enabled`, null, { params: { enabled } })
    .then((r) => r.data);
}
