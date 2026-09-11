'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { paymentApi } from '../../src/api';

/**
 * PaymentPanel — Hiển thị mã QR chuyển khoản và trạng thái thanh toán của một trade.
 *
 * Payment được tạo SONG SONG khi trade vào COMPLETION_PENDING: bên trả (fromUser) quét QR
 * chuyển khoản trực tiếp tới NH người nhận (toUser). Chỉ khi NGƯỜI NHẬN bấm "Tôi đã nhận tiền"
 * (→ PAID) thì getPermittedActions mới cho phép chuyển trade sang COMPLETION.
 *
 * Props:
 *   tradeId   - number — id của trade cần hiển thị payment
 *   currentUser - object — user đang đăng nhập (để biết vai trò trả/nhận)
 *   onChanged - function (optional) — gọi sau khi xác nhận PAID (để refresh actions)
 */
export default function PaymentPanel({ tradeId, currentUser, onChanged }) {
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const load = useCallback(() => {
    if (!tradeId) {
      setPayment(null);
      return;
    }
    setLoading(true);
    paymentApi.getByTrade(tradeId)
      .then((res) => setPayment(res.data || null))
      .catch(() => setPayment(null))
      .finally(() => setLoading(false));
  }, [tradeId]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return null;
  if (!payment) return null;

  const { amount, qrImageUrl, fromUsername, toUsername, status, content, accountName, accountNumber, paidAt } = payment;
  const isReceiver = currentUser && currentUser.username === toUsername;
  const isPayer = currentUser && currentUser.username === fromUsername;
  const paid = status === 'PAID';

  const handleConfirm = async () => {
    if (!window.confirm('Bạn xác nhận đã nhận được tiền chuyển khoản?')) return;
    setConfirming(true);
    try {
      await paymentApi.confirmPaid(tradeId);
      await load();
      if (onChanged) onChanged();
      window.__appPopup('Đã xác nhận nhận tiền. Giao dịch có thể hoàn tất.', 'success');
    } catch (err) {
      window.__appPopup('Lỗi: ' + (err.response?.data?.message || err.message));
    } finally {
      setConfirming(false);
    }
  };

  return (
    <div className="glass-panel"
      style={{
        marginTop: '12px', padding: '14px', borderRadius: '10px',
        border: paid ? '1px solid rgba(34,197,94,0.35)' : '1px solid var(--border-subtle)',
        background: paid ? 'rgba(34,197,94,0.06)' : 'rgba(255,255,255,0.02)',
      }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '10px' }}>
        <span style={{ fontWeight: 700, fontSize: '1rem' }}>
          {paid ? '✅ Đã nhận tiền' : '💳 Chuyển khoản'}
        </span>
        {amount != null && <span style={{ color: 'var(--primary)', fontWeight: 700 }}>{amount.toLocaleString('vi-VN')}đ</span>}
        {paid && paidAt && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>({new Date(paidAt).toLocaleString('vi-VN')})</span>}
        {!paid && <span className="badge" style={{ fontSize: '0.65rem', color: '#f59e0b' }}>chờ xác nhận từ bên nhận</span>}
      </div>

      {!paid && (
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
          {qrImageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrImageUrl}
              alt="QR chuyển khoản"
              style={{ width: '180px', height: '180px', borderRadius: '8px', background: '#fff', padding: '6px', objectFit: 'contain' }}
            />
          )}
          <div style={{ flex: 1, minWidth: '220px', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            {content && <div>📝 Nội dung CK: <strong style={{ color: 'var(--text-primary)' }}>{content}</strong></div>}
            {accountName && <div>🏦 Người nhận: <strong style={{ color: 'var(--text-primary)' }}>{accountName}</strong></div>}
            {accountNumber && <div>🔢 Số TK: <strong style={{ color: 'var(--text-primary)' }}>{accountNumber}</strong></div>}
            <div style={{ marginTop: '6px', fontSize: '0.8rem' }}>
              {isPayer && 'Bạn là bên trả: hãy quét mã QR để chuyển khoản cho người nhận.'}
              {!isPayer && !isReceiver && 'Thanh toán được xác nhận bởi người nhận tiền.'}
            </div>
            {isReceiver && !paid && (
              <button
                type="button"
                className="btn btn-success btn-sm"
                style={{ marginTop: '10px', background: '#22c55e', color: '#fff', border: 'none' }}
                onClick={handleConfirm}
                disabled={confirming}
              >
                {confirming ? 'Đang xác nhận…' : 'Tôi đã nhận tiền ✓'}
              </button>
            )}
            {!isReceiver && !paid && (
              <div style={{ marginTop: '8px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {isPayer
                  ? 'Sau khi bên nhận xác nhận, nút hoàn tất giao dịch sẽ được mở.'
                  : 'Chỉ người nhận tiền mới xác nhận được.'}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
