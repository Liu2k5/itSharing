'use client';

import React, { useState } from 'react';
import { reportsApi } from '../../src/api';

const REASONS = [
  'Spam hoặc quảng cáo',
  'Nội dung xúc phạm / quấy rối',
  'Lừa đảo / nội dung sai lệch',
  'Vi phạm bản quyền',
  'Nội dung nhạy cảm / bạo lực',
  'Khác',
];

const CONTENT_TYPE_LABELS = {
  TRADE: 'giao dịch',
  TRADE_POST: 'bài đăng',
  MESSAGE: 'tin nhắn',
  FORUM_POST: 'bài viết diễn đàn',
  COMMENT: 'bình luận',
};

/**
 * Nút "Báo cáo" mở hộp thoại gửi Report cho một nội dung cụ thể.
 * contentType: 'TRADE_POST' | 'MESSAGE' | 'FORUM_POST' | 'COMMENT'
 */
export default function ReportButton({ contentType, contentId, compact, style }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const openDialog = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setReason('');
    setNote('');
    setOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      window.__appPopup('Vui lòng chọn lý do báo cáo', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await reportsApi.create({
        contentType,
        contentId,
        reason: reason.trim(),
        note: note.trim() || null,
      });
      window.__appPopup('Đã gửi báo cáo. Cảm ơn bạn đã giúp cộng đồng an toàn hơn!', 'success');
      setOpen(false);
      setReason('');
      setNote('');
    } catch (err) {
      // Lỗi đã được interceptor hiển thị qua popup
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        title="Báo cáo nội dung này"
        aria-label="Báo cáo"
        onClick={openDialog}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: '4px',
          padding: compact ? '2px 6px' : '5px 10px',
          fontSize: '0.75rem', borderRadius: '8px', cursor: 'pointer',
          color: 'var(--text-muted)',
          background: 'transparent',
          border: '1px solid var(--border-subtle)',
          lineHeight: 1.3,
          transition: 'all 0.2s',
          ...(style || {}),
        }}
        onMouseOver={(e) => { e.currentTarget.style.color = 'var(--error)'; e.currentTarget.style.borderColor = 'var(--error)'; }}
        onMouseOut={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line></svg>
        {!compact && 'Báo cáo'}
      </button>

      {open && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 3000,
            background: 'rgba(0,0,0,0.6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '20px',
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}
        >
          <form
            onSubmit={submit}
            className="glass-panel-elevated"
            style={{ width: 'min(480px, 100%)', padding: '24px', borderRadius: '14px' }}
          >
            <h3 style={{ margin: '0 0 6px 0', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ color: 'var(--error)' }}>🚩</span> Báo cáo {CONTENT_TYPE_LABELS[contentType] || 'nội dung'}
            </h3>
            <p style={{ margin: '0 0 16px 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Nội dung vi phạm sẽ được Moderator kiểm duyệt. Vui lòng chọn lý do phù hợp.
            </p>

            <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '6px', color: 'var(--text-secondary)' }}>
              Lý do báo cáo <span style={{ color: 'var(--error)' }}>*</span>
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              style={{
                width: '100%', padding: '9px 12px', marginBottom: '14px', borderRadius: '8px',
                border: '1px solid var(--border-light)', background: 'rgba(255,255,255,0.04)',
                color: 'var(--text-primary)', fontSize: '0.9rem',
              }}
            >
              <option value="">-- Chọn lý do --</option>
              {REASONS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>

            <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '6px', color: 'var(--text-secondary)' }}>
              Ghi chú thêm <span style={{ color: 'var(--text-muted)' }}>(không bắt buộc)</span>
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Mô tả chi tiết vấn đề để Moderator xử lý nhanh hơn..."
              style={{
                width: '100%', padding: '9px 12px', marginBottom: '18px', borderRadius: '8px',
                border: '1px solid var(--border-light)', background: 'rgba(255,255,255,0.04)',
                color: 'var(--text-primary)', fontSize: '0.9rem', resize: 'vertical',
                fontFamily: 'inherit',
              }}
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" className="btn btn-outline" onClick={() => setOpen(false)}>Hủy</button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Đang gửi...' : 'Gửi báo cáo'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
