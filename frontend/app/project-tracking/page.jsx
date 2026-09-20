'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import AppShell, { useAppShell } from '../AppShell';
import { projectsApi, projectTasksApi } from '../../src/api';

const STAGES = ['IDEA', 'MVP', 'BETA', 'LAUNCH'];
const STAGE_LABEL = { IDEA: 'Ý tưởng', MVP: 'MVP', BETA: 'Beta', LAUNCH: 'Ra mắt' };
const STAGE_COLOR = { IDEA: '#f59e0b', MVP: '#6366f1', BETA: '#06b6d4', LAUNCH: '#22c55e' };

const TASK_STATUS = {
  TODO: { label: 'Chưa bắt đầu', color: '#f59e0b' },
  PROCESSING: { label: 'Đang thực hiện', color: '#6366f1' },
  CANCELLED: { label: 'Đã hủy', color: '#ef4444' },
  DONE: { label: 'Hoàn thành', color: '#22c55e' },
};

const PROJECT_STATUS = {
  PLANNING: { label: 'Lên kế hoạch', color: '#f59e0b' },
  ACTIVE: { label: 'Đang hoạt động', color: '#6366f1' },
  PAUSED: { label: 'Tạm dừng', color: '#ef4444' },
  COMPLETED: { label: 'Hoàn thành', color: '#22c55e' },
  ARCHIVED: { label: 'Lưu trữ', color: '#6b7280' },
};

