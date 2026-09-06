'use client';

import React, { useState, useEffect } from 'react';
import AppShell, { useAppShell } from '../AppShell';
import { sanctionsApi } from '../../src/api';

const TYPE_META = {
  WARNING: { label: 'Cảnh cáo', color: '#f59e0b', desc: 'Ghi nhận vi phạm, không chặn hành động' },
  BAN_TRADE_POST: { label: 'Cấm đăng bài trao đổi', color: '#ef4444', desc: 'Không thể tạo trade post mới' },
  BAN_MESSAGE: { label: 'Cấm gửi tin nhắn', color: '#a855f7', desc: 'Không thể gửi tin nhắn' },
  BAN_FORUM_POST: { label: 'Cấm đăng bài diễn đàn', color: '#06b6d4', desc: 'Không thể tạo bài viết diễn đàn' },
  BAN_COMMENT: { label: 'Cấm bình luận', color: '#10b981', desc: 'Không thể bình luận' },
  TEMP_LOCK: { label: 'Khóa tạm thời 7 ngày', color: '#f97316', desc: 'Chặn đăng nhập & mọi hành động; tự hết hạn sau 7 ngày' },
  DISABLE_ACCOUNT: { label: 'Vô hiệu hóa tài khoản', color: '#b91c1c', desc: 'Chặn vĩnh viễn cho tới khi được gỡ' },
};

const STATUS_META = {
  ACTIVE: { label: 'Đang hiệu lực', color: 'var(--warning)' },
  EXPIRED: { label: 'Đã hết hạn', color: 'var(--text-muted)' },
  REVOKED: { label: 'Đã gỡ bỏ', color: 'var(--success)' },
};

const FILTERS = [
  { key: 'ACTIVE', label: 'Đang hiệu lực' },
  { key: '', label: 'Tất cả' },
  { key: 'REVOKED', label: 'Đã gỡ bỏ' },
  { key: 'EXPIRED', label: 'Đã hết hạn' },
];

export default function SanctionPage() {
  return (
    <AppShell>
      <SanctionManagement />
    </AppShell>
  );
}

