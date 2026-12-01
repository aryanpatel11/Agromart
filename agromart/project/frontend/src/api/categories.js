import { productApi } from './client';

export function fetchActiveCategories() {
  return productApi.get('/api/categories/active').then((r) => r.data);
}

export function adminFetchAllCategories() {
  return productApi.get('/api/categories').then((r) => r.data);
}

export function adminCreateCategory(payload) {
  return productApi.post('/api/categories', payload).then((r) => r.data);
}

export function adminUpdateCategory(id, payload) {
  return productApi.put(`/api/categories/${id}`, payload).then((r) => r.data);
}

export function adminSetCategoryActive(id, active) {
  return productApi.patch(`/api/categories/${id}/active`, null, { params: { active } }).then((r) => r.data);
}

export function adminDeleteCategory(id) {
  return productApi.delete(`/api/categories/${id}`).then((r) => r.data);
}
