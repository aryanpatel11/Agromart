import { productApi } from './client';

export function searchProducts(filters = {}) {
  const params = {};
  Object.entries(filters).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') params[k] = v;
  });
  return productApi.get('/api/products', { params }).then((r) => r.data);
}

export function getProduct(id) {
  return productApi.get(`/api/products/${id}`).then((r) => r.data);
}

export function fetchMyProducts() {
  return productApi.get('/api/products/seller/me').then((r) => r.data);
}

export function createProduct(payload) {
  return productApi.post('/api/products', payload).then((r) => r.data);
}

export function updateProduct(id, payload) {
  return productApi.put(`/api/products/${id}`, payload).then((r) => r.data);
}

export function deleteProduct(id) {
  return productApi.delete(`/api/products/${id}`).then((r) => r.data);
}

export function updateQuantity(id, quantity) {
  return productApi.patch(`/api/products/${id}/quantity`, { quantity }).then((r) => r.data);
}

export function uploadProductPhotos(id, files) {
  const form = new FormData();
  Array.from(files).forEach((f) => form.append('files', f));
  // IMPORTANT: do NOT set a Content-Type header here. A browser's FormData
  // needs a multipart boundary value that only the browser itself can
  // generate when it serializes the request body. Setting
  // 'Content-Type: multipart/form-data' manually (without that boundary)
  // overrides axios's automatic detection and sends a header that lies
  // about the body's real format, so the server can't parse the parts —
  // the request goes out, gets silently rejected or empty-parsed, and
  // nothing visibly happens in the UI. Leaving headers unset lets
  // axios/the browser add the correct 'multipart/form-data; boundary=...'
  // header on its own.
  return productApi.post(`/api/products/${id}/photos`, form).then((r) => r.data);
}

export function deleteProductPhoto(id, photoId) {
  return productApi.delete(`/api/products/${id}/photos/${photoId}`).then((r) => r.data);
}

// ----- Admin -----
export function adminAllProducts() {
  return productApi.get('/api/products/admin/all').then((r) => r.data);
}

export function adminSetProductActive(id, active) {
  return productApi.patch(`/api/products/${id}/active`, null, { params: { active } }).then((r) => r.data);
}
