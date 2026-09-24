'use client';

import React, { useState } from 'react';
import { memberReviewsApi } from '../../src/api';
import { StarPicker } from '../StarRating';

/**
 * Form để NGƯỜI THUÊ DỊCH VỤ đánh giá chất lượng giao dịch sau khi giao dịch đã hoàn thành.
 * Chỉ hiển thị khi backend trả về `participant.canReview = true` (đúng bên thuê, đã hoàn thành,
 * chưa đánh giá).
 */
export default function TradeReviewForm({ tradeId, targetName, onDone }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = (event) => {
    event.preventDefault();
    if (!rating) {
      setError('Vui lòng chọn số sao đánh giá (1–5).');
      return;
    }
    setBusy(true);
    setError('');
    memberReviewsApi.createForTrade(tradeId, { rating, comment })
      .then(() => {
        if (typeof window !== 'undefined') {
          window.__appPopup?.('Cảm ơn bạn đã đánh giá chất lượng giao dịch!', 'success');
        }
        setOpen(false);
        onDone?.();
      })
      .catch(err => setError(err.response?.data?.message || err.message || 'Không gửi được đánh giá.'))
      .finally(() => setBusy(false));
  };

  if (!open) {
    return (
      <div style={{ marginTop: '12px' }}>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setOpen(true)}>
          ⭐ Đánh giá chất lượng giao dịch
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      style={{
        marginTop: '12px', padding: '14px 16px', borderRadius: '12px',
        background: 'rgba(251,191,36,0.06)', border: '1px solid rgba(251,191,36,0.25)',
        display: 'flex', flexDirection: 'column', gap: '10px',
      }}
    >
      <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>
        Đánh giá {targetName ? `@${targetName}` : 'nhà cung cấp dịch vụ'}
      </div>
      <StarPicker value={rating} onChange={setRating} disabled={busy} />
      <textarea
        rows={3}
        maxLength={1000}
        value={comment}
        onChange={e => setComment(e.target.value)}
        placeholder="Nhận xét về chất lượng dịch vụ (không bắt buộc)..."
        style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', resize: 'vertical' }}
      />
      {error && <div style={{ fontSize: '0.8rem', color: 'var(--error, #ef4444)' }}>{error}</div>}
      <div style={{ display: 'flex', gap: '8px' }}>
        <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
          {busy ? 'Đang gửi...' : 'Gửi đánh giá'}
        </button>
        <button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={() => setOpen(false)}>
          Huỷ
        </button>
      </div>
    </form>
  );
}
