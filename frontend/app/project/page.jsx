'use client';

import React, { useState, useEffect } from 'react';
import AppShell, { useAppShell } from '../AppShell';
import { projectsApi } from '../../src/api';
import UserSearchInput from '../UserSearchInput';

const PROJECT_TYPES = ['WEB', 'MOBILE', 'DESKTOP', 'GAME', 'AI', 'OTHER'];
const PROJECT_STATUSES = ['PLANNING', 'ACTIVE', 'PAUSED', 'COMPLETED', 'ARCHIVED'];
const PROJECT_STATUS_META = {
  PLANNING: { label: 'Lên kế hoạch', color: '#f59e0b' },
  ACTIVE: { label: 'Đang hoạt động', color: '#6366f1' },
  PAUSED: { label: 'Tạm dừng', color: '#ef4444' },
  COMPLETED: { label: 'Hoàn thành', color: '#22c55e' },
  ARCHIVED: { label: 'Lưu trữ', color: '#6b7280' },
};

export default function ProjectPage() {
  return (
    <AppShell>
      <ProjectInner />
    </AppShell>
  );
}

function ProjectInner() {
  const { currentUser, loadingUser } = useAppShell();
  return <ProjectView currentUser={currentUser} loadingUser={loadingUser} />;
}

function ProjectView({ currentUser, loadingUser }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [expandedMembers, setExpandedMembers] = useState({}); // { projectId: [members] }
  const [memberInputs, setMemberInputs] = useState({}); // { projectId: 'username' }

  // Form state
  const [form, setForm] = useState({
    name: '', description: '', website: '', type: 'WEB', status: 'PLANNING',
  });

  const fetchProjects = () => {
    setLoading(true);
    projectsApi.getAll()
      .then(res => setProjects(res.data))
      .catch(err => console.error('Lỗi tải dự án:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchProjects(); }, []);

  const resetForm = () => {
    setForm({ name: '', description: '', website: '', type: 'WEB', status: 'PLANNING' });
    setEditId(null);
    setShowForm(false);
  };

  const handleEdit = (p) => {
    setEditId(p.id);
    setForm({ name: p.name || '', description: p.description || '', website: p.website || '', type: p.type || 'WEB', status: p.status || 'PLANNING' });
    setShowForm(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const promise = editId
      ? projectsApi.update(editId, form)
      : projectsApi.create(form);
    promise
      .then(() => {
        fetchProjects();
        resetForm();
        window.__appPopup(editId ? 'Cập nhật dự án thành công.' : 'Tạo dự án thành công.', 'success');
      })
      .catch(err => window.__appPopup('Lỗi: ' + (err.response?.data?.message || err.message)));
  };

  const handleDelete = (id) => {
    projectsApi.delete(id)
      .then(() => {
        setDeleteId(null);
        fetchProjects();
        window.__appPopup('Xóa dự án thành công.', 'success');
      })
      .catch(err => window.__appPopup('Lỗi: ' + (err.response?.data?.message || err.message)));
  };

  const toggleMembers = (projectId) => {
    if (expandedMembers[projectId]) {
      setExpandedMembers(prev => { const n = { ...prev }; delete n[projectId]; return n; });
    } else {
      projectsApi.getMembers(projectId)
        .then(res => setExpandedMembers(prev => ({ ...prev, [projectId]: res.data })))
        .catch(err => console.error('Lỗi tải members:', err));
    }
  };

  const handleAddMember = (projectId) => {
    const username = memberInputs[projectId]?.trim();
    if (!username) return;
    projectsApi.addMember(projectId, username)
      .then(() => {
        setMemberInputs(prev => ({ ...prev, [projectId]: '' }));
        return projectsApi.getMembers(projectId);
      })
      .then(res => setExpandedMembers(prev => ({ ...prev, [projectId]: res.data })))
      .then(() => window.__appPopup('Thêm thành viên thành công.', 'success'))
      .catch(err => window.__appPopup('Lỗi: ' + (err.response?.data?.message || err.message)));
  };

  const handleRemoveMember = (projectId, username) => {
    if (!confirm(`Xóa ${username} khỏi dự án?`)) return;
    projectsApi.removeMember(projectId, username)
      .then(() => projectsApi.getMembers(projectId))
      .then(res => setExpandedMembers(prev => ({ ...prev, [projectId]: res.data })))
      .then(() => window.__appPopup('Xóa thành viên thành công.', 'success'))
      .catch(err => window.__appPopup('Lỗi: ' + (err.response?.data?.message || err.message)));
  };

  if (loadingUser) {
    return (
      <div className="fade-in" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <div className="gradient-text" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Đang tải...</div>
      </div>
    );
  }

  return (
    <div className="fade-in" style={{ padding: '30px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', display: 'flex', alignItems: 'center', gap: '12px', margin: 0 }}>
            <span style={{ color: 'var(--primary)' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="9" y1="21" x2="9" y2="9"></line></svg>
            </span>
            Dự án
          </h1>
          <p style={{ color: 'var(--text-secondary)', margin: '6px 0 0 0' }}>Quản lý các dự án của bạn.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(!showForm); }}>
          {showForm ? '✕ Hủy' : '+ Dự án mới'}
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '1.05rem' }}>{editId ? 'Sửa dự án' : 'Thêm dự án mới'}</h3>
          <form onSubmit={handleSave}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Tên dự án *</label>
                <input style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
                  value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Website</label>
                <input style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
                  value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} placeholder="https://..." />
              </div>
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Mô tả</label>
              <textarea style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem', minHeight: '80px', resize: 'vertical' }}
                value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Loại dự án</label>
                <select style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
                  value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                  {PROJECT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Trạng thái dự án</label>
                <select style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
                  value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                  {PROJECT_STATUSES.map(s => <option key={s} value={s}>{PROJECT_STATUS_META[s]?.label || s}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary">{editId ? 'Cập nhật' : 'Tạo'}</button>
              {editId && <button type="button" className="btn btn-ghost" onClick={resetForm}>Hủy</button>}
            </div>
          </form>
        </div>
      )}

      {/* Project list */}
      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Đang tải...</div>
        ) : projects.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Chưa có dự án nào.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {projects.map((p, idx) => (
              <div key={p.id} style={{
                padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                borderBottom: idx < projects.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                transition: 'background 0.2s',
              }}
                onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                onMouseOut={e => e.currentTarget.style.background = 'transparent'}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                    <span style={{ fontWeight: '600', fontSize: '1rem' }}>{p.name}</span>
                    <span className={`badge ${p.type === 'WEB' ? 'badge-primary' : p.type === 'MOBILE' ? 'badge-secondary' : 'badge-success'}`}>
                      {p.type}
                    </span>
                    <span className="badge" style={{
                      background: `${(PROJECT_STATUS_META[p.status] || { color: '#888' }).color}22`,
                      color: (PROJECT_STATUS_META[p.status] || { color: '#888' }).color,
                      border: '1px solid transparent',
                    }}>
                      {(PROJECT_STATUS_META[p.status] || { label: p.status }).label}
                    </span>
                  </div>
                  {p.description && (
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '4px' }}>{p.description}</div>
                  )}
                  {p.website && (
                    <a href={p.website} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', fontSize: '0.8rem', textDecoration: 'none' }}>
                      {p.website}
                    </a>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexShrink: 0, marginLeft: '16px' }}>
                  <button className="btn btn-sm btn-outline" onClick={() => toggleMembers(p.id)} title="Thành viên"
                    style={{ padding: '6px 8px' }}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                  </button>
                  <button className="btn btn-sm btn-outline" onClick={() => handleEdit(p)} title="Sửa" style={{ padding: '6px 8px' }}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                  </button>
                  {deleteId === p.id ? (
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button className="btn btn-sm" style={{ background: 'var(--error)', color: '#fff', padding: '6px 8px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '0.75rem' }}
                        onClick={() => handleDelete(p.id)}>Xác nhận</button>
                      <button className="btn btn-sm btn-ghost" style={{ padding: '6px 8px' }} onClick={() => setDeleteId(null)}>Hủy</button>
                    </div>
                  ) : (
                    <button className="btn btn-sm" style={{ padding: '6px 8px', background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.2)', color: 'var(--error)' }}
                      onClick={() => setDeleteId(p.id)} title="Xóa">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    </button>
                  )}
                </div>
              {expandedMembers[p.id] && (
                <div style={{ padding: '14px 24px 18px', borderTop: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.015)' }}>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                    {/* Gợi ý tên đăng nhập + họ tên khi gõ; bỏ qua thành viên đã có trong dự án */}
                    <UserSearchInput
                      value={memberInputs[p.id] || ''}
                      onChange={(val) => setMemberInputs(prev => ({ ...prev, [p.id]: val }))}
                      excludeUsernames={expandedMembers[p.id] || []}
                      placeholder="Tên đăng nhập (gõ để xem gợi ý)"
                      style={{ flex: 1, padding: '8px 12px', borderRadius: '8px', fontSize: '0.85rem' }}
                    />
                    <button className="btn btn-sm btn-primary" onClick={() => handleAddMember(p.id)}>Thêm</button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {expandedMembers[p.id].map(m => (
                      <div key={m} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 10px', borderRadius: '6px', background: 'rgba(255,255,255,0.03)' }}>
                        <span style={{ fontSize: '0.85rem' }}>{m} {m === currentUser?.username ? '(bạn)' : ''}</span>
                        {m !== currentUser?.username && (
                          <button className="btn btn-sm btn-ghost" style={{ color: 'var(--error)', padding: '2px 6px', fontSize: '0.75rem' }}
                            onClick={() => handleRemoveMember(p.id, m)}>Xóa</button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              </div>

            ))}
          </div>
        )}
      </div>
    </div>
  );
}
