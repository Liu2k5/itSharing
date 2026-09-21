'use client';

import React, { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import AppShell, { useAppShell } from '../AppShell';
import UserSearchInput from '../UserSearchInput';
import { conversationsApi } from '../../src/api';
import ReportButton from '../report/ReportDialog';

const PAGE_SIZE = 20;

/**
 * Địa chỉ WebSocket backend (SockJS endpoint).
 *
 * - Môi trường dev: backend chạy riêng ở http://localhost:8080/ws.
 * - Môi trường production (itsharing.io.vn): dùng chính domain đang phục vụ trang
 *   (wss://itsharing.io.vn/ws) — reverse proxy phải chuyển tiếp /ws tới backend.
 * - Có thể ghi đè bằng biến môi trường NEXT_PUBLIC_WS_URL khi build Docker.
 */
const WS_URL = (() => {
  if (process.env.NEXT_PUBLIC_WS_URL) {
    return process.env.NEXT_PUBLIC_WS_URL;
  }
  if (typeof window === 'undefined') {
    return 'http://localhost:8080/ws';
  }
  const { protocol, hostname, host } = window.location;
  const isLocal = hostname === 'localhost' || hostname === '127.0.0.1';
  if (isLocal) {
    return 'http://localhost:8080/ws';
  }
  return `${protocol === 'https:' ? 'wss:' : 'ws:'}//${host}/ws`;
})();

export default function ConversationPage() {
  return (
    <AppShell>
      <Suspense fallback={<div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>Đang tải…</div>}>
        <ConversationInner />
      </Suspense>
    </AppShell>
  );
}

function ConversationInner() {
  const { currentUser, loadingUser } = useAppShell();
  const searchParams = useSearchParams();
  const initialConvId = searchParams.get('id') ? Number(searchParams.get('id')) : null;

  return (
    <ConversationView
      currentUser={currentUser}
      loadingUser={loadingUser}
      initialConvId={initialConvId}
    />
  );
}

function ConversationView({ currentUser, loadingUser, initialConvId }) {
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(initialConvId);
  const [messages, setMessages] = useState([]);
  const [messagePage, setMessagePage] = useState(0);
  const [hasMoreMessages, setHasMoreMessages] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [convName, setConvName] = useState('');
  const [convMembers, setConvMembers] = useState('');

  const [showSettings, setShowSettings] = useState(false);
  const [participants, setParticipants] = useState([]);
  const [editingName, setEditingName] = useState(false);
  const [newName, setNewName] = useState('');
  const [addMemberInput, setAddMemberInput] = useState('');
  const [transferOwnerInput, setTransferOwnerInput] = useState('');

  const messagesContainerRef = useRef(null);
  const messagesEndRef = useRef(null);
  const prevScrollHeightRef = useRef(0);
  const isLoadingOlderRef = useRef(false);

  const stompRef = useRef(null);       // STOMP client
  const subRef = useRef(null);         // subscription của conversation đang mở
  const typingSentAtRef = useRef(0);   // chống spam "đang gõ"
  const typingTimerRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [typingUser, setTypingUser] = useState(null);

  // ─── Fetch conversations ──────────────────────
  const fetchConversations = useCallback(() => {
    conversationsApi.getMyConversations()
      .then(res => {
        const list = res.data;
        setConversations(list);
        if (list.length > 0 && !activeConvId) {
          // Nếu có initialConvId từ URL thì giữ nguyên, không tự chọn conversation đầu
          if (!initialConvId) {
            setActiveConvId(list[0].id);
          }
        }
      })
      .catch(err => console.error('Lỗi khi tải hội thoại:', err))
      .finally(() => setLoading(false));
  }, [activeConvId, initialConvId]);

  useEffect(() => { fetchConversations(); }, []);

  // ─── WebSocket: kết nối STOMP ────────────────
  useEffect(() => {
    if (!currentUser) return;
    const client = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      reconnectDelay: 5000,
      onConnect: () => setConnected(true),
      onDisconnect: () => setConnected(false),
      onStompError: (frame) => console.error('STOMP error:', frame.headers?.message || frame),
    });
    stompRef.current = client;
    client.activate();

    return () => {
      if (subRef.current) { subRef.current.unsubscribe(); subRef.current = null; }
      try { client.deactivate(); } catch (e) { /* ignore */ }
      stompRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.username]);

  // ─── WebSocket: subscribe theo conversation đang mở ──
  useEffect(() => {
    const client = stompRef.current;
    if (subRef.current) { subRef.current.unsubscribe(); subRef.current = null; }
    if (!client?.connected || !activeConvId) return;

    const topic = `/topic/conversation.${activeConvId}`;
    subRef.current = client.subscribe(topic, (frame) => {
      let msg;
      try { msg = JSON.parse(frame.body); } catch (e) { return; }
      if (!msg || msg.conversationId !== activeConvId) return;

      if (msg.type === 'TYPING') {
        if (msg.username && msg.username !== currentUser?.username) {
          setTypingUser(msg.username);
          if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
          typingTimerRef.current = setTimeout(() => setTypingUser(null), 3000);
        }
        return;
      }
      if (msg.type === 'CHAT') {
        setMessages(prev => (prev.some(m => m.id === msg.id) ? prev : [...prev, msg]));
        setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
      }
    });
  }, [activeConvId, connected, currentUser?.username]);

  // ─── Reset messages khi đổi conversation ──────
  useEffect(() => {
    if (activeConvId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMessages([]);
      setMessagePage(0);
      setHasMoreMessages(true);
      loadMessages(activeConvId, 0, true);
    }
  }, [activeConvId]);

  // ─── Load messages ────────────────────────────
  async function loadMessages(convId, page, reset = false) {
    if (loadingMessages || (!reset && !hasMoreMessages)) return;
    setLoadingMessages(true);

    try {
      const res = await conversationsApi.getMessages(convId, page, PAGE_SIZE);
      const data = res.data;
      const newMsgs = data.content || [];

      if (reset) {
        setMessages(newMsgs);
      } else {
        if (messagesContainerRef.current) {
          prevScrollHeightRef.current = messagesContainerRef.current.scrollHeight;
        }
        setMessages(prev => [...newMsgs, ...prev]);
      }

      setMessagePage(page);
      setHasMoreMessages(!data.last);
    } catch (err) {
      console.error('Lỗi khi tải tin nhắn:', err);
    } finally {
      setLoadingMessages(false);
      isLoadingOlderRef.current = false;
    }
  }

  // ─── Load older messages ──────────────────────
  const loadOlderMessages = () => {
    if (isLoadingOlderRef.current || !hasMoreMessages || !activeConvId) return;
    isLoadingOlderRef.current = true;
    loadMessages(activeConvId, messagePage + 1, false);
  };

  // ─── Restore scroll position sau khi load older ─
  useEffect(() => {
    if (prevScrollHeightRef.current > 0 && messagesContainerRef.current) {
      const newHeight = messagesContainerRef.current.scrollHeight;
      const diff = newHeight - prevScrollHeightRef.current;
      messagesContainerRef.current.scrollTop = diff;
      prevScrollHeightRef.current = 0;
    }
  }, [messages]);

  // ─── Scroll to bottom khi gửi tin nhắn ────────
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages[messages.length - 1]?.id]);

  // ─── Handle scroll up (lazy load) ─────────────
  const handleScroll = useCallback(() => {
    const el = messagesContainerRef.current;
    if (!el || isLoadingOlderRef.current || !hasMoreMessages) return;
    if (el.scrollTop < 60) {
      loadOlderMessages();
    }
  }, [hasMoreMessages, activeConvId, messagePage]);

  // ─── Settings handlers ─────────────────────────
  const fetchParticipants = useCallback(() => {
    if (!activeConvId) return;
    conversationsApi.getParticipants(activeConvId)
      .then(res => setParticipants(res.data))
      .catch(err => console.error('Lỗi tải participants:', err));
  }, [activeConvId]);

  // Fetch participants when opening settings
  useEffect(() => {
    if (showSettings && activeConvId) {
      fetchParticipants();
    }
  }, [showSettings, activeConvId, fetchParticipants]);

  const handleUpdateName = () => {
    if (!newName.trim() || !activeConvId) return;
    conversationsApi.updateName(activeConvId, newName)
      .then(() => {
        setEditingName(false);
        setNewName('');
        fetchConversations();
      })
      .catch(err => window.__appPopup('Lỗi đổi tên: ' + (err.response?.data?.message || err.message)));
  };

  const handleDeleteConversation = () => {
    if (!activeConvId || !confirm('Xóa cuộc hội thoại này?')) return;
    conversationsApi.delete(activeConvId)
      .then(() => {
        setActiveConvId(null);
        setShowSettings(false);
        fetchConversations();
      })
      .catch(err => window.__appPopup('Lỗi xóa: ' + (err.response?.data?.message || err.message)));
  };

  const handleLeaveConversation = () => {
    if (!activeConvId || !confirm('Rời khỏi cuộc hội thoại này?')) return;
    conversationsApi.leave(activeConvId)
      .then(() => {
        setActiveConvId(null);
        setShowSettings(false);
        fetchConversations();
      })
      .catch(err => window.__appPopup('Lỗi rời nhóm: ' + (err.response?.data?.message || err.message)));
  };

  const handleAddParticipant = () => {
    if (!addMemberInput.trim() || !activeConvId) return;
    conversationsApi.addParticipant(activeConvId, addMemberInput.trim())
      .then(() => {
        setAddMemberInput('');
        fetchConversations();
      })
      .catch(err => window.__appPopup('Lỗi thêm thành viên: ' + (err.response?.data?.message || err.message)));
  };

  const handleRemoveParticipant = (username) => {
    if (!activeConvId || !confirm(`Xóa ${username} khỏi nhóm?`)) return;
    conversationsApi.removeParticipant(activeConvId, username)
      .then(() => fetchConversations())
      .catch(err => window.__appPopup('Lỗi xóa thành viên: ' + (err.response?.data?.message || err.message)));
  };

  const handleTransferOwner = () => {
    if (!transferOwnerInput.trim() || !activeConvId) return;
    conversationsApi.updateOwner(activeConvId, transferOwnerInput.trim())
      .then(() => {
        setTransferOwnerInput('');
        fetchConversations();
      })
      .catch(err => window.__appPopup('Lỗi chuyển quyền: ' + (err.response?.data?.message || err.message)));
  };

  // ─── Gửi tin nhắn (qua WebSocket, fallback REST) ──
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConvId) return;
    const content = newMessage;
    setNewMessage('');

    const client = stompRef.current;
    if (client && client.connected) {
      client.publish({
        destination: '/app/chat.send',
        body: JSON.stringify({
          type: 'CHAT',
          conversationId: activeConvId,
          username: currentUser?.username,
          content,
        }),
      });
    } else {
      // WebSocket chưa kết nối → gửi qua REST như cũ
      conversationsApi.sendMessage(activeConvId, content)
        .then(() => {
          loadMessages(activeConvId, 0, true);
          fetchConversations();
        })
        .catch(err => window.__appPopup('Lỗi khi gửi tin nhắn: ' + (err.response?.data?.message || err.message)));
    }
  };

  // ─── Báo "đang gõ..." (throttle) ──────────────
  const handleTyping = (e) => {
    setNewMessage(e.target.value);
    const client = stompRef.current;
    const now = Date.now();
    if (client?.connected && activeConvId && now - typingSentAtRef.current > 1500) {
      typingSentAtRef.current = now;
      client.publish({
        destination: '/app/chat.typing',
        body: JSON.stringify({ type: 'TYPING', conversationId: activeConvId, username: currentUser?.username }),
      });
    }
  };

  // ─── Tạo hội thoại ────────────────────────────
  const handleCreateConversation = (e) => {
    e.preventDefault();
    if (!convName.trim() || !convMembers.trim()) return;
    const usernames = convMembers.split(',').map(s => s.trim()).filter(Boolean);
    conversationsApi.create({ name: convName, usernames })
      .then(res => {
        setShowCreate(false);
        setConvName('');
        setConvMembers('');
        fetchConversations();
        setActiveConvId(res.data.id);
      })
      .catch(err => window.__appPopup('Lỗi khi tạo hội thoại: ' + (err.response?.data?.message || err.message)));
  };

  if (loadingUser) {
    return (
      <div className="fade-in" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh', color: 'var(--text-secondary)' }}>
        <div className="gradient-text" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Đang tải thông tin người dùng...</div>
      </div>
    );
  }

  return (
    <div className="fade-in" style={{ padding: '30px', height: 'calc(100vh - 130px)', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px', margin: 0 }}>
            <span style={{ color: 'var(--primary)' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
            </span>
            Trò chuyện
          </h1>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(!showCreate)}>
          {showCreate ? '✕ Hủy' : '+ Tạo nhóm'}
        </button>
      </div>

      {/* Create form */}
      {showCreate && (
        <div className="glass-panel" style={{ padding: '20px', marginBottom: '16px' }}>
          <h3 style={{ margin: '0 0 12px 0', fontSize: '1rem' }}>Tạo cuộc hội thoại mới</h3>
          <form onSubmit={handleCreateConversation} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <input
              style={{ padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
              placeholder="Tên nhóm"
              value={convName}
              onChange={e => setConvName(e.target.value)}
              required
            />
            {/* Ô thành viên: gõ tên đăng nhập để được gợi ý (username + họ tên);
                chọn nhiều người, phân cách bằng dấu phẩy */}
            <UserSearchInput
              multiple
              value={convMembers}
              onChange={setConvMembers}
              excludeUsernames={[currentUser?.username]}
              placeholder="Thành viên (username1, username2, ...)"
              style={{ padding: '10px 14px' }}
              required
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary">Tạo</button>
            </div>
          </form>
        </div>
      )}

      {/* Chat area */}
      <div className="chat-layout">
        {/* Sidebar list */}
        <div className="glass-panel" style={{ width: '280px', flexShrink: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          {loading ? (
            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Đang tải...</div>
          ) : conversations.length === 0 ? (
            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Chưa có hội thoại nào.</div>
          ) : (
            conversations.map(conv => (
              <button
                key={conv.id}
                onClick={() => setActiveConvId(conv.id)}
                style={{
                  padding: '14px 18px', textAlign: 'left', border: 'none', borderBottom: '1px solid var(--border-subtle)',
                  background: activeConvId === conv.id ? 'rgba(6,182,212,0.1)' : 'transparent',
                  color: activeConvId === conv.id ? 'var(--primary)' : 'var(--text-primary)',
                  cursor: 'pointer', fontSize: '0.9rem', fontWeight: activeConvId === conv.id ? '600' : '400',
                  transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '10px',
                }}
                onMouseOver={e => { if (activeConvId !== conv.id) e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
                onMouseOut={e => { if (activeConvId !== conv.id) e.currentTarget.style.background = 'transparent'; }}
              >
                <div style={{
                  width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(6,182,212,0.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  color: 'var(--primary)', fontSize: '1rem', fontWeight: '700',
                }}>
                  {conv.name?.charAt(0)?.toUpperCase() || '#'}
                </div>
                <div style={{ overflow: 'hidden' }}>
                  <div style={{ fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {conv.name || `Hội thoại #${conv.id}`}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Đã tạo {conv.createdAt ? new Date(conv.createdAt).toLocaleDateString() : ''}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>

        {/* Chat panel */}
        <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {activeConvId ? (
            <>
              {/* Chat header */}
              <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontWeight: '600', fontSize: '1rem' }}>
                  {conversations.find(c => c.id === activeConvId)?.name || `Hội thoại #${activeConvId}`}
                  {connected ? (
                    <span style={{ marginLeft: '8px', fontSize: '0.7rem', color: '#22c55e' }}>● Trực tuyến</span>
                  ) : (
                    <span style={{ marginLeft: '8px', fontSize: '0.7rem', color: 'var(--text-muted)' }}>● Đang kết nối...</span>
                  )}
                </div>
                <button
                  className="btn btn-sm btn-ghost"
                  onClick={() => setShowSettings(!showSettings)}
                  title="Cài đặt nhóm"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                </button>
              </div>

              {/* Settings panel */}
              {showSettings && (
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.02)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {/* Đổi tên nhóm */}
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Tên nhóm</label>
                    {editingName ? (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <input style={{ flex: 1, padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.85rem' }}
                          value={newName}
                          onChange={e => setNewName(e.target.value)}
                        />
                        <button className="btn btn-sm btn-primary" onClick={handleUpdateName}>Lưu</button>
                        <button className="btn btn-sm btn-ghost" onClick={() => setEditingName(false)}>Hủy</button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.9rem' }}>{conversations.find(c => c.id === activeConvId)?.name || ''}</span>
                        <button className="btn btn-sm btn-ghost" onClick={() => { setEditingName(true); setNewName(conversations.find(c => c.id === activeConvId)?.name || ''); }}>Sửa</button>
                      </div>
                    )}
                  </div>

                  {/* Danh sách thành viên */}
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Thành viên ({participants.length})</label>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {participants.map(p => (
                        <div key={p} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 10px', borderRadius: '8px', background: 'rgba(255,255,255,0.03)' }}>
                          <span style={{ fontSize: '0.85rem' }}>
                            {p} {p === currentUser?.username ? '(bạn)' : ''}
                          </span>
                          {p !== currentUser?.username && (
                            <button className="btn btn-sm btn-ghost" style={{ color: 'var(--error)', padding: '2px 6px', fontSize: '0.75rem' }}
                              onClick={() => handleRemoveParticipant(p)}>Xóa</button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Thêm thành viên */}
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Thêm thành viên</label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {/* Gợi ý username + họ tên khi gõ; bỏ qua người đã ở trong nhóm */}
                      <UserSearchInput
                        value={addMemberInput}
                        onChange={setAddMemberInput}
                        excludeUsernames={participants}
                        placeholder="Tên đăng nhập (gõ để xem gợi ý)"
                        style={{ flex: 1, padding: '8px 12px', borderRadius: '8px', fontSize: '0.85rem' }}
                      />
                      <button className="btn btn-sm btn-primary" onClick={handleAddParticipant}>Thêm</button>
                    </div>
                  </div>

                  {/* Chuyển quyền sở hữu */}
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Chuyển quyền sở hữu</label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <UserSearchInput
                        value={transferOwnerInput}
                        onChange={setTransferOwnerInput}
                        excludeUsernames={[currentUser?.username, ...participants]}
                        placeholder="Tên đăng nhập mới (gõ để xem gợi ý)"
                        style={{ flex: 1, padding: '8px 12px', borderRadius: '8px', fontSize: '0.85rem' }}
                      />
                      <button className="btn btn-sm btn-secondary" onClick={handleTransferOwner}>Chuyển</button>
                    </div>
                  </div>

                  {/* Nút Xóa / Rời nhóm */}
                  <div style={{ display: 'flex', gap: '10px', paddingTop: '6px', borderTop: '1px solid var(--border-subtle)' }}>
                    <button className="btn btn-sm" style={{ background: 'rgba(244,63,94,0.12)', border: '1px solid rgba(244,63,94,0.25)', color: 'var(--error)' }} onClick={handleDeleteConversation}>
                      Xóa nhóm
                    </button>
                    <button className="btn btn-sm btn-ghost" style={{ color: 'var(--text-secondary)' }} onClick={handleLeaveConversation}>
                      Rời nhóm
                    </button>
                  </div>
                </div>
              )}

              {/* Messages with lazy load */}
              <div
                ref={messagesContainerRef}
                onScroll={handleScroll}
                style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}
              >
                {/* Loading indicator */}
                {loadingMessages && messages.length > 0 && (
                  <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem', padding: '8px' }}>
                    Đang tải tin nhắn cũ hơn...
                  </div>
                )}

                {/* Load more button */}
                {hasMoreMessages && !loadingMessages && (
                  <div style={{ textAlign: 'center', marginBottom: '8px' }}>
                    <button
                      className="btn btn-sm btn-ghost"
                      onClick={loadOlderMessages}
                      style={{ fontSize: '0.8rem', color: 'var(--primary)' }}
                    >
                      ↑ Tải tin nhắn cũ hơn
                    </button>
                  </div>
                )}

                {messages.length === 0 && !loadingMessages ? (
                  <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px', fontSize: '0.9rem' }}>
                    Chưa có tin nhắn nào. Hãy bắt đầu cuộc trò chuyện!
                  </div>
                ) : (
                  messages.map((msg, idx) => {
                    const isMe = msg.username === currentUser?.username;
                    const showSender = idx === 0 || messages[idx - 1]?.username !== msg.username;
                    return (
                      <div key={msg.id || idx} style={{
                        display: 'flex', flexDirection: 'column',
                        alignItems: isMe ? 'flex-end' : 'flex-start',
                      }}>
                        {showSender && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px', padding: '0 4px' }}>
                            {msg.username}
                            {msg.createdAt && (
                              <span style={{ marginLeft: '8px', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                {new Date(msg.createdAt).toLocaleString()}
                              </span>
                            )}
                          </div>
                        )}
                        <div style={{
                          maxWidth: '70%', padding: '10px 14px', borderRadius: '14px',
                          background: isMe ? 'var(--primary)' : 'rgba(255,255,255,0.06)',
                          color: isMe ? '#fff' : 'var(--text-primary)',
                          fontSize: '0.9rem', lineHeight: '1.4',
                          borderBottomRightRadius: isMe ? '4px' : '14px',
                          borderBottomLeftRadius: isMe ? '14px' : '4px',
                        }}>
                          {msg.content}
                        </div>
                        {!isMe && currentUser && (
                          <div style={{ marginTop: '3px' }}>
                            <ReportButton contentType="MESSAGE" contentId={msg.id} compact />
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Đang gõ */}
              {typingUser && (
                <div style={{ padding: '6px 20px', fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  @{typingUser} đang gõ...
                </div>
              )}

              {/* Input */}
              <form onSubmit={handleSendMessage} style={{ padding: '14px 20px', borderTop: '1px solid var(--border-subtle)', display: 'flex', gap: '10px' }}>
                <input
                  style={{ flex: 1, padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
                  placeholder="Nhập tin nhắn..."
                  value={newMessage}
                  onChange={handleTyping}
                />
                <button type="submit" className="btn btn-primary" disabled={!newMessage.trim()}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                </button>
              </form>
            </>
          ) : (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '1rem' }}>
              Chọn một hội thoại để bắt đầu trò chuyện
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
