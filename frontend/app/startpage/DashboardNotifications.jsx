'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { adminNotificationsApi, notificationsApi } from '../../src/api';

const sectionHeading = {
  fontSize: '1.4rem',
  marginBottom: '14px',
  borderBottom: '1px solid var(--border-subtle)',
  paddingBottom: '10px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '8px',
};

const sectionTitle = { margin: 0, fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '8px' };

/**
 * Thay cho mục "Hoạt động Mới nhất" trên dashboard:
 *  - Thông báo cá nhân (notification của riêng user)
 *  - Thông báo nhóm Quản trị (admin notifications broadcast)
 */
export default function DashboardNotifications() {
  const router = useRouter();
  const [personal, setPersonal] = useState([]);
  const [adminNotes, setAdminNotes] = useState([]);

  useEffect(() => {
    notificationsApi.getAll()
      .then(res => setPersonal(res.data || []))
      .catch(() => setPersonal([]));
  }, []);

  useEffect(() => {
    adminNotificationsApi.getLatest()
      .then(res => setAdminNotes(res.data || []))
      .catch(() => setAdminNotes([]));
  }, []);

  // Tính đường dẫn mở từ url enum + relatedId (giống chuông thông báo trong AppShell)
  const notifHref = (notif) => {
    const url = notif.url || '';
    if (notif.relatedId) {
      if (url.includes('/forum')) return `/forum/${notif.relatedId}`;
      if (url.includes('/project-tracking')) return `/project-tracking?projectId=${notif.relatedId}`;
      if (url.includes('/project-task')) return `/project-task/${notif.relatedId}`;
      if (url.includes('/conversation')) return `/conversation?id=${notif.relatedId}`;
      if (url.includes('/trade-post')) return `/trade-post/detail?id=${notif.relatedId}`;
      return `/trade-post/detail?id=${notif.relatedId}`;
    }
    return url || '/';
  };

  const openPersonal = (n) => {
    if (!n.isRead) {
      notificationsApi.markRead(n.id).catch(() => {});
      setPersonal(prev => prev.map(x => (x.id === n.id ? { ...x, isRead: true } : x)));
    }
    router.push(notifHref(n));
  };

  const fmt = (iso) => (iso ? new Date(iso).toLocaleString('vi-VN') : '');

  return (
    <>
      {/* ── Thông báo cá nhân ─────────────────────────────── */}
      <div style={{ marginBottom: '28px' }}>
        <h3 style={sectionHeading}>
          <span style={sectionTitle}>🔔 Thông báo cá nhân</span>
          <Link href="/notification" style={{ fontSize: '0.8rem', color: 'var(--primary)', textDecoration: 'none' }}>
            Xem tất cả →
          </Link>
        </h3>
        {personal.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>Chưa có thông báo cá nhân nào.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {personal.slice(0, 6).map((n) => (
              <div key={n.id} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', cursor: 'pointer' }} onClick={() => openPersonal(n)}>
                <div style={{
                  background: 'var(--bg-surface-elevated)',
                  border: '1px solid var(--border-light)',
                  padding: '8px',
                  borderRadius: '10px',
                  color: 'var(--primary)',
                  position: 'relative'
                }}>
                  <span style={{ fontSize: '1rem' }}>🔔</span>
                  {!n.isRead && (
                    <span style={{
                      position: 'absolute', top: -4, right: -4, width: 10, height: 10,
                      borderRadius: '50%', background: 'var(--secondary)', boxShadow: '0 0 0 2px var(--bg-surface)'
                    }} />
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: '0.92rem', color: 'var(--text-primary)', lineHeight: '1.45',
                    fontWeight: n.isRead ? 400 : 600, wordBreak: 'break-word'
                  }}>
                    {n.content}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '3px' }}>{fmt(n.createdAt)}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Thông báo nhóm Quản trị ─────────────────────────── */}
      <div>
        <h3 style={sectionHeading}>
          <span style={sectionTitle}>📢 Thông báo nhóm Quản trị</span>
        </h3>
        {adminNotes.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>Chưa có thông báo mới.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {adminNotes.slice(0, 6).map((act) => (
              <div key={act.id} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <div style={{
                  background: 'var(--bg-surface-elevated)',
                  border: '1px solid var(--border-light)',
                  padding: '8px',
                  borderRadius: '10px',
                  color: 'var(--primary)'
                }}>
                  <span style={{ fontSize: '1rem' }}>📢</span>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.92rem', marginBottom: '3px' }}>
                    <strong style={{ color: 'var(--text-primary)' }}>Quản trị viên</strong>{' '}
                    <span style={{ color: 'var(--text-secondary)' }}>đã đăng thông báo mới</span>
                  </div>
                  <Link
                    href={act.link || '/'}
                    style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--primary)', textDecoration: 'none', wordBreak: 'break-word' }}
                  >
                    {act.title}
                  </Link>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.5, marginTop: '4px' }}>{act.content}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>{fmt(act.createdAt)}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
