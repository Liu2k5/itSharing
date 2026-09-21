'use client';

import React, { useState } from 'react';
import { applicationsApi } from '../../../src/api';

/**
 * SendApplicationForm — Form gửi đơn ứng tuyển (SEND_APPLICATION).
 *
 * Props:
 *   tradePostId - number (bắt buộc) — ID bài đăng
 *   tradeId     - number (tùy chọn) — ID trade; null nếu chưa có
 *   postInfo    - object (tùy chọn) — thông tin bài đăng để TỰ ĐỘNG ĐIỀN sẵn:
 *                 { price, deadline, minutes }
 *   onSuccess   - function (tùy chọn) — gọi sau khi gửi thành công
 *   onCancel    - function (tùy chọn) — gọi khi hủy
 *   submitLabel - string (tùy chọn) — nhãn nút gửi, mặc định "Gửi"
 */

/** Định dạng tiền VND: 500.000đ */
const formatVnd = (amount) =>
  amount == null ? '' : String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';

export default function SendApplicationForm({ tradePostId, tradeId, postInfo, onSuccess, onCancel, submitLabel = 'Gửi' }) {
  // Giá của bài đăng (nếu có) → điền sẵn làm giá chào mặc định, người dùng vẫn sửa được.
  const postPrice = Number(postInfo?.price) > 0 ? Number(postInfo.price) : null;

  const [message, setMessage] = useState('');
  const [price, setPrice] = useState(postPrice != null ? String(postPrice) : '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      await applicationsApi.create(tradePostId, {
        message: message.trim(),
        price: price ? Number(price) : undefined,
      }, tradeId ?? null);
      onSuccess?.();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = {
    padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--border-light)',
    background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)', fontSize: '0.85rem',
    width: '100%', boxSizing: 'border-box',
  };

  return (
    <form onSubmit={handleSubmit} style={{
      marginTop: '12px', padding: '16px', background: 'rgba(99,102,241,0.05)', borderRadius: '8px',
      border: '1px solid rgba(99,102,241,0.2)'
    }}>
      <div style={{ fontWeight: 600, marginBottom: '12px', fontSize: '0.9rem' }}>📋 Ứng tuyển</div>
      {error && <div style={{ fontSize: '0.8rem', color: '#ef4444', marginBottom: '8px' }}>Lỗi: {error}</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <textarea
          rows={2}
          placeholder="Lời nhắn khi ứng tuyển *"
          value={message}
          onChange={e => setMessage(e.target.value)}
          style={{ ...inputStyle, resize: 'vertical' }}
          required
        />
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <input type="number" placeholder="Giá chào (đ)" value={price} onChange={e => setPrice(e.target.value)}
            style={{ ...inputStyle, maxWidth: '180px' }} min="0" />
          {postPrice != null && (
            <button
              type="button"
              className="btn btn-sm"
              style={{ background: 'none', color: 'var(--text-muted)', border: '1px solid var(--border-subtle)', fontSize: '0.75rem' }}
              onClick={() => setPrice(String(postPrice))}
              title={`Điền lại giá của bài đăng: ${formatVnd(postPrice)}`}
            >
              ↺ Dùng giá bài đăng
            </button>
          )}
        </div>
        {postPrice != null && (
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            💡 Đã tự động điền theo <strong>giá của bài đăng ({formatVnd(postPrice)})</strong> — bạn có thể sửa lại giá chào của mình.
          </div>
        )}
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-sm btn-primary" disabled={submitting}>
            {submitting ? '⏳ Đang gửi...' : submitLabel}
          </button>
          <button type="button" className="btn btn-sm" style={{ background: 'none', color: 'var(--text-muted)', border: '1px solid var(--border-subtle)' }}
            onClick={onCancel} disabled={submitting}>Hủy</button>
        </div>
      </div>
    </form>
  );
}
