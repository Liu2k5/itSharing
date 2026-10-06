'use client';

import React, { useEffect, useState } from 'react';
import { tasksApi, resourcesApi } from '../../../src/api';

/**
 * SendTaskForm — Form gửi công việc (SEND_TASK).
 *
 * Props:
 *   tradePostId - number (bắt buộc) — ID bài đăng
 *   tradeId     - number (tùy chọn) — ID trade; null nếu chưa có
 *   postInfo    - object (tùy chọn) — thông tin bài đăng để TỰ ĐỘNG ĐIỀN sẵn:
 *                 { price, deadline, minutes }
 *   onSuccess   - function (tùy chọn) — gọi sau khi gửi thành công
 *   onCancel    - function (tùy chọn) — gọi khi hủy
 *   submitLabel - string (tùy chọn) — nhãn nút gửi, mặc định "Gửi"
 */

/** Chuyển Date → giá trị cho input datetime-local theo giờ địa phương (yyyy-MM-ddTHH:mm). */
const toLocalInputValue = (date) => {
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

export default function SendTaskForm({ tradePostId, tradeId, postInfo, onSuccess, onCancel, submitLabel = 'Gửi' }) {
  /**
   * Hạn chót gợi ý lấy từ bài đăng:
   *  1) ưu tiên `deadline` của bài đăng nếu mốc đó còn ở tương lai;
   *  2) nếu không có, dùng `minutes` (thời gian ước lượng) → hiện tại + số phút.
   */
  const suggested = (() => {
    const now = new Date();
    const postDeadline = postInfo?.deadline ? new Date(postInfo.deadline) : null;
    if (postDeadline && !isNaN(postDeadline.getTime()) && postDeadline.getTime() > now.getTime()) {
      return { value: toLocalInputValue(postDeadline), source: 'post', label: postDeadline };
    }
    const minutes = Number(postInfo?.minutes);
    if (minutes > 0) {
      const derived = new Date(now.getTime() + minutes * 60_000);
      return { value: toLocalInputValue(derived), source: 'minutes', minutes, label: derived };
    }
    return null;
  })();

  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState(suggested ? suggested.value : '');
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

  /**
   * Giá trị nhỏ nhất cho input datetime-local: thời điểm HIỆN TẠI theo giờ địa phương
   * (backend cũng chặn hạn chót không được ở quá khứ).
   */
  const minDeadline = (() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  })();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description.trim()) return;
    if (!deadline) {
      setError('Vui lòng chọn hạn chót của công việc.');
      return;
    }
    if (new Date(deadline).getTime() <= Date.now()) {
      setError('Hạn chót của công việc phải ở sau thời gian hiện tại.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      let resourceId = selectedResourceId ? Number(selectedResourceId) : null;
      if (file) {
        const uploadRes = await resourcesApi.upload(file, 'TASK');
        resourceId = uploadRes.data.id;
      }
      await tasksApi.create(tradePostId, tradeId, {
        description: description.trim(),
        deadline: new Date(deadline).toISOString(),
        resource: resourceId ? { id: resourceId } : undefined,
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
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <input type="datetime-local" placeholder="Hạn chót *" value={deadline}
            onChange={e => setDeadline(e.target.value)}
            min={minDeadline}
            title="Hạn chót phải ở sau thời gian hiện tại"
            required
            style={{ ...inputStyle, maxWidth: '180px' }} />
          {suggested && (
            <button
              type="button"
              className="btn btn-sm"
              style={{ background: 'none', color: 'var(--text-muted)', border: '1px solid var(--border-subtle)', fontSize: '0.75rem' }}
              onClick={() => setDeadline(suggested.value)}
              title="Điền lại hạn chót gợi ý từ bài đăng"
            >
              ↺ Dùng hạn chót bài đăng
            </button>
          )}
        </div>
        {suggested && (
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {suggested.source === 'post'
              ? <>💡 Đã tự động điền theo <strong>hạn chót của bài đăng</strong> ({suggested.label.toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })}) — bạn có thể sửa lại.</>
              : <>💡 Bài đăng không có hạn chót — đã điền theo <strong>thời gian ước lượng {suggested.minutes} phút</strong> ({suggested.label.toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })}) — bạn có thể sửa lại.</>}
          </div>
        )}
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
