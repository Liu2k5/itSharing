'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import AppShell from '../AppShell';
import { notificationsApi } from '../../src/api';
import Pagination, { usePagination } from '../Pagination';

export default function NotificationPage() {
  return (
    <AppShell>
      <NotificationView />
    </AppShell>
  );
}

function NotificationView() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageSize, setPageSize] = useState(10);

  const fetchNotifications = () => {
    notificationsApi.getAll()
      .then(res => setNotifications(res.data || []))
      .catch(err => console.error('Lỗi khi tải thông báo:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchNotifications(); }, []);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleMarkRead = (id) => {
    notificationsApi.markRead(id)
      .then(() => setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n)))
      .catch(err => console.error('Lỗi đánh dấu đã đọc:', err));
  };

  const handleMarkAllRead = () => {
    notificationsApi.markAllRead()
      .then(() => setNotifications(prev => prev.map(n => ({ ...n, isRead: true }))))
      .catch(err => console.error('Lỗi đánh dấu tất cả đã đọc:', err));
  };

  const formatTime = (iso) => {
    if (!iso) return '';
    return new Date(iso).toLocaleString('vi-VN');
  };

  // Phân trang phía client: thông báo đã được tải toàn bộ rồi mới chia trang.
  const {
    page, setPage, pageCount, pageItems, total, from, to,
  } = usePagination(notifications, pageSize);

  return (
    <div style={{ padding: '30px', maxWidth: '800px', margin: '0 auto' }}>
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '8px' }}>
          <h1 style={{ fontSize: '1.5rem', margin: 0 }}>
            🔔 Thông báo {unreadCount > 0 && <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>({unreadCount} chưa đọc)</span>}
          </h1>
          {unreadCount > 0 && (
            <button className="btn btn-sm btn-primary" onClick={handleMarkAllRead}>Đánh dấu tất cả đã đọc</button>
          )}
        </div>

        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Đang tải...</div>
        ) : notifications.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Không có thông báo nào.</div>
        ) : (
          <div>
            {pageItems.map((notif) => (
              <div key={notif.id} className={`notif-item ${notif.isRead ? 'read' : 'unread'}`} style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-subtle)' }}>
                <div className="notif-title-row">
                  <span className="notif-title" style={{ color: notif.isRead ? 'var(--text-secondary)' : 'var(--text-primary)' }}>
                    {notif.content}
                  </span>
                  <span className="notif-time">{formatTime(notif.createdAt)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', gap: '8px', flexWrap: 'wrap' }}>
                  <Link href={notif.relatedId ? `/trade-post/detail?id=${notif.relatedId}` : (notif.url || '/')} style={{ fontSize: '0.8rem', color: 'var(--primary)', textDecoration: 'none' }}>
                    Xem chi tiết →
                  </Link>
                  {!notif.isRead && (
                    <button className="btn btn-outline btn-sm" style={{ fontSize: '0.7rem' }} onClick={() => handleMarkRead(notif.id)}>
                      Đánh dấu đã đọc
                    </button>
                  )}
                </div>
              </div>
            ))}

            {/* Phân trang */}
            <Pagination
              page={page}
              pageCount={pageCount}
              total={total}
              from={from}
              to={to}
              onChange={setPage}
              pageSize={pageSize}
              onPageSizeChange={(size) => { setPageSize(size); setPage(1); }}
              itemLabel="thông báo"
            />
          </div>
        )}
      </div>
    </div>
  );
}
