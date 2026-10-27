'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import AppShell, { useAppShell } from '../AppShell';
import { membershipApi } from '../../src/api';
import Logo from '../Logo';

/** Định dạng tiền VND: 1.000.000đ */
const vnd = (amount) =>
  amount == null ? '—' : String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';

const STATUS_META = {
  PENDING: { color: '#f59e0b', bg: 'rgba(245,158,11,0.15)' },
  PAID: { color: '#22c55e', bg: 'rgba(34,197,94,0.15)' },
  CANCELLED: { color: '#94a3b8', bg: 'rgba(148,163,184,0.15)' },
  EXPIRED: { color: '#ef4444', bg: 'rgba(239,68,68,0.15)' },
};

const formatDateTime = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  return isNaN(d.getTime()) ? '—' : d.toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
};

export default function MembershipPage() {
  return (
    <AppShell>
      <Suspense fallback={<div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Đang tải…</div>}>
        <MembershipView />
      </Suspense>
    </AppShell>
  );
}

function MembershipView() {
  const { currentUser, loadingUser } = useAppShell();
  const searchParams = useSearchParams();

  const [summary, setSummary] = useState(null);
  const [packages, setPackages] = useState([]);
  const [orders, setOrders] = useState([]);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [activeOrder, setActiveOrder] = useState(null); // đơn đang thanh toán (modal)
  const [claimNote, setClaimNote] = useState('');
  const [tab, setTab] = useState('packages'); // packages | orders | pending

  const isStaff = Boolean(
    currentUser?.roles?.includes('ADMIN') || currentUser?.roles?.includes('MODERATOR')
  );

  const loadAll = useCallback(() => {
    if (!currentUser) return;
    Promise.all([
      membershipApi.getMyMembership(),
      membershipApi.getPackages(),
      membershipApi.getMyOrders(),
    ])
      .then(([me, pkgs, myOrders]) => {
        setSummary(me.data);
        setPackages(Array.isArray(pkgs.data) ? pkgs.data : []);
        setOrders(Array.isArray(myOrders.data) ? myOrders.data : []);
      })
      .catch((err) => window.__appPopup?.('Lỗi tải thông tin gói: ' + (err.response?.data?.message || err.message)))
      .finally(() => setLoading(false));

    if (isStaff) {
      membershipApi.getPendingOrders()
        .then(res => setPendingOrders(Array.isArray(res.data) ? res.data : []))
        .catch(() => setPendingOrders([]));
    }
  }, [currentUser, isStaff]);

  /** Tải lại dữ liệu kèm spinner (dùng từ sự kiện người dùng, không dùng trong effect). */
  const refresh = () => {
    setLoading(true);
    loadAll();
  };

  useEffect(() => { loadAll(); }, [loadAll]);

  // Mở lại đơn khi quay về từ PayOS (?orderId=...) hoặc bấm thông báo gói thành viên
  useEffect(() => {
    const orderId = searchParams.get('orderId');
    if (!orderId || !currentUser) return;
    membershipApi.getOrder(orderId)
      .then(res => {
        const order = res.data;
        setActiveOrder(order);
        // Mở đúng tab nền: quản trị → "Chờ xác nhận", người mua → "Đơn của tôi"
        setTab(isStaff ? 'pending' : 'orders');
        if (order?.status === 'PAID') {
          window.__appPopup?.('Gói của bạn đã được kích hoạt. Cảm ơn bạn!', 'success');
        }
        loadAll();
      })
      .catch(() => { /* bỏ qua: đơn có thể không tồn tại */ });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, currentUser]);

  const handleBuy = async (pkg) => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await membershipApi.createOrder(pkg.code);
      setActiveOrder(res.data);
      setClaimNote('');
      refresh();
    } catch (err) {
      window.__appPopup?.('Lỗi: ' + (err.response?.data?.message || err.response?.data?.error || err.message));
    } finally {
      setBusy(false);
    }
  };

  const handleClaim = async () => {
    if (!activeOrder || busy) return;
    setBusy(true);
    try {
      const res = await membershipApi.claimPaid(activeOrder.id, claimNote);
      setActiveOrder(res.data);
      window.__appPopup?.('Đã ghi nhận. Quản trị viên sẽ đối soát và kích hoạt gói cho bạn.', 'success');
      refresh();
    } catch (err) {
      window.__appPopup?.('Lỗi: ' + (err.response?.data?.message || err.response?.data?.error || err.message));
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = async (order) => {
    if (!order || busy) return;
    if (!window.confirm(`Huỷ đơn mua gói ${order.packageLabel} (mã ${order.orderCode})?`)) return;
    setBusy(true);
    try {
      await membershipApi.cancelOrder(order.id);
      window.__appPopup?.('Đã huỷ đơn mua gói.', 'success');
      if (activeOrder?.id === order.id) setActiveOrder(null);
      refresh();
    } catch (err) {
      window.__appPopup?.('Lỗi: ' + (err.response?.data?.message || err.response?.data?.error || err.message));
    } finally {
      setBusy(false);
    }
  };

  const handleConfirm = async (order) => {
    if (!order || busy) return;
    if (!window.confirm(`Xác nhận ĐÃ NHẬN ${vnd(order.amount)} cho đơn #${order.id} của @${order.username}? Gói ${order.packageLabel} sẽ được kích hoạt ngay.`)) return;
    setBusy(true);
    try {
      await membershipApi.confirmOrder(order.id);
      window.__appPopup?.(`Đã kích hoạt gói ${order.packageLabel} cho @${order.username}.`, 'success');
      if (activeOrder?.id === order.id) setActiveOrder(null);
      refresh();
    } catch (err) {
      window.__appPopup?.('Lỗi: ' + (err.response?.data?.message || err.response?.data?.error || err.message));
    } finally {
      setBusy(false);
    }
  };

  if (loadingUser) {
    return <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Đang tải…</div>;
  }

  if (!currentUser) {
    return (
      <div style={{ padding: '40px', maxWidth: '640px', margin: '0 auto' }}>
        <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
          <Logo width={200} height={58} style={{ margin: '0 auto 20px', display: 'flex' }} />
          <h2 style={{ marginBottom: '10px' }}>Gói thành viên ITSharing</h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            Nâng cấp gói Bạc hoặc Vàng để tăng hạn mức giao dịch, dung lượng lưu trữ và được
            duyệt bài tự động. Vui lòng đăng nhập để xem bảng giá và mua gói.
          </p>
          <Link href="/login" className="btn btn-primary" style={{ display: 'inline-block', marginTop: '22px', padding: '12px 24px', textDecoration: 'none' }}>
            Đăng nhập
          </Link>
        </div>
      </div>
    );
  }

  const pendingMine = orders.filter(o => o.status === 'PENDING');
  const paidMine = orders.filter(o => o.status === 'PAID');

  return (
    <div className="fade-in" style={{ padding: '30px', maxWidth: '1180px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '22px' }}>
        <h1 style={{ fontSize: '1.8rem', margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
          💎 Gói thành viên
        </h1>
        <p style={{ color: 'var(--text-secondary)', margin: '6px 0 0' }}>
          Mua gói Bạc / Vàng để mở rộng hạn mức. Thanh toán bằng chuyển khoản (QR VietQR) hoặc cổng PayOS.
        </p>
      </div>

      {/* Gói hiện tại */}
      {summary && (
        <div className="glass-panel" style={{ padding: '22px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', gap: '18px', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Gói hiện tại</div>
            <div className="gradient-text" style={{ fontSize: '1.45rem', fontWeight: 700 }}>
              {summary.packageDisplayName || summary.packageLabel}
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '6px' }}>
              Hạn mức: {vnd(summary.limits?.maxTransactionValue)}/giao dịch ·{' '}
              {summary.limits?.tradePostsPerMonth} bài giao dịch/tháng · Duyệt bài:{' '}
              <strong>{summary.moderationLabel}</strong>
            </div>
            {summary.expiresAt && (
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px' }}>
                Hết hạn: <strong>{new Date(summary.expiresAt).toLocaleDateString('vi-VN')}</strong>
              </div>
            )}
          </div>
          <div style={{ textAlign: 'right', minWidth: '200px' }}>
            {summary.expired && (
              <span className="badge badge-danger" style={{ display: 'inline-block', padding: '4px 10px', borderRadius: '8px', fontSize: '0.75rem' }}>
                Gói trả phí đã hết hạn
              </span>
            )}
            {summary.unlimited && (
              <span className="badge" style={{ display: 'inline-block', padding: '4px 10px', borderRadius: '8px', fontSize: '0.75rem', background: 'rgba(99,102,241,0.15)', color: 'var(--primary)' }}>
                Tài khoản quản trị — không giới hạn
              </span>
            )}
            <div style={{ marginTop: '10px' }}>
              <Link href="/user" style={{ color: 'var(--primary)', fontSize: '0.82rem', fontWeight: 600 }}>
                Xem mức sử dụng chi tiết →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '18px', flexWrap: 'wrap' }}>
        <button className={`btn btn-sm ${tab === 'packages' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('packages')}>
          🛒 Mua gói
        </button>
        <button className={`btn btn-sm ${tab === 'orders' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('orders')}>
          🧾 Đơn của tôi ({orders.length})
        </button>
        {isStaff && (
          <button className={`btn btn-sm ${tab === 'pending' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('pending')}>
            ⏳ Chờ xác nhận ({pendingOrders.length})
          </button>
        )}
      </div>

      {loading && <div style={{ color: 'var(--text-secondary)', padding: '18px 4px' }}>Đang tải…</div>}

      {/* ─── Tab mua gói ─── */}
      {!loading && tab === 'packages' && (
        <>
          {isStaff ? (
            <div className="glass-panel" style={{ padding: '22px', color: 'var(--text-secondary)' }}>
              Tài khoản quản trị (ADMIN/MODERATOR) đã dùng toàn bộ quyền lợi của gói Vàng nên không cần mua gói.
              Bạn có thể xác nhận thanh toán cho người dùng ở tab <strong>Chờ xác nhận</strong>.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '18px' }}>
              {packages.filter(p => p.paid).map(pkg => {
                const isCurrent = pkg.code === summary?.packageCode;
                const pendingForThis = pendingMine.find(o => o.packageCode === pkg.code);
                return (
                  <div key={pkg.code} className="glass-panel" style={{
                    padding: '24px',
                    border: isCurrent ? '1px solid var(--primary)' : '1px solid var(--border-subtle)',
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{pkg.displayName}</div>
                        <div style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '1.15rem', marginTop: '4px' }}>
                          {pkg.priceLabel}
                        </div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{pkg.durationLabel}</div>
                      </div>
                      {isCurrent && (
                        <span className="badge badge-primary" style={{ padding: '4px 10px', borderRadius: '8px', fontSize: '0.72rem' }}>
                          Gói bạn đang dùng
                        </span>
                      )}
                    </div>

                    <ul style={{ margin: '16px 0 0', paddingLeft: '18px', fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: 1.9 }}>
                      <li>Giao dịch tối đa: {vnd(pkg.maxTransactionValue)}</li>
                      <li>Tổng giá trị/tháng: {vnd(pkg.monthlyTransactionValue)}</li>
                      <li>Giao dịch đang thực hiện: {pkg.activeTransactions}</li>
                      <li>Bài giao dịch/tháng: {pkg.tradePostsPerMonth}</li>
                      <li>Bài diễn đàn/tháng: {pkg.forumPostsPerMonth}</li>
                      <li><strong>{pkg.moderationLabel}</strong> duyệt bài</li>
                      <li>Tệp tối đa: {pkg.maxFileSizeLabel}</li>
                      <li>Storage: {pkg.totalStorageLabel} · Download: {pkg.downloadPerMonthLabel}</li>
                      <li>Hỗ trợ: {pkg.supportLevel}</li>
                    </ul>

                    <div style={{ display: 'flex', gap: '8px', marginTop: '18px', flexWrap: 'wrap' }}>
                      <button
                        className="btn btn-primary"
                        disabled={busy}
                        onClick={() => (pendingForThis ? setActiveOrder(pendingForThis) : handleBuy(pkg))}
                      >
                        {pendingForThis
                          ? '⏳ Tiếp tục thanh toán'
                          : (isCurrent ? '🔄 Gia hạn gói' : '💳 Mua gói này')}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="glass-panel" style={{ padding: '18px 22px', marginTop: '18px', color: 'var(--text-secondary)', fontSize: '0.83rem', lineHeight: 1.7 }}>
            <strong>Cách thanh toán:</strong> bấm “Mua gói này” → hệ thống tạo đơn kèm mã QR (hoặc link PayOS).
            Quét mã / mở link để chuyển khoản đúng số tiền và nội dung, sau đó bấm
            “Tôi đã chuyển khoản”. Quản trị viên đối soát và gói được kích hoạt ngay.
            Thời hạn còn lại của gói cũ (nếu cùng gói) sẽ được <strong>cộng dồn</strong>.
          </div>
        </>
      )}

      {/* ─── Tab đơn của tôi ─── */}
      {!loading && tab === 'orders' && (
        <OrdersTable
          orders={orders}
          emptyText="Bạn chưa có đơn mua gói nào."
          onOpen={setActiveOrder}
          onCancel={handleCancel}
          busy={busy}
        />
      )}

      {/* ─── Tab chờ xác nhận (quản trị) ─── */}
      {!loading && tab === 'pending' && isStaff && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {pendingOrders.length === 0 && (
            <div className="glass-panel" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
              Không có đơn mua gói nào đang chờ xác nhận.
            </div>
          )}
          {pendingOrders.map(order => (
            <div key={order.id} className="glass-panel" style={{ padding: '18px 20px', display: 'flex', justifyContent: 'space-between', gap: '14px', flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700 }}>
                  @{order.username} · {order.packageDisplayName} · {vnd(order.amount)}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  Mã đơn <code>{order.orderCode}</code> · Tạo lúc {formatDateTime(order.createdAt)}
                  {order.claimedByBuyer && (
                    <span style={{ color: '#22c55e', marginLeft: '8px' }}>
                      ✅ Người mua báo đã chuyển khoản lúc {formatDateTime(order.claimedAt)}
                    </span>
                  )}
                </div>
                {order.claimNote && (
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Ghi chú: {order.claimNote}
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                {order.qrImageUrl && (
                  <button className="btn btn-sm btn-outline" onClick={() => setActiveOrder(order)}>Xem QR</button>
                )}
                <button className="btn btn-sm btn-primary" disabled={busy} onClick={() => handleConfirm(order)}>
                  ✔ Xác nhận đã nhận tiền
                </button>
                <button className="btn btn-sm btn-outline" disabled={busy} onClick={() => handleCancel(order)}>
                  Huỷ
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─── Thống kê nhanh ─── */}
      {!loading && (
        <div style={{ marginTop: '22px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          Đã mua thành công: <strong>{paidMine.length}</strong> đơn · Đang chờ thanh toán:{' '}
          <strong>{pendingMine.length}</strong> đơn
        </div>
      )}

      {/* ─── Modal thanh toán ─── */}
      {activeOrder && (
        <div
          onClick={() => setActiveOrder(null)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', zIndex: 200 }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-panel fade-in"
            style={{ width: '100%', maxWidth: '520px', padding: '26px', maxHeight: '90vh', overflowY: 'auto', background: 'var(--bg-surface)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '1.15rem' }}>Thanh toán gói {activeOrder.packageDisplayName}</h3>
              <button className="btn btn-sm btn-outline" onClick={() => setActiveOrder(null)}>✕</button>
            </div>

            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '14px' }}>
              Số tiền: <strong style={{ color: 'var(--primary)', fontSize: '1.05rem' }}>{activeOrder.amountLabel}</strong>
              {' · '}Mã đơn: <code>{activeOrder.orderCode}</code>
              {' · '}Trạng thái: <strong>{activeOrder.statusLabel}</strong>
            </div>

            {activeOrder.status === 'PAID' ? (
              <div style={{ background: 'var(--success-glow)', border: '1px solid rgba(34,197,94,0.35)', borderRadius: '10px', padding: '14px', color: '#86efac', fontSize: '0.88rem' }}>
                🎉 Đơn đã được thanh toán và gói của bạn đã được kích hoạt. Cảm ơn bạn!
                {activeOrder.paidAt && <div style={{ marginTop: '4px' }}>Lúc: {formatDateTime(activeOrder.paidAt)}</div>}
              </div>
            ) : activeOrder.status !== 'PENDING' ? (
              <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '10px', padding: '14px', color: '#fca5a5', fontSize: '0.88rem' }}>
                Đơn này không còn hiệu lực ({activeOrder.statusLabel}). Hãy tạo đơn mới.
              </div>
            ) : (
              <>
                {activeOrder.qrImageUrl && (
                  <div style={{ textAlign: 'center', marginBottom: '14px' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activeOrder.qrImageUrl}
                      alt="Mã QR thanh toán"
                      style={{ width: '260px', maxWidth: '100%', background: '#fff', borderRadius: '12px', padding: '8px' }}
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                      Quét mã bằng ứng dụng ngân hàng để chuyển khoản
                    </div>
                  </div>
                )}

                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.9, background: 'rgba(255,255,255,0.03)', borderRadius: '10px', padding: '12px 14px' }}>
                  <div>Ngân hàng: <strong>{activeOrder.bankCode || activeOrder.bankBin || '—'}</strong></div>
                  <div>Số tài khoản: <strong>{activeOrder.accountNumber || '—'}</strong></div>
                  {activeOrder.accountName && <div>Chủ tài khoản: <strong>{activeOrder.accountName}</strong></div>}
                  <div>Nội dung: <strong>{activeOrder.content}</strong></div>
                </div>

                {activeOrder.checkoutUrl && (
                  <a
                    href={activeOrder.checkoutUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-outline btn-sm"
                    style={{ display: 'block', textAlign: 'center', marginTop: '12px', textDecoration: 'none' }}
                  >
                    🔗 Mở trang thanh toán PayOS
                  </a>
                )}

                {activeOrder.claimedByBuyer ? (
                  <div style={{ marginTop: '16px', background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '10px', padding: '12px 14px', color: '#86efac', fontSize: '0.85rem' }}>
                    ✅ Đã ghi nhận bạn chuyển khoản lúc {formatDateTime(activeOrder.claimedAt)}.
                    Vui lòng chờ quản trị viên đối soát — gói sẽ được kích hoạt ngay sau khi xác nhận.
                  </div>
                ) : (
                  <>
                    <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '16px 0 6px' }}>
                      Ghi chú (tuỳ chọn — ví dụ số bút toán / thời gian chuyển)
                    </label>
                    <input
                      value={claimNote}
                      onChange={(e) => setClaimNote(e.target.value)}
                      placeholder="VD: đã chuyển lúc 20:15, mã GD 123456"
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)' }}
                    />
                    <button className="btn btn-primary" style={{ width: '100%', marginTop: '14px' }} disabled={busy} onClick={handleClaim}>
                      {busy ? 'Đang gửi…' : '✅ Tôi đã chuyển khoản'}
                    </button>
                  </>
                )}
              </>
            )}

            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '16px' }}>
              {activeOrder.status === 'PENDING' && (
                <button className="btn btn-sm btn-outline" disabled={busy} onClick={() => handleCancel(activeOrder)}>
                  Huỷ đơn
                </button>
              )}
              {isStaff && activeOrder.status === 'PENDING' && (
                <button className="btn btn-sm btn-primary" disabled={busy} onClick={() => handleConfirm(activeOrder)}>
                  ✔ Xác nhận đã nhận tiền
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Bảng danh sách đơn mua gói */
function OrdersTable({ orders, emptyText, onOpen, onCancel, busy }) {
  if (!orders.length) {
    return (
      <div className="glass-panel" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
        {emptyText}
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {orders.map(order => {
        const meta = STATUS_META[order.status] || STATUS_META.CANCELLED;
        return (
          <div key={order.id} className="glass-panel" style={{ padding: '16px 18px', display: 'flex', justifyContent: 'space-between', gap: '14px', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 700, display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                {order.packageDisplayName}
                <span style={{ background: meta.bg, color: meta.color, padding: '2px 8px', borderRadius: '6px', fontSize: '0.72rem', fontWeight: 600 }}>
                  {order.statusLabel}
                </span>
                {order.claimedByBuyer && order.status === 'PENDING' && (
                  <span style={{ fontSize: '0.72rem', color: '#22c55e' }}>đã báo chuyển khoản</span>
                )}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                {order.amountLabel} · {order.durationLabel} · Mã đơn <code>{order.orderCode}</code> · {formatDateTime(order.createdAt)}
              </div>
              {order.status === 'PAID' && (
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                  Kích hoạt lúc {formatDateTime(order.paidAt)}{order.confirmedBy ? ` · xác nhận bởi ${order.confirmedBy}` : ''}
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn btn-sm btn-outline" onClick={() => onOpen(order)}>Chi tiết</button>
              {order.status === 'PENDING' && (
                <button className="btn btn-sm btn-outline" disabled={busy} onClick={() => onCancel(order)}>Huỷ</button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
