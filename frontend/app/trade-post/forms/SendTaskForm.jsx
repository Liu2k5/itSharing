'use client';

import React, { useState } from 'react';
import { tasksApi, resourcesApi } from '../../../src/api';

/**
 * SendTaskForm — Form gửi công việc (SEND_TASK).
 *
 * Props:
 *   tradePostId - number (bắt buộc) — ID bài đăng
 *   tradeId     - number (tùy chọn) — ID trade; null nếu chưa có
 *   onSuccess   - function (tùy chọn) — gọi sau khi gửi thành công
 *   onCancel    - function (tùy chọn) — gọi khi hủy
 *   submitLabel - string (tùy chọn) — nhãn nút gửi, mặc định "Gửi"
 */
export default function SendTaskForm({ tradePostId, tradeId = null, onSuccess, onCancel, submitLabel = 'Gửi' }) {
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [deadline, setDeadline] = useState('');
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      let resourceData = null;
      if (file) {
        const uploadRes = await resourcesApi.upload(file, 'TASK');
        resourceData = uploadRes.data;
      }
      await tasksApi.create(tradePostId, {
        description: description.trim(),
        price: price ? Number(price) : undefined,
        deadline: deadline ? new Date(deadline).toISOString() : undefined,
        resource: resourceData ? { id: resourceData.id } : undefined,
      }, tradeId ?? null);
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
      <div style={{ fontWeight: 600, marginBottom: '12px', fontSize: '0.9rem' }}>📤 Gửi công việc</div>
      {error && <div style={{ fontSize: '0.8rem', color: '#ef4444', marginBottom: '8px' }}>Lỗi: {error}</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <textarea
          rows={2}
          placeholder="Mô tả công việc *"
          value={description}
          onChange={e => setDescription(e.target.value)}
          style={{ ...inputStyle, resize: 'vertical' }}
          required
        />
        <div style={{ display: 'flex', gap: '8px' }}>
          <input type="number" placeholder="Giá (Pts)" value={price} onChange={e => setPrice(e.target.value)}
            style={inputStyle} min="0" />
          <input type="date" placeholder="Hạn chót" value={deadline} onChange={e => setDeadline(e.target.value)}
            style={inputStyle} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <label style={{ padding: '6px 12px', fontSize: '0.8rem', cursor: 'pointer', background: 'rgba(99,102,241,0.1)', color: 'var(--primary)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: '6px' }}>
            {file ? '📎 ' + file.name : '📎 Đính kèm tệp'}
            <input type="file" style={{ display: 'none' }} onChange={e => setFile(e.target.files?.[0] || null)} />
          </label>
          {file && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', cursor: 'pointer' }} onClick={() => setFile(null)}>✕</span>}
        </div>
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
