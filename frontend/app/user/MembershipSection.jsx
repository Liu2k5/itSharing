'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { membershipApi } from '../../src/api';

/** Định dạng tiền VND: 1.000.000đ */
const vnd = (amount) => (amount == null ? '—' : String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ');

/** Một dòng "quyền lợi: mức đã dùng / hạn mức" + thanh tiến độ */
function UsageRow({ label, used, limit, usedLabel, limitLabel, ratio }) {
  const pct = limit > 0 ? Math.min(100, Math.round(((ratio ?? used / limit) || 0) * 100)) : 0;
  const danger = pct >= 90;
  return (
    <div style={{ marginBottom: '14px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '5px' }}>
        <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
        <span style={{ color: danger ? 'var(--error)' : 'var(--text-primary)', fontWeight: 600 }}>
          {usedLabel ?? used} / {limitLabel ?? limit}
        </span>
      </div>
      <div style={{ height: '7px', borderRadius: '4px', background: 'rgba(255,255,255,0.07)', overflow: 'hidden' }}>
        <div style={{
          width: `${pct}%`, height: '100%', borderRadius: '4px',
          background: danger ? 'var(--error)' : 'var(--primary)', transition: 'width 0.3s',
        }} />
      </div>
    </div>
  );
}

/**
 * MembershipSection — hiển thị gói người dùng hiện tại (Free / Bạc / Vàng),
 * hạn mức theo bảng giá và mức sử dụng trong tháng, kèm tuỳ chọn nâng cấp.
 */
export default function MembershipSection({ currentUser }) {
  const [summary, setSummary] = useState(null);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([membershipApi.getMyMembership(), membershipApi.getPackages()])
      .then(([me, pkgs]) => {
        if (cancelled) return;
        setSummary(me.data);
        setPackages(Array.isArray(pkgs.data) ? pkgs.data : []);
      })
      .catch(err => { if (!cancelled) setError(err.response?.data?.message || err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [currentUser?.username]);

  if (loading) {
    return <div className="glass-panel" style={{ padding: '28px', color: 'var(--text-secondary)' }}>Đang tải thông tin gói…</div>;
  }
  if (error || !summary) {
    return (
      <div className="glass-panel" style={{ padding: '28px', color: 'var(--error)' }}>
        Không tải được thông tin gói: {error || 'không có dữ liệu'}
      </div>
    );
  }

  const { limits, usage } = summary;
  const cardStyle = { padding: '28px', marginBottom: '20px' };

  return (
    <div className="fade-in">
      {/* Gói hiện tại */}
      <div className="glass-panel" style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Gói hiện tại</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }} className="gradient-text">
              {summary.packageDisplayName || summary.packageLabel}
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '6px' }}>
              Giá: <strong>{summary.priceLabel}</strong> · Thời hạn: <strong>{summary.durationLabel}</strong>
              {summary.expiresAt && (
                <> · Hết hạn: <strong>{new Date(summary.expiresAt).toLocaleDateString('vi-VN')}</strong></>
              )}
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px' }}>
              Hỗ trợ: <strong>{summary.supportLevel}</strong> · Duyệt bài: <strong>{summary.moderationLabel}</strong>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            {summary.expired && (
              <span className="badge" style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', padding: '4px 10px', borderRadius: '8px', fontSize: '0.75rem' }}>
                Gói đã hết hạn — đang áp hạn mức Free
              </span>
            )}
            {summary.unlimited && (
              <span className="badge" style={{ background: 'rgba(99,102,241,0.15)', color: 'var(--primary)', padding: '4px 10px', borderRadius: '8px', fontSize: '0.75rem' }}>
                Tài khoản quản trị — không giới hạn
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Mức sử dụng so với hạn mức */}
      <div className="glass-panel" style={cardStyle}>
        <h3 style={{ margin: '0 0 18px 0', fontSize: '1.05rem' }}>Mức sử dụng tháng này</h3>
        <UsageRow
          label="Bài giao dịch đã đăng" used={usage.tradePostsThisMonth} limit={limits.tradePostsPerMonth} />
        <UsageRow
          label="Bài diễn đàn đã đăng" used={usage.forumPostsThisMonth} limit={limits.forumPostsPerMonth} />
        <UsageRow
          label={`Giao dịch đang thực hiện`} used={usage.activeTransactions} limit={limits.activeTransactions} />
        <UsageRow
          label="Tổng giá trị giao dịch"
          used={usage.monthlyTransactionValue}
          limit={limits.monthlyTransactionValue}
          usedLabel={usage.monthlyTransactionValueLabel}
          limitLabel={vnd(limits.monthlyTransactionValue)} />
        <UsageRow
          label="Dung lượng lưu trữ"
          used={usage.storageUsedMb}
          limit={limits.totalStorageMb}
          usedLabel={usage.storageUsedLabel}
          limitLabel={limits.totalStorageLabel} />
        <UsageRow
          label="Dung lượng tải xuống"
          used={usage.downloadThisMonthMb}
          limit={limits.downloadPerMonthMb}
          usedLabel={usage.downloadThisMonthLabel}
          limitLabel={limits.downloadPerMonthLabel} />

        <div style={{ marginTop: '18px', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
          Hạn mức khác của gói: giá trị tối đa mỗi giao dịch <strong>{vnd(limits.maxTransactionValue)}</strong>,
          tệp tối đa <strong>{limits.maxFileSizeLabel}</strong>.
        </div>
      </div>

      {/* Nâng cấp */}
      <div className="glass-panel" style={cardStyle}>
        <h3 style={{ margin: '0 0 6px 0', fontSize: '1.05rem' }}>Nâng cấp gói</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '0 0 14px 0' }}>
          Mua gói Bạc / Vàng bằng chuyển khoản (QR VietQR) hoặc cổng PayOS — gói được kích hoạt
          ngay sau khi quản trị viên đối soát. Thời hạn gói cũ (nếu cùng gói) sẽ được cộng dồn.
        </p>
        <Link
          href="/membership"
          className="btn btn-primary"
          style={{ display: 'inline-block', textDecoration: 'none', marginBottom: '18px' }}
        >
          💳 Mua / gia hạn gói
        </Link>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
          {packages.map(pkg => {
            const isCurrent = pkg.code === summary.packageCode;
            return (
              <div key={pkg.code} style={{
                padding: '18px', borderRadius: '12px',
                border: isCurrent ? '1px solid var(--primary)' : '1px solid var(--border-subtle)',
                background: isCurrent ? 'rgba(99,102,241,0.06)' : 'rgba(255,255,255,0.02)',
              }}>
                <div style={{ fontWeight: 700, fontSize: '1.05rem', marginBottom: '4px' }}>{pkg.displayName}</div>
                <div style={{ color: 'var(--primary)', fontWeight: 700 }}>{pkg.priceLabel}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginBottom: '10px' }}>{pkg.durationLabel}</div>
                <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                  <li>Giao dịch tối đa: {vnd(pkg.maxTransactionValue)}</li>
                  <li>Tổng/tháng: {vnd(pkg.monthlyTransactionValue)}</li>
                  <li>Giao dịch đang thực hiện: {pkg.activeTransactions}</li>
                  <li>Bài giao dịch/tháng: {pkg.tradePostsPerMonth}</li>
                  <li>Bài diễn đàn/tháng: {pkg.forumPostsPerMonth}</li>
                  <li>{pkg.moderationLabel} duyệt bài</li>
                  <li>Tệp tối đa: {pkg.maxFileSizeLabel}</li>
                  <li>Storage: {pkg.totalStorageLabel} · Download: {pkg.downloadPerMonthLabel}</li>
                  <li>Hỗ trợ: {pkg.supportLevel}</li>
                </ul>
                {isCurrent && (
                  <div style={{ marginTop: '10px', fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600 }}>
                    ⭐ Gói bạn đang dùng
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
