import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { MessageCircle, Send, User } from 'lucide-react';
import { listConversations, fetchMessages, sendMessage, markConversationRead } from '../api/chat';
import { fetchPublicProfile } from '../api/users';
import { getToken } from '../api/client';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import Banner from '../components/Banner';

const CHAT_WS_URL = (import.meta.env.VITE_CHAT_API_URL || 'http://localhost:8083') + '/ws';

export default function ChatPage() {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [conversations, setConversations] = useState([]);
  const [profiles, setProfiles] = useState({}); // userId -> PublicUserResponse
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [loadingList, setLoadingList] = useState(true);
  const [loadingThread, setLoadingThread] = useState(false);
  const [error, setError] = useState('');
  const stompRef = useRef(null);
  const bottomRef = useRef(null);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === conversationId),
    [conversations, conversationId]
  );

  // Load conversation list + participant profiles
  useEffect(() => {
    setLoadingList(true);
    listConversations()
      .then(async (list) => {
        setConversations(list);
        const missing = list.filter((c) => !profiles[c.otherUserId]);
        const fetched = await Promise.all(
          missing.map((c) => fetchPublicProfile(c.otherUserId).catch(() => null))
        );
        setProfiles((prev) => {
          const next = { ...prev };
          missing.forEach((c, i) => {
            if (fetched[i]) next[c.otherUserId] = fetched[i];
          });
          return next;
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoadingList(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load thread messages when conversation changes
  useEffect(() => {
    if (!conversationId) return;
    setLoadingThread(true);
    fetchMessages(conversationId)
      .then((page) => {
        setMessages([...page.content].reverse());
        return markConversationRead(conversationId);
      })
      .then(() =>
        setConversations((prev) => prev.map((c) => (c.id === conversationId ? { ...c, unreadCount: 0 } : c)))
      )
      .catch((err) => setError(err.message))
      .finally(() => setLoadingThread(false));
  }, [conversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Live updates over STOMP/SockJS
  useEffect(() => {
    const token = getToken();
    if (!token) return undefined;

    const client = new Client({
      webSocketFactory: () => new SockJS(CHAT_WS_URL),
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 4000,
      onConnect: () => {
        client.subscribe('/user/queue/messages', (frame) => {
          const incoming = JSON.parse(frame.body);
          setConversations((prev) => {
            const exists = prev.some((c) => c.id === incoming.conversationId);
            if (!exists) return prev; // a brand new conversation will show up on next list refresh
            return prev.map((c) =>
              c.id === incoming.conversationId
                ? {
                    ...c,
                    lastMessage: incoming.content,
                    lastMessageAt: incoming.createdAt,
                    unreadCount: incoming.conversationId === conversationId ? c.unreadCount : c.unreadCount + 1,
                  }
                : c
            );
          });
          if (incoming.conversationId === conversationId) {
            setMessages((prev) => [...prev, incoming]);
            markConversationRead(conversationId).catch(() => {});
          }
        });
      },
    });
    client.activate();
    stompRef.current = client;
    return () => client.deactivate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  async function handleSend(e) {
    e.preventDefault();
    const content = draft.trim();
    if (!content || !conversationId) return;
    setDraft('');
    try {
      const sent = await sendMessage(conversationId, content);
      setMessages((prev) => [...prev, sent]);
      setConversations((prev) =>
        prev.map((c) => (c.id === conversationId ? { ...c, lastMessage: sent.content, lastMessageAt: sent.createdAt } : c))
      );
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-3xl font-semibold text-ink">Messages</h1>
      {error && <div className="mt-4"><Banner tone="error">{error}</Banner></div>}

      <div className="mt-6 grid grid-cols-1 overflow-hidden rounded-xl border border-field-100 bg-white md:grid-cols-[280px_1fr]" style={{ minHeight: '65vh' }}>
        {/* Conversation list */}
        <div className={`border-field-100 md:border-r ${conversationId ? 'hidden md:block' : ''}`}>
          {loadingList ? (
            <LoadingSpinner label="Loading chats…" />
          ) : conversations.length === 0 ? (
            <div className="p-6 text-center text-sm text-ink/50">
              <MessageCircle className="mx-auto mb-2 text-field-200" size={32} />
              No conversations yet. Start one from a product page.
            </div>
          ) : (
            <ul className="divide-y divide-field-100">
              {conversations.map((c) => {
                const other = profiles[c.otherUserId];
                return (
                  <li key={c.id}>
                    <button
                      onClick={() => navigate(`/chat/${c.id}`)}
                      className={`flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-field-50 ${
                        c.id === conversationId ? 'bg-field-50' : ''
                      }`}
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-field-100 text-field-700">
                        <User size={16} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between">
                          <span className="truncate text-sm font-medium text-ink">{other?.name || 'AgroMart user'}</span>
                          {c.unreadCount > 0 && (
                            <span className="ml-2 rounded-full bg-field-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                              {c.unreadCount}
                            </span>
                          )}
                        </span>
                        <span className="block truncate text-xs text-ink/50">{c.lastMessage || 'No messages yet'}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Thread */}
        <div className="flex flex-col">
          {!conversationId ? (
            <div className="flex flex-1 items-center justify-center text-sm text-ink/40">
              Select a conversation to start chatting.
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 border-b border-field-100 px-4 py-3 md:hidden">
                <button onClick={() => navigate('/chat')} className="text-sm font-medium text-field-700">← Back</button>
              </div>
              <div className="flex items-center gap-2 border-b border-field-100 px-4 py-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-field-100 text-field-700">
                  <User size={15} />
                </span>
                <span className="text-sm font-medium text-ink">
                  {profiles[activeConversation?.otherUserId]?.name || 'AgroMart user'}
                </span>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
                {loadingThread ? (
                  <LoadingSpinner label="Loading messages…" />
                ) : (
                  messages.map((m) => {
                    const mine = m.senderId === user?.id;
                    return (
                      <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-sm ${
                            mine ? 'bg-field-700 text-white' : 'bg-field-50 text-ink'
                          }`}
                        >
                          {m.content}
                          <div className={`mt-1 text-[10px] ${mine ? 'text-field-100/70' : 'text-ink/40'}`}>
                            {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>

              <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-field-100 p-3">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Type a message…"
                  className="flex-1 rounded-full border border-field-200 px-4 py-2.5 text-sm outline-none focus:border-field-500 focus:ring-1 focus:ring-field-500"
                />
                <button
                  type="submit"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-field-700 text-white hover:bg-field-800"
                >
                  <Send size={16} />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
