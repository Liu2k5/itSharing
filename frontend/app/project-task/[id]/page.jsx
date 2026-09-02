'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import AppShell, { useAppShell } from '../../AppShell';
import { projectTasksApi } from '../../../src/api';

const TASK_STATUS = {
  TODO: { label: 'Chưa bắt đầu', color: '#f59e0b' },
  PROCESSING: { label: 'Đang thực hiện', color: '#6366f1' },
  CANCELLED: { label: 'Đã hủy', color: '#ef4444' },
  DONE: { label: 'Hoàn thành', color: '#22c55e' },
};

const STAGE_LABEL = { IDEA: 'Ý tưởng', MVP: 'MVP', BETA: 'Beta', LAUNCH: 'Ra mắt' };

export default function ProjectTaskDetailPage() {
  return (
    <AppShell>
      <TaskDetailView />
    </AppShell>
  );
}

function TaskDetailView() {
  const params = useParams();
  const id = params?.id;
  const { currentUser, loadingUser } = useAppShell();

  const [task, setTask] = useState(null);
  const [nextStatuses, setNextStatuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(null);

  const fetchData = () => {
    if (!id) return;
    Promise.all([projectTasksApi.get(id), projectTasksApi.getNextStatuses(id)])
      .then(([taskRes, nsRes]) => {
        setError(null);
        setTask(taskRes.data);
        setNextStatuses(nsRes.data || []);
      })
      .catch(err => setError(err.response?.data?.message || err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!loadingUser && currentUser) fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, currentUser, loadingUser]);

  const handleChangeStatus = async (newStatus) => {
    if (saving) return;
    setSaving(newStatus);
    try {
      const res = await projectTasksApi.updateStatus(id, newStatus);
      setTask(res.data);
      const nsRes = await projectTasksApi.getNextStatuses(id);
      setNextStatuses(nsRes.data || []);
      window.__appPopup('Đã chuyển trạng thái sang: ' + newStatus, 'success');
    } catch (err) {
      window.__appPopup('Lỗi: ' + (err.response?.data?.message || err.message));
    } finally {
      setSaving(null);
    }
  };

  if (loadingUser || loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
        <div className="gradient-text" style={{ fontSize: '1.2rem' }}>Đang tải...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#ef4444' }}>
        <h2>Lỗi</h2>
        <p>{error}</p>
      </div>
    );
  }

  if (!task) return null;

  const st = TASK_STATUS[task.status] || { label: task.status || 'Chưa rõ', color: '#888' };

  return (
    <div style={{ padding: '30px', maxWidth: '760px', margin: '0 auto' }}>
      <button className="btn btn-outline btn-sm" onClick={() => window.history.back()} style={{ marginBottom: '20px' }}>
        ← Quay lại
      </button>

      <div className="glass-panel" style={{ padding: '24px' }}>
        {/* Tiêu đề */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '12px' }}>
          <h1 style={{ fontSize: '1.4rem', margin: 0 }}>{task.title}</h1>
          <span style={{
            padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600,
            background: `${st.color}22`, color: st.color, border: `1px solid ${st.color}55`,
          }}>
            {st.label}
          </span>
        </div>

        {/* Meta */}
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
          {task.projectName && (
            <Link href={`/project-tracking?projectId=${task.projectId}`} style={{ color: 'var(--primary)', textDecoration: 'none' }}>
              📁 {task.projectName}
            </Link>
          )}
          {task.stage && <span>📦 {STAGE_LABEL[task.stage] || task.stage}</span>}
          {task.assigneeUsername && <span>👤 @{task.assigneeUsername}</span>}
          {task.startDate && <span>▶ Bắt đầu: {new Date(task.startDate).toLocaleDateString('vi-VN')}</span>}
          {task.endDate && <span>⏱ Hạn: {new Date(task.endDate).toLocaleDateString('vi-VN')}</span>}
          {task.completedDate && <span>✅ Hoàn thành: {new Date(task.completedDate).toLocaleDateString('vi-VN')}</span>}
        </div>

        {/* Mô tả */}
        {task.description && (
          <div style={{ marginBottom: '20px', padding: '14px 16px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '0.9rem' }}>
            {task.description}
          </div>
        )}

        {/* Các bài đăng liên kết */}
        {task.tradePostIds?.length > 0 && (
          <div style={{ marginBottom: '20px' }}>
            {task.tradePostIds.map((tradePostId, index) => (
              <>
                <Link key={tradePostId} href={`/trade-post/detail?id=${tradePostId}`} className="btn btn-sm" style={{
                  textDecoration: 'none',
                  background: 'rgba(99,102,241,0.15)', color: 'var(--primary)',
                  border: '1px solid rgba(99,102,241,0.35)',
                  marginRight: '8px', marginBottom: '8px',
                }}>
                  🔗 {task.tradePostTitles?.[index] ? `${task.tradePostTitles[index]}` : ''}
                </Link>
                <br/>
              </>
            ))}
          </div>
        )}

        {/* Đổi trạng thái */}
        <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '18px' }}>
          <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '10px' }}>
            Chuyển trạng thái
          </div>
          {nextStatuses.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Trạng thái cuối — không thể chuyển tiếp thêm.
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {task.assigneeUsername === currentUser.username && nextStatuses.map(ns => {
                const cfg = TASK_STATUS[ns] || { label: ns, color: '#888' };
                return (
                  <button
                    key={ns}
                    className="btn btn-sm"
                    disabled={saving !== null}
                    onClick={() => handleChangeStatus(ns)}
                    style={{
                      background: `${cfg.color}22`,
                      color: cfg.color,
                      border: `1px solid ${cfg.color}66`,
                      fontWeight: 600,
                      cursor: saving !== null ? 'wait' : 'pointer',
                    }}
                  >
                    {saving === ns ? '⏳ Đang xử lý...' : `→ ${cfg.label}`}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
