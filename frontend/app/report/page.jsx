'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import AppShell, { useAppShell } from '../AppShell';
import { reportsApi, sanctionsApi } from '../../src/api';

const TYPE_LABELS = {
  TRADE: { label: 'Giao dịch', color: '#f97316' },
  TRADE_POST: { label: 'Bài đăng', color: '#06b6d4' },
  MESSAGE: { label: 'Tin nhắn', color: '#a855f7' },
  FORUM_POST: { label: 'Bài viết diễn đàn', color: '#10b981' },
  COMMENT: { label: 'Bình luận', color: '#f59e0b' },
};

const STATUS_LABELS = {
  PENDING: { label: 'Chờ xử lý', color: 'var(--warning)' },
  RESOLVED: { label: 'Đã xử lý', color: 'var(--success)' },
  REJECTED: { label: 'Đã từ chối', color: 'var(--error)' },
};

const FILTERS = [
  { key: 'PENDING', label: 'Chờ xử lý' },
  { key: '', label: 'Tất cả' },
  { key: 'RESOLVED', label: 'Đã xử lý' },
  { key: 'REJECTED', label: 'Đã từ chối' },
];

const SANCTION_OPTIONS = [
  { key: 'WARNING', label: 'Cảnh cáo' },
  { key: 'BAN_TRADE_POST', label: 'Cấm đăng bài trao đổi' },
  { key: 'BAN_MESSAGE', label: 'Cấm gửi tin nhắn' },
  { key: 'BAN_FORUM_POST', label: 'Cấm đăng bài diễn đàn' },
  { key: 'BAN_COMMENT', label: 'Cấm bình luận' },
  { key: 'TEMP_LOCK', label: 'Khóa tài khoản tạm thời 7 ngày' },
  { key: 'DISABLE_ACCOUNT', label: 'Vô hiệu hóa tài khoản' },
];

export default function ReportPage() {
  return (
    <AppShell>
      <ReportManagement />
    </AppShell>
  );
}

