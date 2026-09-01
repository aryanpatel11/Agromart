import { userApi } from './client';

/**
 * @param {{token:string, requestedRole:'BUYER'|'SELLER', name?, phone?, secondPhone?, address?, villageCity?, taluka?, district?, state?}} payload
 */
export function loginWithGoogle(payload) {
  return userApi.post('/api/auth/google', payload).then((r) => r.data);
}

export function loginWithPhone(payload) {
  return userApi.post('/api/auth/phone', payload).then((r) => r.data);
}
