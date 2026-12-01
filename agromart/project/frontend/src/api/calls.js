import { callApi } from './client';

/**
 * @param {{sellerId: string, buyerPhone: string}} payload
 * @returns {Promise<{twilioNumber: string, expiresInSeconds: number}>}
 */
export function initiateCall(payload) {
  return callApi.post('/api/v1/calls/initiate', payload).then((r) => r.data);
}