function ReportManagement() {
  const { currentUser, loadingUser } = useAppShell();
  const isStaff = currentUser?.roles?.includes('ADMIN') || currentUser?.roles?.includes('MODERATOR');

  const [filter, setFilter] = useState('PENDING');
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [handlingId, setHandlingId] = useState(null);
  const [resolveReport, setResolveReport] = useState(null);
  const [sanctionType, setSanctionType] = useState('');
  const [sanctionReason, setSanctionReason] = useState('');

  const fetchReports = (status) => {
    setLoading(true);
    reportsApi.getAll(status || undefined)
      .then(res => setReports(res.data || []))
      .catch(() => setReports([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (isStaff) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchReports(filter);
    }
  }, [filter, isStaff]);

  const performHandle = (report, status) => {
    setHandlingId(report.id);
    reportsApi.handle(report.id, { status })
      .then(() => {
        window.__appPopup(status === 'RESOLVED'
          ? `Đã xử lý báo cáo #${report.id}`
          : `Đã từ chối báo cáo #${report.id}`, 'success');
        fetchReports(filter);
      })
      .catch(() => {})
      .finally(() => setHandlingId(null));
  };

  const handleStatus = (report, status) => {
    // Khi "Đã xử lý" một báo cáo có xác định được người vi phạm → mở hộp thoại chọn xử phạt
    if (status === 'RESOLVED') {
      if (report.targetUsername) {
        setResolveReport(report);
        setSanctionType('');
        setSanctionReason('');
      } else {
        performHandle(report, 'RESOLVED');
      }
      return;
    }
    if (!window.confirm(`Từ chối báo cáo #${report.id}?`)) return;
    performHandle(report, 'REJECTED');
  };

  const submitResolve = async () => {
    const report = resolveReport;
    if (!report) return;
    setHandlingId(report.id);
    try {
      if (sanctionType) {
        await sanctionsApi.apply({
          username: report.targetUsername,
          type: sanctionType,
          reason: sanctionReason.trim() || null,
        });
      }
      await reportsApi.handle(report.id, { status: 'RESOLVED' });
      window.__appPopup(sanctionType
        ? `Đã xử phạt @${report.targetUsername} và xử lý báo cáo #${report.id}`
        : `Đã xử lý báo cáo #${report.id}`, 'success');
      setResolveReport(null);
      setSanctionType('');
      setSanctionReason('');
      fetchReports(filter);
    } catch (err) {
      // Lỗi đã được interceptor hiển thị qua popup
    } finally {
      setHandlingId(null);
    }
  };

  // Form tạo xử phạt trực tiếp trên trang báo cáo
  const [showApply, setShowApply] = useState(false);
  const [createUsername, setCreateUsername] = useState('');
  const [createType, setCreateType] = useState('');
  const [createReason, setCreateReason] = useState('');
  const [creating, setCreating] = useState(false);

  const openApplyFor = (report) => {
    setCreateUsername(report.targetUsername || '');
    setCreateType('');
    setCreateReason('');
    setShowApply(true);
  };

  const handleCreateSanction = (e) => {
    e.preventDefault();
    if (!createUsername.trim()) {
      window.__appPopup('Vui lòng nhập tên người dùng cần xử phạt', 'error');
      return;
    }
    if (!createType) {
      window.__appPopup('Vui lòng chọn hình thức xử phạt', 'error');
      return;
    }
    const typeLabel = SANCTION_OPTIONS.find(o => o.key === createType)?.label || createType;
    if (!window.confirm(`Xác nhận áp dụng "${typeLabel}" cho @${createUsername.trim()}?`)) return;
    setCreating(true);
    sanctionsApi.apply({
      username: createUsername.trim(),
      type: createType,
      reason: createReason.trim() || null,
    })
      .then(() => {
        window.__appPopup(`Đã áp dụng xử phạt cho @${createUsername.trim()}`, 'success');
        setCreateUsername('');
        setCreateType('');
        setCreateReason('');
        setShowApply(false);
      })
      .catch(() => {})
      .finally(() => setCreating(false));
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ color: 'var(--error)' }}>🚩</span> Xử lý báo cáo
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '6px 0 0 0' }}>
            Kiểm duyệt nội dung bị thành viên tố cáo (bài đăng, giao dịch, tin nhắn, bài viết diễn đàn, bình luận).
          </p>
        </div>
        <button
          className="btn btn-outline"
          onClick={() => setShowApply(!showApply)}
          style={{ padding: '8px 14px', fontSize: '0.85rem' }}
        >
          {showApply ? '✕ Đóng' : '➕ Áp dụng xử phạt'}
        </button>
      </div>

      {showApply && (
        <div className="glass-panel" style={{ padding: '20px 22px', marginBottom: '20px' }}>
          <h3 style={{ margin: '0 0 14px', fontSize: '1rem' }}>Áp dụng xử phạt cho người dùng</h3>
          <form onSubmit={handleCreateSanction} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Tên người dùng <span style={{ color: 'var(--error)' }}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="vd: member3"
                  value={createUsername}
                  onChange={(e) => setCreateUsername(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border-light)', background: 'rgba(255,255,255,0.04)', color: 'var(--text-primary)', fontSize: '0.9rem', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Hình thức xử phạt <span style={{ color: 'var(--error)' }}>*</span>
                </label>
                <select
                  value={createType}
                  onChange={(e) => setCreateType(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border-light)', background: 'rgba(255,255,255,0.04)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
                >
                  <option value="">-- Chọn hình thức --</option>
                  {SANCTION_OPTIONS.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
                </select>
              </div>
            </div>
            <textarea
              value={createReason}
              onChange={(e) => setCreateReason(e.target.value)}
              rows={2}
              maxLength={500}
              placeholder="Lý do xử phạt (không bắt buộc)..."
              style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border-light)', background: 'rgba(255,255,255,0.04)', color: 'var(--text-primary)', fontSize: '0.9rem', resize: 'vertical', boxSizing: 'border-box', fontFamily: 'inherit' }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" className="btn btn-outline" onClick={() => setShowApply(false)}>Hủy</button>
              <button type="submit" className="btn btn-primary" disabled={creating}>
                {creating ? 'Đang áp dụng...' : 'Áp dụng xử phạt'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Bộ lọc trạng thái */}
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
      ) : reports.length === 0 ? (
        <div className="glass-panel" style={{ padding: '50px', textAlign: 'center', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>✅</div>
          Không có báo cáo nào trong danh sách này.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {reports.map((report) => {
            const type = TYPE_LABELS[report.contentType] || { label: report.contentType, color: '#94a3b8' };
            const st = STATUS_LABELS[report.status] || { label: report.status, color: 'var(--text-muted)' };
            return (
              <div key={report.id} className="glass-panel" style={{ padding: '18px 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: '700', color: 'var(--text-secondary)' }}>#{report.id}</span>
                    <span className="badge" style={{ background: `${type.color}22`, color: type.color }}>
                      {type.label}
                    </span>
                    <span className="badge" style={{ background: `${st.color}22`, color: st.color }}>
                      {st.label}
                    </span>
                    {report.targetUrl && (
                      <Link
                        href={report.targetUrl}
                        target="_blank"
                        style={{ fontSize: '0.8rem', color: 'var(--primary)', textDecoration: 'none' }}
                      >
                        ↗ Xem nội dung
                      </Link>
                    )}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'right' }}>
                    <div>Bởi <strong style={{ color: 'var(--text-secondary)' }}>@{report.reporterUsername}</strong></div>
                    <div>{report.createdAt ? new Date(report.createdAt).toLocaleString('vi-VN') : ''}</div>
                  </div>
                </div>

                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '12px', marginBottom: '10px', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                  {report.contentSnapshot || '(Không có trích đoạn nội dung)'}
                </div>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '4px' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Lý do:</span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--warning)' }}>{report.reason}</span>
                </div>
                {report.note && (
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                    📝 {report.note}
                  </div>
                )}
                {report.targetUsername && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                    Người vi phạm: <strong style={{ color: 'var(--error)' }}>@{report.targetUsername}</strong>
                  </div>
                )}
                {report.handledByUsername && report.resolvedAt && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                    Xử lý bởi <strong style={{ color: 'var(--text-secondary)' }}>@{report.handledByUsername}</strong> — {new Date(report.resolvedAt).toLocaleString('vi-VN')}
                  </div>
                )}

                {report.status === 'PENDING' && (
                  <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '12px', borderTop: '1px solid var(--border-subtle)', paddingTop: '12px', flexWrap: 'wrap' }}>
                    {report.targetUsername && (
                      <button
                        className="btn btn-outline"
                        disabled={handlingId === report.id}
                        onClick={() => openApplyFor(report)}
                        style={{ padding: '7px 14px', fontSize: '0.85rem', borderColor: 'var(--warning)', color: 'var(--warning)' }}
                      >
                        🛡️ Xử phạt
                      </button>
                    )}
                    <button
                      className="btn btn-primary"
                      disabled={handlingId === report.id}
                      onClick={() => handleStatus(report, 'RESOLVED')}
                      style={{ padding: '7px 14px', fontSize: '0.85rem' }}
                    >
                      {handlingId === report.id ? 'Đang xử lý...' : '✓ Đã xử lý'}
                    </button>
                    <button
                      className="btn btn-outline"
                      disabled={handlingId === report.id}
                      onClick={() => handleStatus(report, 'REJECTED')}
                      style={{ padding: '7px 14px', fontSize: '0.85rem', borderColor: 'var(--error)', color: 'var(--error)' }}
                    >
                      ✕ Từ chối
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {resolveReport && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 3000, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
          onClick={(e) => { if (e.target === e.currentTarget) setResolveReport(null); }}
        >
          <div className="glass-panel-elevated" style={{ width: 'min(520px,100%)', padding: '24px', borderRadius: '14px' }}>
            <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem' }}>Xử lý báo cáo #{resolveReport.id}</h3>
            <p style={{ margin: '0 0 16px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Người vi phạm: <strong style={{ color: 'var(--primary)' }}>@{resolveReport.targetUsername}</strong>
            </p>

            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              Hình thức xử phạt <span style={{ color: 'var(--text-muted)' }}>(tùy chọn)</span>
            </label>
            <select
              value={sanctionType}
              onChange={(e) => setSanctionType(e.target.value)}
              style={{ width: '100%', padding: '9px 12px', marginBottom: '12px', borderRadius: '8px', border: '1px solid var(--border-light)', background: 'rgba(255,255,255,0.04)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
            >
              <option value="">-- Không xử phạt --</option>
              {SANCTION_OPTIONS.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
            </select>

            {sanctionType && (
              <textarea
                value={sanctionReason}
                onChange={(e) => setSanctionReason(e.target.value)}
                rows={2}
                maxLength={500}
                placeholder="Lý do xử phạt (không bắt buộc)..."
                style={{ width: '100%', padding: '9px 12px', marginBottom: '16px', borderRadius: '8px', border: '1px solid var(--border-light)', background: 'rgba(255,255,255,0.04)', color: 'var(--text-primary)', fontSize: '0.9rem', resize: 'vertical', boxSizing: 'border-box', fontFamily: 'inherit' }}
              />
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" className="btn btn-outline" onClick={() => setResolveReport(null)}>Hủy</button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={handlingId === resolveReport.id}
                onClick={submitResolve}
              >
                {handlingId === resolveReport.id ? 'Đang xử lý...' : '✓ Xác nhận đã xử lý'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
