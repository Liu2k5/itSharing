'use client';

import { useEffect, useState } from 'react';
import AppShell, { useAppShell } from '../AppShell';
import { adminNotificationsApi } from '../../src/api';

export default function AdminNotificationPage() {
  return (
    <AppShell>
      <AdminNotificationView />
    </AppShell>
  );
}

function AdminNotificationView() {
  const { currentUser } = useAppShell();
  const [notifications, setNotifications] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [link, setLink] = useState('/');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const canManage = currentUser?.roles?.some(role => role === 'ADMIN' || role === 'MODERATOR');
  const fieldStyle = {
    width: '100%', padding: '12px 14px', borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)',
    color: 'var(--text-primary)', font: 'inherit', outline: 'none',
  };

  const fetchNotifications = () => {
    adminNotificationsApi.getLatest()
      .then(res => setNotifications(res.data || []))
      .catch(err => window.__appPopup(err.response?.data?.message || err.response?.data?.error || 'Lỗi khi tải thông báo quản trị'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchNotifications(); }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await adminNotificationsApi.create({ title, content, link });
      setTitle('');
      setContent('');
      setLink('/');
      fetchNotifications();
      window.__appPopup('Tạo thông báo quản trị thành công.', 'success');
    } catch (err) {
      window.__appPopup(err.response?.data?.message || err.response?.data?.error || 'Lỗi khi tạo thông báo quản trị');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ padding: '30px', maxWidth: '900px', margin: '0 auto' }}>
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.5rem', margin: '0 0 20px' }}>Thông báo quản trị</h1>
        {canManage ? (
          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '14px' }}>
            <input style={fieldStyle} value={title} onChange={event => setTitle(event.target.value)} placeholder="Tiêu đề thông báo" required />
            <textarea style={{ ...fieldStyle, resize: 'vertical' }} value={content} onChange={event => setContent(event.target.value)} placeholder="Nội dung thông báo" rows={4} required />
            <input style={fieldStyle} value={link} onChange={event => setLink(event.target.value)} placeholder="Liên kết, ví dụ: /trade-post/survey" />
            <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Đang đăng...' : 'Đăng thông báo'}</button>
          </form>
        ) : (
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Bạn không có quyền tạo thông báo quản trị.</p>
        )}
      </div>

      <div className="glass-panel" style={{ padding: '24px' }}>
        <h2 style={{ fontSize: '1.2rem', margin: '0 0 16px' }}>Thông báo gần đây</h2>
        {loading ? <p style={{ color: 'var(--text-muted)' }}>Đang tải...</p> : notifications.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>Chưa có thông báo nào.</p> : notifications.map(notification => (
          <article key={notification.id} style={{ padding: '16px 0', borderBottom: '1px solid var(--border-subtle)' }}>
            <h3 style={{ margin: '0 0 6px', fontSize: '1rem' }}>{notification.title}</h3>
            <p style={{ margin: '0 0 8px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{notification.content}</p>
            <small style={{ color: 'var(--text-muted)' }}>{notification.createdAt ? new Date(notification.createdAt).toLocaleString('vi-VN') : ''}</small>
          </article>
        ))}
      </div>
    </div>
  );
}
