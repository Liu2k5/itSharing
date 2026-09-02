'use client';

import React, { useState } from 'react';
import { tradePostsApi } from '../../src/api';

/**
 * TradePostContactButton — Nút "Liên hệ" trên mỗi trade post.
 * 
 * Props:
 *   tradePost    - object — bài đăng (có id, conversationId, username)
 *   currentUser  - object — user hiện tại
 *   onActionDone - function (optional) — callback sau khi liên kết/gỡ
 */
export default function TradePostContactButton({ tradePost, currentUser, onActionDone }) {
  const [loading, setLoading] = useState(false);
  const [showInput, setShowInput] = useState(false);
  const [conversationName, setConversationName] = useState('');

  const isOwner = currentUser?.username === tradePost?.username;
  const conversationId = tradePost?.conversationId;

  const handleOpenConversation = () => {
    if (!conversationId) return;
    // Navigate to conversation page
    window.open(`/conversation?id=${conversationId}`, '_blank');
  };

  const handleCreateAndConnect = async () => {
    if (!conversationName.trim()) return;
    setLoading(true);
    try {
      const res = await tradePostsApi.connectConversation(tradePost.id, {
        conversationName: conversationName.trim()
      });
      const newConversationId = res.data.conversationId;
      if (onActionDone) onActionDone(newConversationId);
      setShowInput(false);
      setConversationName('');
      // Mở ngay cuộc trò chuyện vừa tạo
      window.open(`/conversation?id=${newConversationId}`, '_blank');
    } catch (err) {
      window.__appPopup('Lỗi khi tạo cuộc trò chuyện: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = async () => {
    if (!window.confirm('Bạn có chắc muốn gỡ liên kết cuộc trò chuyện khỏi bài đăng này?')) return;
    setLoading(true);
    try {
      await tradePostsApi.disconnectConversation(tradePost.id);
      if (onActionDone) onActionDone(null);
    } catch (err) {
      window.__appPopup('Lỗi khi gỡ liên kết: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  // Disabled cho chủ bài đăng (không cần tự liên hệ với chính mình)
  if (isOwner) return null;

  return (
    <div style={{ marginTop: '10px' }}>
      {conversationId ? (
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          <button
            className="btn btn-sm"
            style={{
              background: 'rgba(34, 197, 94, 0.15)',
              color: '#22c55e',
              border: '1px solid rgba(34, 197, 94, 0.3)',
              fontSize: '0.8rem',
              flex: 1
            }}
            onClick={handleOpenConversation}
            disabled={loading}
          >
            💬 Mở cuộc trò chuyện
          </button>
          <button
            className="btn btn-sm"
            style={{
              background: 'rgba(239, 68, 68, 0.1)',
              color: '#ef4444',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              fontSize: '0.75rem',
              padding: '4px 8px'
            }}
            onClick={handleDisconnect}
            disabled={loading}
            title="Gỡ liên kết"
          >
            ✕
          </button>
        </div>
      ) : showInput ? (
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Nhập tên cuộc trò chuyện..."
            value={conversationName}
            onChange={(e) => setConversationName(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleCreateAndConnect(); if (e.key === 'Escape') setShowInput(false); }}
            style={{
              flex: 1,
              padding: '6px 10px',
              borderRadius: '6px',
              border: '1px solid var(--border-light)',
              background: 'rgba(255,255,255,0.05)',
              color: 'var(--text-primary)',
              fontSize: '0.8rem',
              outline: 'none'
            }}
            autoFocus
            disabled={loading}
          />
          <button
            className="btn btn-sm btn-primary"
            onClick={handleCreateAndConnect}
            disabled={loading || !conversationName.trim()}
            style={{ fontSize: '0.8rem', whiteSpace: 'nowrap' }}
          >
            {loading ? '⏳...' : 'Tạo'}
          </button>
          <button
            className="btn btn-sm"
            onClick={() => setShowInput(false)}
            style={{ fontSize: '0.75rem', padding: '4px 8px', background: 'transparent', color: 'var(--text-muted)', border: 'none' }}
            disabled={loading}
          >
            ✕
          </button>
        </div>
      ) : (
        <button
          className="btn btn-sm"
          style={{
            background: 'rgba(99, 102, 241, 0.15)',
            color: 'var(--primary)',
            border: '1px solid rgba(99, 102, 241, 0.3)',
            fontSize: '0.8rem',
            width: '100%'
          }}
          onClick={() => setShowInput(true)}
        >
          💬 Liên hệ
        </button>
      )}
    </div>
  );
}
