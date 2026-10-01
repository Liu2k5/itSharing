'use client';

import React, { useEffect, useState } from 'react';
import AppShell, { useAppShell } from '../AppShell';
import { resourcesApi } from '../../src/api';

// Metadata nhóm theo giá trị enum StorageBucket (thứ tự hiển thị)
const BUCKET_META = [
  { bucket: 'OFFER', label: 'Tài nguyên (Resource Offer)', icon: '📦' },
  { bucket: 'TASK', label: 'Công việc (Task)', icon: '📋' },
  { bucket: 'EVIDENCE', label: 'Bằng chứng (Evidence)', icon: '🔎' },
  { bucket: 'FORUM', label: 'Diễn đàn (Forum)', icon: '💬' },
  { bucket: 'PROFILE', label: 'Hồ sơ cá nhân (Profile)', icon: '🖼️' },
  { bucket: 'MESSAGE', label: 'Tệp đính kèm tin nhắn (Message)', icon: '📎' },
  { bucket: 'TRADE_POST', label: 'Ảnh minh họa bài đăng (Trade Post)', icon: '🖼️' },
];

function formatSize(bytes) {
  if (bytes === null || bytes === undefined) return '';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
}

function fileKindIcon(name) {
  const n = (name || '').toLowerCase();
  if (n.endsWith('.png') || n.endsWith('.jpg') || n.endsWith('.jpeg') || n.endsWith('.gif') || n.endsWith('.webp')) return '🖼️';
  if (n.endsWith('.pdf')) return '📕';
  if (n.endsWith('.zip') || n.endsWith('.rar') || n.endsWith('.7z')) return '🗜️';
  if (n.endsWith('.csv') || n.endsWith('.xls') || n.endsWith('.xlsx')) return '📊';
  if (n.endsWith('.mp4') || n.endsWith('.mov') || n.endsWith('.avi')) return '🎬';
  if (n.endsWith('.mp3') || n.endsWith('.wav')) return '🎵';
  return '📄';
}

export default function MyFilesPage() {
  return (
    <AppShell>
      <MyFilesContent />
    </AppShell>
  );
}

function MyFilesContent() {
  const { currentUser } = useAppShell();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const loadFiles = () => {
    resourcesApi.getMine()
      .then(res => {
        setResources(Array.isArray(res.data) ? res.data : []);
        setLoading(false);
      })
      .catch(err => {
        setLoading(false);
        window.__appPopup('Lỗi tải danh sách tệp: ' + (err.response?.data?.message || err.message));
      });
  };

  useEffect(() => {
    if (!currentUser) return;
    loadFiles();
  }, [currentUser]);

  const handleDownload = async (res) => {
    try {
      const response = await resourcesApi.download(res.id);
      const url = URL.createObjectURL(new Blob([response.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = res.name || `resource-${res.id}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      window.__appPopup('Lỗi tải xuống: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleDelete = async (res) => {
    if (!window.confirm(`Xóa tệp "${res.name}"?\nTham chiếu tệp trong các bài đăng/tin nhắn sẽ được gỡ bỏ.`)) return;
    setDeletingId(res.id);
    try {
      await resourcesApi.delete(res.id);
      window.__appPopup('Đã xóa tệp.');
      loadFiles();
    } catch (err) {
      window.__appPopup('Lỗi xóa tệp: ' + (err.response?.data?.message || err.message));
    } finally {
      setDeletingId(null);
    }
  };

  const groups = BUCKET_META
    .map(meta => ({
      ...meta,
      items: resources.filter(r => r.bucket === meta.bucket),
    }))
    .filter(g => g.items.length > 0);

  const totalSize = resources.reduce((sum, r) => sum + (r.size || 0), 0);

  return (
    <div className="fade-in" style={{ padding: '30px', maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.5rem' }}>Nội dung đã tải lên</h1>
          <p style={{ color: 'var(--text-secondary)', margin: '6px 0 0' }}>
            {resources.length} tệp · {formatSize(totalSize)} — được phân nhóm theo loại tài nguyên.
            Khi xóa, tham chiếu của tệp trong các thực thể liên quan sẽ được gỡ bỏ.
          </p>
        </div>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Đang tải…</p>
      ) : groups.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '60px 20px', borderRadius: 16,
          border: '1px dashed var(--border-subtle)', color: 'var(--text-secondary)',
        }}>
          <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>🗂️</div>
          <p style={{ margin: 0 }}>Bạn chưa tải lên tài nguyên nào.</p>
        </div>
      ) : (
        groups.map(group => (
          <section key={group.bucket} style={{ marginBottom: 28 }}>
            <h2 style={{ fontSize: '1rem', margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>{group.icon}</span>
              <span>{group.label}</span>
              <span style={{
                fontSize: '0.75rem', color: 'var(--text-muted)', border: '1px solid var(--border-subtle)',
                borderRadius: 999, padding: '1px 10px', fontWeight: 500,
              }}>
                {group.items.length}
              </span>
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
              {group.items.map(res => (
                <div key={res.id} style={{
                  border: '1px solid var(--border-subtle)', borderRadius: 14,
                  background: 'rgba(255,255,255,0.03)', padding: 14,
                  display: 'flex', flexDirection: 'column', gap: 10,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <span style={{ fontSize: '1.6rem' }}>{fileKindIcon(res.name)}</span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{
                        fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap', fontSize: '0.9rem',
                      }} title={res.name}>
                        {res.name || '(chưa đặt tên)'}
                      </div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                        {formatSize(res.size)} · {formatDate(res.createdAt)}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ flex: 1, textAlign: 'center' }}
                      onClick={() => handleDownload(res)}
                    >
                      Tải xuống
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      disabled={deletingId === res.id}
                      onClick={() => handleDelete(res)}
                    >
                      {deletingId === res.id ? 'Đang xóa…' : 'Xóa'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
