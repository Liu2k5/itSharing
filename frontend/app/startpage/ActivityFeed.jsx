'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { adminNotificationsApi } from '../../src/api';

/** Panel "Hoạt động Mới nhất": nguồn cấp thông báo quản trị (giống trang chủ Member). */
export default function ActivityFeed({ header = 'Hoạt động Mới nhất', emptyText = 'Chưa có thông báo mới.' }) {
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    adminNotificationsApi.getLatest()
      .then(res => setActivities(res.data || []))
      .catch(() => setActivities([]));
  }, []);

  return (
    <>
      <h3 style={{ fontSize: '1.4rem', marginBottom: '20px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px' }}>
        {header}
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {activities.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>{emptyText}</p>
        ) : activities.map((act) => (
          <div key={act.id} style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
            <div style={{
              background: 'var(--bg-surface-elevated)',
              border: '1px solid var(--border-light)',
              padding: '10px',
              borderRadius: '10px',
              display: 'flex',
              color: 'var(--primary)',
              boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
            }}>
              <span style={{ fontSize: '1.1rem' }}>📢</span>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.9rem', marginBottom: '4px' }}>
                <strong style={{ color: 'var(--text-primary)' }}>Quản trị viên</strong>{' '}
                <span style={{ color: 'var(--text-secondary)' }}>đã đăng thông báo mới</span>
              </div>
              <div
                style={{
                  fontSize: '0.95rem',
                  fontWeight: 600,
                  color: 'var(--primary)',
                  cursor: 'pointer',
                  display: 'inline-block',
                  transition: 'var(--transition-fast)'
                }}
                onMouseOver={(e) => e.target.style.color = 'var(--secondary)'}
                onMouseOut={(e) => e.target.style.color = 'var(--primary)'}
              >
                <Link href={act.link || '/'}>{act.title}</Link>
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.5, marginTop: '4px' }}>{act.content}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                {act.createdAt ? new Date(act.createdAt).toLocaleString('vi-VN') : ''}
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