function SanctionManagement() {
  const { currentUser, loadingUser } = useAppShell();
  const isStaff = currentUser?.roles?.includes('ADMIN') || currentUser?.roles?.includes('MODERATOR');

  const [filter, setFilter] = useState('ACTIVE');
  const [sanctions, setSanctions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form áp dụng xử phạt
  const [targetUsername, setTargetUsername] = useState('');
  const [sanctionType, setSanctionType] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [revokingId, setRevokingId] = useState(null);

  const fetchSanctions = (status) => {
    setLoading(true);
    sanctionsApi.getAll('', status || undefined)
      .then(res => setSanctions(res.data || []))
      .catch(() => setSanctions([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (isStaff) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchSanctions(filter);
    }
  }, [filter, isStaff]);

  const handleApply = (e) => {
    e.preventDefault();
    if (!targetUsername.trim()) {
      window.__appPopup('Vui lòng nhập tên người dùng cần xử phạt', 'error');
      return;
    }
    if (!sanctionType) {
      window.__appPopup('Vui lòng chọn hình thức xử phạt', 'error');
      return;
    }
    const confirmMsg = `Xác nhận áp dụng "${TYPE_META[sanctionType].label}" cho @${targetUsername.trim()}?`;
    if (!window.confirm(confirmMsg)) return;

    setSubmitting(true);
    sanctionsApi.apply({
      username: targetUsername.trim(),
      type: sanctionType,
      reason: reason.trim() || null,
    })
      .then((res) => {
        window.__appPopup(`Đã áp dụng xử phạt cho @${targetUsername.trim()}`, 'success');
        setTargetUsername('');
        setSanctionType('');
        setReason('');
        fetchSanctions(filter);
      })
      .catch(() => {})
      .finally(() => setSubmitting(false));
  };

  const handleRevoke = (sanction) => {
    if (!window.confirm(`Gỡ bỏ "${TYPE_META[sanction.type]?.label || sanction.type}" cho @${sanction.username}?`)) return;
    setRevokingId(sanction.id);
    sanctionsApi.revoke(sanction.id)
      .then(() => {
        window.__appPopup(`Đã gỡ bỏ xử phạt cho @${sanction.username}`, 'success');
        fetchSanctions(filter);
      })
      .catch(() => {})
      .finally(() => setRevokingId(null));
  };

  if (loadingUser) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh', color: 'var(--text-secondary)' }}>
        <div className="gradient-text" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Đang tải...</div>
      </div>
    );
  }

  if (!currentUser || !isStaff) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
        <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🚫</div>
        <div style={{ fontSize: '1.1rem' }}>Bạn không có quyền truy cập trang này.</div>
      </div>
    );
  }

  return (
    <div className="fade-in" style={{ padding: '30px' }}>
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ fontSize: '1.6rem', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ color: 'var(--error)' }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 9v4"></path><path d="M12 17h.01"></path><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path></svg>
          </span>
          Quản lý xử phạt
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '6px 0 0 0' }}>
          Áp dụng cảnh cáo, cấm đăng nội dung, khóa tài khoản tạm thời hoặc vô hiệu hóa người dùng vi phạm.
        </p>
      </div>

      {/* Form áp dụng xử phạt */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '26px' }}>
        <h3 style={{ margin: '0 0 16px', fontSize: '1.05rem' }}>➕ Áp dụng xử phạt</h3>
        <form onSubmit={handleApply} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Tên người dùng <span style={{ color: 'var(--error)' }}>*</span>
              </label>
              <input
                type="text"
                placeholder="vd: member3"
                value={targetUsername}
                onChange={e => setTargetUsername(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border-light)', background: 'rgba(255,255,255,0.04)', color: 'var(--text-primary)', fontSize: '0.9rem', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Hình thức xử phạt <span style={{ color: 'var(--error)' }}>*</span>
              </label>
              <select
                value={sanctionType}
                onChange={e => setSanctionType(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border-light)', background: 'rgba(255,255,255,0.04)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
              >
                <option value="">-- Chọn hình thức --</option>
                {Object.entries(TYPE_META).map(([key, meta]) => (
                  <option key={key} value={key}>{meta.label}</option>
                ))}
              </select>
            </div>
          </div>

          {sanctionType && (
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '8px 12px' }}>
              ⓘ {TYPE_META[sanctionType].desc}
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              Lý do <span style={{ color: 'var(--text-muted)' }}>(không bắt buộc)</span>
            </label>
            <textarea
              value={reason}
              onChange={e => setReason(e.target.value)}
              rows={2}
              maxLength={500}
              placeholder="Mô tả lý do xử phạt..."
              style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border-light)', background: 'rgba(255,255,255,0.04)', color: 'var(--text-primary)', fontSize: '0.9rem', resize: 'vertical', boxSizing: 'border-box', fontFamily: 'inherit' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Đang áp dụng...' : 'Áp dụng xử phạt'}
            </button>
          </div>
        </form>
      </div>

      {/* Danh sách */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
        {FILTERS.map((f) => (
          <button
            key={f.key || 'ALL'}
            onClick={() => setFilter(f.key)}
            className="btn"
            style={{
              padding: '7px 14px', fontSize: '0.85rem', borderRadius: '8px', cursor: 'pointer',
              background: filter === f.key ? 'var(--primary)' : 'rgba(255,255,255,0.03)',
              color: filter === f.key ? '#fff' : 'var(--text-secondary)',
              border: filter === f.key ? '1px solid var(--primary)' : '1px solid var(--border-subtle)',
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Đang tải...</div>
      ) : sanctions.length === 0 ? (
        <div className="glass-panel" style={{ padding: '50px', textAlign: 'center', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🛡️</div>
          Không có bản ghi xử phạt nào trong danh sách này.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {sanctions.map((s) => {
            const type = TYPE_META[s.type] || { label: s.type, color: '#94a3b8', desc: '' };
            const st = STATUS_META[s.status] || { label: s.status, color: 'var(--text-muted)' };
            return (
              <div key={s.id} className="glass-panel" style={{ padding: '16px 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: '700', color: 'var(--text-secondary)' }}>#{s.id}</span>
                    <strong style={{ color: 'var(--primary)' }}>@{s.username}</strong>
                    <span className="badge" style={{ background: `${type.color}22`, color: type.color }}>{type.label}</span>
                    <span className="badge" style={{ background: `${st.color}22`, color: st.color }}>{st.label}</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'right' }}>
                    <div>Bởi <strong style={{ color: 'var(--text-secondary)' }}>@{s.createdByUsername}</strong></div>
                    <div>{s.createdAt ? new Date(s.createdAt).toLocaleString('vi-VN') : ''}</div>
                  </div>
                </div>

                {s.reason && (
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '8px' }}>
                    📝 {s.reason}
                  </div>
                )}
                {s.expiresAt && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    Hết hạn: {new Date(s.expiresAt).toLocaleString('vi-VN')}
                  </div>
                )}

                {s.status === 'ACTIVE' && (
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px', borderTop: '1px solid var(--border-subtle)', paddingTop: '10px' }}>
                    <button
                      className="btn btn-outline"
                      disabled={revokingId === s.id}
                      onClick={() => handleRevoke(s)}
                      style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                    >
                      {revokingId === s.id ? 'Đang gỡ...' : '↩ Gỡ bỏ'}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
