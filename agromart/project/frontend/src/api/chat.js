import { chatApi } from './client';

export function createOrGetConversation(otherUserId) {
  return chatApi.post('/api/chat/conversations', { otherUserId }).then((r) => r.data);
}

export function listConversations() {
  return chatApi.get('/api/chat/conversations').then((r) => r.data);
}

export function fetchMessages(conversationId, page = 0, size = 50) {
  return chatApi
    .get(`/api/chat/conversations/${conversationId}/messages`, { params: { page, size } })
    .then((r) => r.data);
}

export function sendMessage(conversationId, content) {
  return chatApi
    .post(`/api/chat/conversations/${conversationId}/messages`, { content })
    .then((r) => r.data);
}

export function markConversationRead(conversationId) {
  return chatApi.patch(`/api/chat/conversations/${conversationId}/read`);
}

export function fetchUnreadCount() {
  return chatApi.get('/api/chat/unread-count').then((r) => r.data);
}