const toDateInputValue = (d) => {
  if (!d) return '';
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return '';
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

/** Hôm nay (yyyy-mm-dd) — dùng làm giá trị min cho ô "Hạn chót" của công việc dự án. */
const todayInputValue = () => toDateInputValue(new Date());

export default function ProjectTrackingPage() {
  return (
    <AppShell>
      <Suspense fallback={<div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>Đang tải…</div>}>
        <TrackingView />
      </Suspense>
    </AppShell>
  );
}

function TrackingView() {
  const { currentUser, loadingUser } = useAppShell();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [projects, setProjects] = useState([]);
  const [tracking, setTracking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [members, setMembers] = useState([]);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskSaving, setTaskSaving] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', stage: 'IDEA', endDate: '', assigneeUsername: '' });

  // Load danh sách dự án cho cột bên trái
  useEffect(() => {
    if (!loadingUser && currentUser) {
      projectsApi.getAll()
        .then(res => setProjects(res.data || []))
        .catch(err => console.error('Lỗi tải projects:', err));
    }
  }, [currentUser, loadingUser]);

  // Project id lấy từ URL (?projectId=...), mặc định chọn dự án đầu tiên
  const urlProjectId = searchParams.get('projectId');
  const parsedProjectId = urlProjectId ? parseInt(urlProjectId) : null;
  const validProjectId = parsedProjectId && projects.some(p => p.id === parsedProjectId) ? parsedProjectId : null;
  const selectedProjectId = validProjectId ?? projects[0]?.id ?? null;

  // Tải tiến độ của project được chọn
  useEffect(() => {
    if (!selectedProjectId) return;
    projectsApi.getTrackingByProject(selectedProjectId)
      .then(res => {
        setError(null);
        setTracking(res.data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.response?.data?.message || err.message);
        setLoading(false);
      });
  }, [selectedProjectId]);

  // Load thành viên dự án (để chọn người phụ trách)
  useEffect(() => {
    if (!tracking?.projectId) return;
    projectsApi.getMembers(tracking.projectId)
      .then(res => setMembers(res.data || []))
      .catch(() => setMembers([]));
  }, [tracking?.projectId]);

  const refreshTracking = () => {
    if (!selectedProjectId) return;
    projectsApi.getTrackingByProject(selectedProjectId)
      .then(res => { setError(null); setTracking(res.data); })
      .catch(err => setError(err.response?.data?.message || err.message));
  };

  const openCreate = () => {
    setEditingTask(null);
    setTaskForm({ title: '', description: '', stage: 'IDEA', endDate: '', assigneeUsername: '' });
    setShowTaskForm(true);
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setTaskForm({
      title: task.title || '',
      description: task.description || '',
      stage: task.stage || 'IDEA',
      endDate: toDateInputValue(task.endDate),
      assigneeUsername: task.assigneeUsername || '',
    });
    setShowTaskForm(true);
  };

  const closeTaskForm = () => {
    setShowTaskForm(false);
    setEditingTask(null);
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    if (taskSaving) return;
    // Hạn chót phải ở SAU thời gian hiện tại (backend cũng kiểm tra lại)
    if (!taskForm.endDate) {
      window.__appPopup('Vui lòng chọn hạn chót của công việc.');
      return;
    }
    const endDate = new Date(`${taskForm.endDate}T23:59:59`);
    if (endDate.getTime() <= Date.now()) {
      window.__appPopup('Hạn chót của công việc dự án phải ở sau thời gian hiện tại.');
      return;
    }
    setTaskSaving(true);
    const payload = {
      projectId: selectedProjectId,
      title: taskForm.title.trim(),
      description: taskForm.description.trim(),
      stage: taskForm.stage,
      endDate: endDate.toISOString(),
      startDate: editingTask?.startDate || null,
      assigneeUsername: taskForm.assigneeUsername || null,
    };
    try {
      if (editingTask) {
        await projectTasksApi.update(editingTask.id, payload);
      } else {
        await projectTasksApi.create(payload);
      }
      closeTaskForm();
      refreshTracking();
    } catch (err) {
      window.__appPopup('Lỗi: ' + (err.response?.data?.message || err.message));
    } finally {
      setTaskSaving(false);
    }
  };

  const handleDeleteTask = async (task) => {
    if (!window.confirm(`Xóa công việc "${task.title}"?`)) return;
    try {
      await projectTasksApi.remove(task.id);
      refreshTracking();
    } catch (err) {
      window.__appPopup('Lỗi: ' + (err.response?.data?.message || err.message));
    }
  };

  const isFetching = loading || !tracking || tracking.projectId !== selectedProjectId;

  if (loadingUser) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
        <div className="gradient-text" style={{ fontSize: '1.2rem' }}>Đang tải...</div>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div style={{ padding: '40px', maxWidth: '700px', margin: '0 auto' }}>
        <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📈</div>
          <h2 style={{ marginBottom: '8px' }}>Chưa có dự án nào để theo dõi</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
            Tạo dự án và gắn công việc (ProjectTask) khi đăng bài để theo dõi tiến độ tại đây.
          </p>
          <Link href="/project" className="btn btn-primary" style={{ textDecoration: 'none' }}>
            Quản lý dự án
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '30px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.6rem', marginBottom: '20px' }}>📈 Theo dõi tiến độ dự án</h1>

      <div className="tracking-layout">
        {/* ── Cột dọc bên trái: chọn dự án ── */}
        <div className="glass-panel" style={{ width: '230px', flexShrink: 0, padding: '12px', position: 'sticky', top: '20px' }}>
          <div style={{
            padding: '4px 8px 8px', fontSize: '0.7rem', textTransform: 'uppercase',
            letterSpacing: '0.08em', color: 'var(--text-muted)', fontWeight: '600',
          }}>
            Dự án
          </div>
          {projects.map(p => {
            const active = p.id === selectedProjectId;
            const st = PROJECT_STATUS[p.status] || { label: p.status || 'N/A', color: '#888' };
            return (
              <button
                key={p.id}
                onClick={() => router.push(`/project-tracking?projectId=${p.id}`)}
                style={{
                  display: 'flex', flexDirection: 'column', gap: '2px', width: '100%',
                  textAlign: 'left', padding: '10px 12px', borderRadius: '8px', cursor: 'pointer',
                  marginBottom: '6px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)',
                  border: active ? '1px solid var(--primary)' : '1px solid var(--border-subtle)',
                  background: active ? 'rgba(99,102,241,0.12)' : 'rgba(255,255,255,0.02)',
                }}
              >
                <span>{p.name}</span>
                <span style={{ fontSize: '0.7rem', fontWeight: 400, color: st.color }}>● {st.label}</span>
              </button>
            );
          })}
          <Link href="/project" className="btn btn-outline btn-sm" style={{ width: '100%', marginTop: '8px', textDecoration: 'none', justifyContent: 'center' }}>
            + Quản lý dự án
          </Link>
        </div>

        {/* ── Nội dung bên phải ── */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {error ? (
            <div className="glass-panel" style={{ padding: '30px', textAlign: 'center', color: '#ef4444' }}>
              <p>{error}</p>
            </div>
          ) : isFetching ? (
            <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
              Đang tải tiến độ...
            </div>
          ) : tracking ? (
            <>
              {/* Tiêu đề dự án */}
              <div className="glass-panel" style={{ padding: '18px 22px', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <h2 style={{ fontSize: '1.2rem', margin: 0 }}>{tracking.projectName}</h2>
                  {tracking.projectType && (
                    <span className="badge badge-secondary" style={{ fontSize: '0.65rem' }}>{tracking.projectType}</span>
                  )}
                  {tracking.projectStatus && (
                    <span className="badge" style={{
                      fontSize: '0.65rem',
                      background: `${(PROJECT_STATUS[tracking.projectStatus] || { color: '#888' }).color}22`,
                      color: (PROJECT_STATUS[tracking.projectStatus] || { color: '#888' }).color,
                      border: '1px solid transparent',
                    }}>
                      {(PROJECT_STATUS[tracking.projectStatus] || { label: tracking.projectStatus }).label}
                    </span>
                  )}
                  <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {(tracking.tasks || []).filter(t => t.status === 'DONE').length}/{tracking.tasks?.length || 0} hoàn thành
                    </span>
                    {tracking.isOwner && (
                      <button className="btn btn-sm btn-primary" onClick={openCreate}>
                        ➕ Thêm công việc
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Form thêm / sửa công việc (chỉ chủ dự án) */}
              {tracking.isOwner && showTaskForm && (
                <div className="glass-panel" style={{ padding: '18px 22px', marginBottom: '16px' }}>
                  <h3 style={{ margin: '0 0 14px 0', fontSize: '1.05rem' }}>
                    {editingTask ? '✏️ Sửa công việc' : '➕ Thêm công việc mới'}
                  </h3>
                  <form onSubmit={handleTaskSubmit}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Tiêu đề *</label>
                        <input
                          style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
                          value={taskForm.title}
                          onChange={e => setTaskForm({ ...taskForm, title: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Giai đoạn (Stage)</label>
                        <select
                          style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
                          value={taskForm.stage}
                          onChange={e => setTaskForm({ ...taskForm, stage: e.target.value })}
                        >
                          {STAGES.map(s => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}
                        </select>
                      </div>
                    </div>
                    <div style={{ marginBottom: '14px' }}>
                      <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Mô tả</label>
                      <textarea
                        rows="3"
                        style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem', resize: 'vertical' }}
                        value={taskForm.description}
                        onChange={e => setTaskForm({ ...taskForm, description: e.target.value })}
                      />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Hạn chót *</label>
                        <input
                          type="date"
                          required
                          min={todayInputValue()}
                          title="Hạn chót phải ở sau thời gian hiện tại"
                          style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
                          value={taskForm.endDate}
                          onChange={e => setTaskForm({ ...taskForm, endDate: e.target.value })}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Người phụ trách</label>
                        <select
                          style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
                          value={taskForm.assigneeUsername}
                          onChange={e => setTaskForm({ ...taskForm, assigneeUsername: e.target.value })}
                        >
                          <option value="">-- Không gán --</option>
                          {members.map(u => <option key={u} value={u}>@{u}</option>)}
                        </select>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                      <button type="button" className="btn btn-outline btn-sm" onClick={closeTaskForm}>Hủy</button>
                      <button type="submit" className="btn btn-primary btn-sm" disabled={taskSaving}>
                        {taskSaving ? '⏳ Đang lưu...' : (editingTask ? 'Cập nhật' : 'Thêm')}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Top: thanh tiến độ theo từng stage */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '20px' }}>
                {STAGES.map(stage => {
                  const stageTasks = (tracking.tasks || []).filter(t => t.stage === stage);
                  const done = stageTasks.filter(t => t.status === 'DONE').length;
                  const total = stageTasks.length;
                  const pct = total ? Math.round((done / total) * 100) : 0;
                  return (
                    <div key={stage} className="glass-panel" style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: STAGE_COLOR[stage] }}>
                          {STAGE_LABEL[stage]}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{done}/{total}</span>
                      </div>
                      <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: STAGE_COLOR[stage], borderRadius: '4px', transition: 'width 0.4s ease' }}></div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 4 hàng: mỗi stage một hàng chứa các projectTask */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {STAGES.map(stage => {
                  const stageTasks = (tracking.tasks || []).filter(t => t.stage === stage);
                  return (
                    <div key={stage} className="glass-panel" style={{ padding: '18px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                        <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: STAGE_COLOR[stage] }}></span>
                        <h3 style={{ fontSize: '1rem', margin: 0, color: STAGE_COLOR[stage] }}>{STAGE_LABEL[stage]}</h3>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>({stageTasks.length} công việc)</span>
                      </div>
                      {stageTasks.length === 0 ? (
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', padding: '4px 0' }}>
                          Chưa có công việc ở giai đoạn này.
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {stageTasks.map(task => {
                            const st = TASK_STATUS[task.status] || { label: task.status || 'Chưa rõ', color: '#888' };
                            return (
                              <Link key={task.id} href={`/project-task/${task.id}`} style={{ textDecoration: 'none' }}>
                                <div style={{
                                  padding: '12px 14px', borderRadius: '10px',
                                  border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.02)',
                                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                  gap: '12px', flexWrap: 'wrap', cursor: 'pointer',
                                }}>
                                  <div style={{ flex: 1, minWidth: '200px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                      <span style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-primary)' }}>{task.title}</span>
                                      <span style={{
                                        padding: '2px 10px', borderRadius: '20px', fontSize: '0.68rem', fontWeight: 600,
                                        background: `${st.color}22`, color: st.color, border: `1px solid ${st.color}55`,
                                      }}>
                                        {st.label}
                                      </span>
                                    </div>
                                    {task.description && (
                                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: '1.4' }}>
                                        {task.description}
                                      </div>
                                    )}
                                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '6px', display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                                      {task.assigneeUsername && <span>👤 @{task.assigneeUsername}</span>}
                                      {task.startDate && <span>▶ {new Date(task.startDate).toLocaleDateString('vi-VN')}</span>}
                                      {task.endDate && <span>⏱ Hạn: {new Date(task.endDate).toLocaleDateString('vi-VN')}</span>}
                                    </div>
                                  </div>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                                    {task.tradePostIds?.length > 0 && (
                                      <span style={{
                                        fontSize: '0.7rem', color: 'var(--primary)',
                                        background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.3)',
                                        padding: '2px 8px', borderRadius: '6px', whiteSpace: 'nowrap',
                                      }}>
                                        🔗 Có bài đăng
                                      </span>
                                    )}
                                    {tracking.isOwner && (
                                      <>
                                        <button
                                          className="btn btn-sm"
                                          onClick={(e) => { e.preventDefault(); e.stopPropagation(); openEdit(task); }}
                                          style={{ padding: '4px 10px', fontSize: '0.72rem', background: 'rgba(255,255,255,0.06)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)', cursor: 'pointer' }}
                                        >
                                          ✏️ Sửa
                                        </button>
                                        <button
                                          className="btn btn-sm"
                                          onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleDeleteTask(task); }}
                                          style={{ padding: '4px 10px', fontSize: '0.72rem', background: 'rgba(239,68,68,0.12)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)', cursor: 'pointer' }}
                                        >
                                          🗑 Xóa
                                        </button>
                                      </>
                                    )}
                                    <span style={{ color: 'var(--primary)', fontSize: '0.85rem' }}>Chi tiết →</span>
                                  </div>
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
