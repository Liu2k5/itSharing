'use client';

import React, { useState, useEffect } from 'react';
import AppShell from '../AppShell';
import { fileStorageApi } from '../../src/api';

const BUCKET_LABELS = {
  OFFER: '📦 Tài nguyên (Resource Offer)',
  TASK: '📋 Công việc (Task)',
  EVIDENCE: '📎 Bằng chứng (Evidence)',
  FORUM: '💬 Diễn đàn (Forum)',
  PROFILE: '🖼️ Hồ sơ cá nhân (Profile)',
  MESSAGE: '✉️ Tệp tin nhắn (Message)',
};

/** Rút thông điệp lỗi thân thiện từ axios error */
const errorMessage = (err) => {
  const status = err?.response?.status;
  const msg = err?.response?.data?.message || err?.response?.data?.error || err?.message;
  if (status === 401) {
    return 'Bạn cần đăng nhập bằng tài khoản có quyền quản lý tệp (401).';
  }
  if (status === 403) {
    return 'Tài khoản của bạn không có quyền quản lý tệp (403).';
  }
  return msg || 'Lỗi không xác định';
};

export default function FileStoragePage() {
  return (
    <AppShell>
      <FileStorageContent />
    </AppShell>
  );
}

function FileStorageContent() {
  const [buckets, setBuckets] = useState([]);
  const [selectedBucket, setSelectedBucket] = useState(null);
  const [objects, setObjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState(null);

  // Lấy danh sách bucket khi load trang.
  // Dùng fileStorageApi (axios) thay cho fetch() để interceptor gắn JWT token —
  // fetch() trực tiếp không có header Authorization nên bị trả về HTTP 401.
  useEffect(() => {
    fileStorageApi.getBuckets()
      .then(res => {
        if (Array.isArray(res.data)) setBuckets(res.data);
        else throw new Error('Định dạng phản hồi không hợp lệ');
      })
      .catch(err => setError('Không thể tải danh sách bucket: ' + errorMessage(err)));
  }, []);

  // Chọn bucket → liệt kê object
  const selectBucket = async (bucketName) => {
    setSelectedBucket(bucketName);
    setLoading(true);
    setError(null);
    try {
      const res = await fileStorageApi.listObjects(bucketName);
      setObjects(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError('Lỗi khi tải danh sách tệp: ' + errorMessage(err));
      setObjects([]);
    } finally {
      setLoading(false);
    }
  };

  // Xóa object
  const handleDelete = async (key) => {
    if (!window.confirm(`Xóa tệp "${key}" khỏi S3? Hành động này không thể hoàn tác.`)) return;
    setDeleting(key);
    try {
      await fileStorageApi.deleteObject(selectedBucket, key);
      setObjects(prev => prev.filter(obj => obj.key !== key));
      if (typeof window !== 'undefined' && typeof window.__appPopup === 'function') {
        window.__appPopup('Đã xóa tệp khỏi S3.', 'success');
      }
    } catch (err) {
      window.__appPopup('Lỗi khi xóa: ' + errorMessage(err));
    } finally {
      setDeleting(null);
    }
  };

  // Format kích thước
  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="file-storage-view fade-in" style={{ padding: '30px' }}>
      {/* Header */}
      <div style={{ marginBottom: '30px' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>🗄️ Quản lý File Storage</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Xem và xóa các tệp đã tải lên S3 / Cloudflare R2.</p>
      </div>

      {/* Danh sách bucket */}
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '24px' }}>
        {buckets.map(b => (
          <button
            key={b.name}
            className={`btn btn-sm ${selectedBucket === b.name ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => selectBucket(b.name)}
            style={{ padding: '8px 16px', fontSize: '0.85rem' }}
          >
            {BUCKET_LABELS[b.name] || b.name}
          </button>
        ))}
      </div>

      {/* Nội dung bucket */}
      {error && (
        <div style={{ padding: '16px', background: 'rgba(239,68,68,0.1)', borderRadius: '8px', color: '#ef4444', marginBottom: '16px', fontSize: '0.9rem' }}>
          ⚠️ {error}
        </div>
      )}

      {loading && (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
          Đang tải danh sách tệp...
        </div>
      )}

      {!loading && !error && selectedBucket && objects.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
          Bucket này không có tệp nào.
        </div>
      )}

      {!loading && objects.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
            Tổng số: <strong>{objects.length}</strong> tệp
          </div>
          {objects.map(obj => (
            <div key={obj.key} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '12px 16px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px',
              border: '1px solid var(--border-subtle)'
            }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  🗄️ {obj.key}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                  {formatSize(obj.size)} — {obj.lastModified ? new Date(obj.lastModified).toLocaleString('vi-VN') : 'N/A'}
                </div>
              </div>
              <button
                style={{
                  marginLeft: '12px', padding: '6px 14px', fontSize: '0.8rem',
                  background: 'rgba(239,68,68,0.15)', color: '#ef4444',
                  border: '1px solid rgba(239,68,68,0.3)', borderRadius: '6px',
                  cursor: deleting === obj.key ? 'wait' : 'pointer',
                  opacity: deleting === obj.key ? 0.6 : 1,
                }}
                onClick={() => handleDelete(obj.key)}
                disabled={deleting !== null}
              >
                {deleting === obj.key ? '⏳ Đang xóa...' : '🗑 Xóa'}
              </button>
            </div>
          ))}
        </div>
      )}

      {!selectedBucket && !loading && (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📁</div>
          <div>Chọn một bucket ở trên để xem danh sách tệp.</div>
        </div>
      )}
    </div>
  );
}
