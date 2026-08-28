'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import AppShell, { useAppShell } from '../AppShell';
import { projectsApi } from '../../src/api';

const TASK_STATUS = {
  TODO: { label: 'Chưa bắt đầu', color: '#f59e0b' },
  PROCESSING: { label: 'Đang thực hiện', color: '#6366f1' },
  CANCELLED: { label: 'Đã hủy', color: '#ef4444' },
  DONE: { label: 'Hoàn thành', color: '#22c55e' },
};

const STAGE_LABEL = { IDEA: 'Ý tưởng', MVP: 'MVP', BETA: 'Beta', LAUNCH: 'Ra mắt' };

export default function ProjectTrackingPage() {
  return (
    <AppShell>
      <TrackingView />
    </AppShell>
  );
}

function TrackingView() {
  const { currentUser, loadingUser } = useAppShell();
  const [tracking, setTracking] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTracking = () => {
    projectsApi.getTracking()
      .then(res => {
        setError(null);
        setTracking(res.data || []);
      })
      .catch(err => setError(err.response?.data?.message || err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!loadingUser && currentUser) fetchTracking();
  }, [currentUser, loadingUser]);

  if (loadingUser || loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
        <div className="gradient-text" style={{ fontSize: '1.2rem' }}>Đang tải tiến độ dự án...</div>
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

  if (tracking.length === 0) {
    return (
      <div style={{ padding: '40px', maxWidth: '800px', margin: '0 auto' }}>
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
    <div style={{ padding: '30px', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', marginBottom: '4px' }}>📈 Theo dõi tiến độ dự án</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Tổng quan công việc (ProjectTask) và các bài đăng đang theo dõi của bạn.
          </p>
        </div>
        <Link href="/project" className="btn btn-outline btn-sm" style={{ textDecoration: 'none' }}>
          Quản lý dự án
        </Link>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {tracking.map(project => {
          const tasks = project.tasks || [];
          const doneCount = tasks.filter(t => t.status === 'DONE').length;
          const totalCount = tasks.length;
          const percent = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;
          const processingCount = tasks.filter(t => t.status === 'PROCESSING').length;

          return (
            <div key={project.projectId} className="glass-panel" style={{ padding: '22px' }}>
              {/* Header project */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <h2 style={{ fontSize: '1.2rem', margin: 0 }}>{project.projectName}</h2>
                    {project.projectType && (
                      <span className="badge badge-secondary" style={{ fontSize: '0.65rem' }}>{project.projectType}</span>
                    )}
                    {project.projectStage && (
                      <span className="badge" style={{ fontSize: '0.65rem', background: 'rgba(99,102,241,0.12)', color: 'var(--primary)', border: '1px solid rgba(99,102,241,0.3)' }}>
                        {STAGE_LABEL[project.projectStage] || project.projectStage}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    {doneCount}/{totalCount} hoàn thành · {processingCount} đang thực hiện
                  </div>
                </div>
                <div style={{ minWidth: '160px', flex: '0 1 220px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                    <span>Tiến độ</span>
                    <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{percent}%</span>
                  </div>
                  <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{
                      width: `${percent}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, var(--primary) 0%, #22c55e 100%)',
                      borderRadius: '4px',
                      transition: 'width 0.4s ease',
                    }}></div>
                  </div>
                </div>
              </div>

              {/* List tasks */}
              {tasks.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  Dự án chưa có công việc nào.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {tasks.map(task => {
                    const st = TASK_STATUS[task.status] || { label: task.status || 'Chưa rõ', color: '#888' };
                    return (
                      <div key={task.id} style={{
                        padding: '12px 14px',
                        borderRadius: '10px',
                        border: '1px solid var(--border-subtle)',
                        background: 'rgba(255,255,255,0.02)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '12px',
                        flexWrap: 'wrap',
                      }}>
                        <div style={{ flex: 1, minWidth: '220px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>{task.title}</span>
                            <span style={{
                              padding: '2px 10px',
                              borderRadius: '20px',
                              fontSize: '0.68rem',
                              fontWeight: 600,
                              background: `${st.color}22`,
                              color: st.color,
                              border: `1px solid ${st.color}55`,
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
                            {task.stage && <span>📦 {task.stage}</span>}
                            {task.startDate && <span>▶ {new Date(task.startDate).toLocaleDateString('vi-VN')}</span>}
                            {task.endDate && <span>⏱ Hạn: {new Date(task.endDate).toLocaleDateString('vi-VN')}</span>}
                          </div>
                        </div>
                        {task.tradePostId ? (
                          <Link href={`/trade-post/detail?id=${task.tradePostId}`} className="btn btn-sm" style={{
                            textDecoration: 'none',
                            background: 'rgba(99,102,241,0.15)',
                            color: 'var(--primary)',
                            border: '1px solid rgba(99,102,241,0.35)',
                            whiteSpace: 'nowrap',
                          }}>
                            🔗 {task.tradePostTitle ? `${task.tradePostTitle.slice(0, 28)}${task.tradePostTitle.length > 28 ? '…' : ''}` : 'Bài đăng liên kết'}
                          </Link>
                        ) : (
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                            Chưa gắn bài đăng
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
