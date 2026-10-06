'use client';

import React, { useEffect, useState } from 'react';
import { evidenceApi, resourcesApi } from '../../../src/api';

/**
 * SendEvidenceForm — Form nộp bằng chứng hoàn thành (SEND_EVIDENCE).
 *
 * Props:
 *   tradePostId - number (bắt buộc) — ID bài đăng
 *   tradeId     - number (tùy chọn) — ID trade; null nếu chưa có
 *   onSuccess   - function (tùy chọn) — gọi sau khi nộp thành công
 *   onCancel    - function (tùy chọn) — gọi khi hủy
 *   submitLabel - string (tùy chọn) — nhãn nút gửi, mặc định "Nộp bằng chứng"
 */
export default function SendEvidenceForm({ tradePostId, tradeId = null, onSuccess, onCancel, submitLabel = 'Nộp bằng chứng' }) {
  const [content, setContent] = useState('');
  const [file, setFile] = useState(null);
  const [selectedResourceId, setSelectedResourceId] = useState('');
  const [existingResources, setExistingResources] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    resourcesApi.getMine()
      .then(res => {
        if (active) setExistingResources(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      let resourceId = selectedResourceId ? Number(selectedResourceId) : null;
      if (file) {
        const uploadRes = await resourcesApi.upload(file, 'EVIDENCE');
        resourceId = uploadRes.data.id;
      }
      // EvidenceDto backend chỉ đọc description + resourceId
      await evidenceApi.submit(tradePostId, tradeId ?? null, {
        description: content.trim(),
        resourceId: resourceId ?? undefined,
      });
      onSuccess?.();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = {
    padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--border-light)',
    background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)', fontSize: '0.85rem',
    width: '100%', boxSizing: 'border-box',
  };

  return (
    <form onSubmit={handleSubmit} style={{
      marginTop: '12px', padding: '16px', background: 'rgba(99,102,241,0.05)', borderRadius: '8px',
      border: '1px solid rgba(99,102,241,0.2)'
    }}>
      <div style={{ fontWeight: 600, marginBottom: '12px', fontSize: '0.9rem' }}>📎 Nộp bằng chứng</div>
      {error && <div style={{ fontSize: '0.8rem', color: '#ef4444', marginBottom: '8px' }}>Lỗi: {error}</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <textarea
          rows={3}
          placeholder="Mô tả nội dung bằng chứng hoàn thành *"
          value={content}
          onChange={e => setContent(e.target.value)}
          style={{ ...inputStyle, resize: 'vertical' }}
          required
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <label style={{ padding: '6px 12px', fontSize: '0.8rem', cursor: 'pointer', background: 'rgba(99,102,241,0.1)', color: 'var(--primary)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: '6px' }}>
            {file ? '📎 ' + file.name : '📎 Tải tệp mới'}
            <input type="file" style={{ display: 'none' }} onChange={e => { setFile(e.target.files?.[0] || null); setSelectedResourceId(''); }} />
          </label>
          {file && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', cursor: 'pointer' }} onClick={() => setFile(null)}>✕</span>}
        </div>
        {existingResources.length > 0 && (
          <select
            value={selectedResourceId}
            onChange={e => { setSelectedResourceId(e.target.value); setFile(null); }}
            style={inputStyle}
          >
            <option value="">— Hoặc chọn tệp đã tải lên trước đó —</option>
            {existingResources.map(resource => (
              <option key={resource.id} value={resource.id}>
                #{resource.id} · {resource.name || '(chưa đặt tên)'}{resource.size ? ` · ${Math.max(1, Math.round(resource.size / 1024))} KB` : ''}
              </option>
            ))}
          </select>
        )}
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-sm btn-primary" disabled={submitting}>
            {submitting ? '⏳ Đang gửi...' : submitLabel}
          </button>
          <button type="button" className="btn btn-sm" style={{ background: 'none', color: 'var(--text-muted)', border: '1px solid var(--border-subtle)' }}
            onClick={onCancel} disabled={submitting}>Hủy</button>
        </div>
      </div>
    </form>
  );
}
