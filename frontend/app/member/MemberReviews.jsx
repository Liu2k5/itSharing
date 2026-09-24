'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { memberReviewsApi } from '../../src/api';
import { avatarSrc, handleAvatarError } from '../../src/imageUrls';
import { Stars, StarPicker } from '../StarRating';

const dateText = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

/**
 * Khối ĐÁNH GIÁ THÀNH VIÊN trên trang cá nhân.
 *  - Hiển thị toàn bộ số sao + nhận xét mà thành viên nhận được (từ người thuê dịch vụ và từ quản trị).
 *  - ADMIN/MODERATOR xem trang này có thêm form đánh giá thành viên.
 *  - Đánh giá không thể sửa bởi chính thành viên được đánh giá (backend không có API sửa/xoá).
 */
export default function MemberReviews({ username, currentUser, targetIsStaff = false, onChanged }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    memberReviewsApi.getByMember(username)
      .then(res => { if (alive) setReviews(res.data || []); })
      .catch(() => { if (alive) setReviews([]); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [username]);

  const reload = () => memberReviewsApi.getByMember(username)
    .then(res => setReviews(res.data || []))
    .catch(() => { });

  const isStaff = Array.isArray(currentUser?.roles)
    && (currentUser.roles.includes('ADMIN') || currentUser.roles.includes('MODERATOR'));
  const canReviewAsStaff = isStaff && currentUser?.username !== username && !targetIsStaff;

  const submit = (event) => {
    event.preventDefault();
    if (!rating) {
      setError('Vui lòng chọn số sao đánh giá (1–5).');
      return;
    }
    setBusy(true);
    setError('');
    memberReviewsApi.createByStaff(username, { rating, comment })
      .then(() => {
        if (typeof window !== 'undefined') {
          window.__appPopup?.(`Đã gửi đánh giá cho @${username}.`, 'success');
        }
        setOpen(false);
        setRating(0);
        setComment('');
        onChanged?.();
        return reload();
      })
      .catch(err => setError(err.response?.data?.message || err.message || 'Không gửi được đánh giá.'))
      .finally(() => setBusy(false));
  };

  const count = reviews.length;
  const average = count === 0
    ? null
    : Math.round((reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / count) * 10) / 10;

  return (
    <div className="glass-panel" style={{ padding: '24px', marginTop: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
        <h3 style={{ margin: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>⭐</span> Đánh giá &amp; nhận xét
        </h3>
        {average != null && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Stars value={average} />
            <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--primary)' }}>{average.toFixed(1)}</span>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>({count} lượt)</span>
          </div>
        )}
      </div>

      {canReviewAsStaff && (
        <div style={{ marginTop: '14px' }}>
          {!open ? (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setOpen(true)}>
              ➕ Đánh giá thành viên này
            </button>
          ) : (
            <form onSubmit={submit} style={{
              padding: '14px 16px', borderRadius: '12px',
              background: 'rgba(251,191,36,0.06)', border: '1px solid rgba(251,191,36,0.25)',
              display: 'flex', flexDirection: 'column', gap: '10px',
            }}>
              <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                Đánh giá @{username} (quyền quản trị)
              </div>
              <StarPicker value={rating} onChange={setRating} disabled={busy} />
              <textarea
                rows={3}
                maxLength={1000}
                value={comment}
                onChange={e => setComment(e.target.value)}
                placeholder="Nhận xét (không bắt buộc)..."
                style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', resize: 'vertical' }}
              />
              {error && <div style={{ fontSize: '0.8rem', color: 'var(--error, #ef4444)' }}>{error}</div>}
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
                  {busy ? 'Đang gửi...' : 'Gửi đánh giá'}
                </button>
                <button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={() => { setOpen(false); setError(''); }}>
                  Huỷ
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {loading ? (
        <p style={{ color: 'var(--text-secondary)', marginTop: '16px' }}>Đang tải đánh giá...</p>
      ) : count === 0 ? (
        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '20px' }}>
          Chưa có đánh giá nào cho thành viên này.
        </p>
      ) : (
        <div style={{ display: 'grid', gap: '12px', marginTop: '16px' }}>
          {reviews.map(review => (
            <div key={review.id} style={{
              padding: '14px 16px', borderRadius: '12px',
              background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={avatarSrc(review.reviewerUsername, review.reviewerHasAvatar)}
                  alt={review.reviewerFullname || review.reviewerUsername}
                  onError={handleAvatarError}
                  style={{ width: '34px', height: '34px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                />
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                  <Link href={`/member/${review.reviewerUsername}`} style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.9rem', textDecoration: 'none' }}>
                    {review.reviewerFullname || review.reviewerUsername}
                  </Link>
                  <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>@{review.reviewerUsername}</span>
                </div>
                <span className={review.staffReviewer ? 'badge badge-primary' : 'badge'} style={{
                  marginLeft: 'auto', padding: '3px 10px', borderRadius: '8px', fontSize: '0.7rem',
                  background: review.staffReviewer ? 'rgba(99,102,241,0.15)' : 'rgba(34,197,94,0.12)',
                  color: review.staffReviewer ? 'var(--primary)' : 'var(--success)',
                  border: `1px solid ${review.staffReviewer ? 'rgba(99,102,241,0.3)' : 'rgba(34,197,94,0.3)'}`,
                }}>
                  {review.sourceLabel}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px', flexWrap: 'wrap' }}>
                <Stars value={review.rating} size={16} />
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{dateText(review.createdAt)}</span>
                {review.tradePostId && (
                  <Link href={`/trade-post/detail?id=${review.tradePostId}`} style={{ fontSize: '0.78rem', color: 'var(--primary)', textDecoration: 'none' }}>
                    Giao dịch: {review.tradePostTitle || `#${review.tradePostId}`}
                  </Link>
                )}
              </div>

              {review.comment && (
                <p style={{ margin: '10px 0 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                  {review.comment}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      <p style={{ margin: '16px 0 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
        Đánh giá do hai bên của giao dịch đã hoàn thành (người thuê dịch vụ ⇄ nhà cung cấp) hoặc do
        quản trị viên tạo, và không thể sửa bởi chính thành viên được đánh giá.
      </p>
    </div>
  );
}
