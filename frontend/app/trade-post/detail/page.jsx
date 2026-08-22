'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import AppShell, { useAppShell } from '../../AppShell';
import { tradePostsApi, tradesApi, applicationsApi, evidenceApi, tasksApi, resourcesApi } from '../../../src/api';
import TradePostActions from '../TradePostActions';
import SendTaskForm from '../forms/SendTaskForm';
import RelatedProject from '../RelatedProject';

export default function TradePostDetailPage() {
  return (
    <AppShell>
      <DetailView />
    </AppShell>
  );
}

const STEP_LABELS = {
  NEW: 'Bài đăng mới',
  APPLICATION_PENDING: 'Đang chờ duyệt ứng tuyển',
  APPLICATION: 'Đã duyệt ứng tuyển',
  TASK_PENDING: 'Đang chờ duyệt việc',
  TASK: 'Đang thực hiện',
  COMPLETION_PENDING: 'Đang chờ duyệt bằng chứng',
  COMPLETION: 'Hoàn thành',
};

function DetailView() {
  const searchParams = useSearchParams();
  const postId = searchParams.get('id');
  const { currentUser } = useAppShell();

  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);
  const [myTradeId, setMyTradeId] = useState(null);

  const fetchDetail = () => {
    if (!postId) return;
    setLoading(true);
    tradePostsApi.getDetail(postId)
      .then(res => setDetail(res.data))
      .catch(err => setError(err.response?.data?.message || err.message))
      .finally(() => setLoading(false));
    // Lấy tradeId của user hiện tại cho bài đăng (có thể chưa có → null)
    tradesApi.getByPost(postId)
      .then(res => setMyTradeId(res.data?.[0]?.id ?? null))
      .catch(() => setMyTradeId(null));
  };

  useEffect(() => { fetchDetail(); }, [postId]);

  if (loading) {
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

  if (!detail) return null;

  const { tradePost, participants, isOwner } = detail;

  return (
    <div style={{ padding: '30px', maxWidth: '900px', margin: '0 auto' }}>
      {/* Nút quay lại */}
      <button className="btn btn-outline btn-sm" onClick={() => window.history.back()} style={{ marginBottom: '20px' }}>
        ← Quay lại
      </button>

      {/* Thông tin bài đăng */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
          <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>
            {tradePost.postTypeString === 'REQUEST' ? 'Yêu cầu' : 'Cung cấp'}
          </span>
          <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>
            {tradePost.tradeTypeString}
          </span>
        </div>

        <h1 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>{tradePost.title}</h1>

        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '12px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          <span>💰 <strong>{tradePost.price}</strong> Pts</span>
          {tradePost.minutes && <span>⏱ {tradePost.minutes} phút</span>}
          <a href={`/member/${tradePost.username}`} style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>👤 @{tradePost.username}</a>
        </div>

        <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', marginBottom: '12px' }}>{tradePost.content}</p>

        {/* Project info */}
        <RelatedProject tradePost={tradePost} expandable />

        {/* Progress bar */}
        <div style={{ marginTop: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
            <span>Tương tác</span>
            <span>{(tradePost.applicationCount || 0)} / {(tradePost.applicationLimit || 1)}</span>
          </div>
          <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{
              width: `${Math.min(100, Math.round(((tradePost.applicationCount || 0) / (tradePost.applicationLimit || 1)) * 100))}%`,
              height: '100%', background: 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)', borderRadius: '4px'
            }}></div>
          </div>
        </div>
      </div>

      {/* TradePostActions đặt BÊN NGOÀI chi tiết tiến độ trade —
          hiển thị cho cả chủ bài lẫn người tương tác, kể cả khi trade chưa được tạo */}
      <TradePostActions
        tradePost={{ id: tradePost.id, username: tradePost.username }}
        currentUser={currentUser}
        onActionDone={fetchDetail}
        tradeId={myTradeId}
      />

      {/* Danh sách người tham gia */}
      <h2 style={{ fontSize: '1.3rem', marginBottom: '16px' }}>
        Người tham gia {participants.length > 0 && <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>({participants.length})</span>}
      </h2>

      {participants.length === 0 ? (
        <div className="glass-panel" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
          Chưa có người tham gia.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {participants.map((p) => (
            <ParticipantCard
              key={p.tradeId}
              participant={p}
              isOwner={isOwner}
              tradePostId={tradePost.id}
              currentUser={currentUser}
              onRefresh={fetchDetail}
              actionLoading={actionLoading}
              setActionLoading={setActionLoading}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ParticipantCard({ participant, isOwner, tradePostId, currentUser, onRefresh, actionLoading, setActionLoading }) {
  const [showSendTask, setShowSendTask] = useState(false);

  const handleApproveApplication = async () => {
    if (!window.confirm(`Duyệt đơn ứng tuyển của @${participant.username}?`)) return;
    setActionLoading(`approve-app-${participant.tradeId}`);
    try {
      await applicationsApi.approve(`${participant.username}_${tradePostId}`, true, participant.tradeId);
      onRefresh();
    } catch (err) {
      alert('Lỗi: ' + (err.response?.data?.message || err.message));
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectApplication = async () => {
    if (!window.confirm(`Từ chối đơn ứng tuyển của @${participant.username}?`)) return;
    setActionLoading(`reject-app-${participant.tradeId}`);
    try {
      await applicationsApi.approve(`${participant.username}_${tradePostId}`, false, participant.tradeId);
      onRefresh();
    } catch (err) {
      alert('Lỗi: ' + (err.response?.data?.message || err.message));
    } finally {
      setActionLoading(null);
    }
  };

  const handleApproveTask = async (taskId) => {
    if (!window.confirm('Duyệt công việc này?')) return;
    setActionLoading(`approve-task-${taskId}`);
    try {
      await tasksApi.approve(taskId, true, participant.tradeId);
      onRefresh();
    } catch (err) {
      alert('Lỗi: ' + (err.response?.data?.message || err.message));
    } finally {
      setActionLoading(null);
    }
  };

  const handleDownloadResource = async (resourceId, fileName) => {
    try {
      const res = await resourcesApi.download(resourceId);
      const blob = res.data;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName || `resource_${resourceId}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      alert('Lỗi khi tải tệp: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleApproveEvidence = async (evidenceId) => {
    if (!window.confirm('Duyệt bằng chứng này?')) return;
    setActionLoading(`approve-evidence-${evidenceId}`);
    try {
      await evidenceApi.approve(evidenceId, true, participant.tradeId);
      onRefresh();
    } catch (err) {
      alert('Lỗi: ' + (err.response?.data?.message || err.message));
    } finally {
      setActionLoading(null);
    }
  };

  const isMe = currentUser?.username === participant.username;
  const isLoading = (key) => actionLoading === key;

  return (
    <div className="glass-panel" style={{ padding: '20px' }}>
      {/* Header: user + business step */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
        <div>
          <strong style={{ fontSize: '1.05rem' }}>@{participant.username}</strong>
          {participant.userFullName && <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginLeft: '8px' }}>({participant.userFullName})</span>}
        </div>
        <span className="badge" style={{
          background: participant.businessStep === 'COMPLETION' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(99, 102, 241, 0.15)',
          color: participant.businessStep === 'COMPLETION' ? '#22c55e' : 'var(--primary)',
          border: `1px solid ${participant.businessStep === 'COMPLETION' ? 'rgba(34, 197, 94, 0.3)' : 'rgba(99, 102, 241, 0.3)'}`
        }}>
          {STEP_LABELS[participant.businessStep] || participant.businessStep}
        </span>
      </div>

      {/* Application */}
      {participant.application && (
        <div style={{ marginBottom: '12px', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
            <div>
              <div style={{ fontWeight: 600, marginBottom: '4px', fontSize: '0.9rem' }}>📋 Đơn ứng tuyển</div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>{participant.application.message || 'Không có lời nhắn'}</p>
              {participant.application.createdAt && (
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>📅 {new Date(participant.application.createdAt).toLocaleDateString('vi-VN')}</span>
              )}
            </div>
            <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
              {participant.application.approved === null && isOwner && (
                <>
                  <button className="btn btn-sm" style={{ background: 'rgba(34, 197, 94, 0.15)', color: '#22c55e', border: '1px solid rgba(34, 197, 94, 0.3)', fontSize: '0.75rem' }}
                    onClick={handleApproveApplication} disabled={isLoading(`approve-app-${participant.tradeId}`)}>
                    {isLoading(`approve-app-${participant.tradeId}`) ? '⏳...' : '✅ Duyệt'}
                  </button>
                  <button className="btn btn-sm" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)', fontSize: '0.75rem' }}
                    onClick={handleRejectApplication} disabled={isLoading(`reject-app-${participant.tradeId}`)}>
                    {isLoading(`reject-app-${participant.tradeId}`) ? '⏳...' : '❌ Từ chối'}
                  </button>
                </>
              )}
              {participant.application.approved === true && <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>✅ Đã duyệt</span>}
              {participant.application.approved === false && <span className="badge" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', fontSize: '0.7rem' }}>❌ Đã từ chối</span>}
            </div>
          </div>
        </div>
      )}

      {/* Tasks */}
      {participant.tasks && participant.tasks.length > 0 && (
        <div style={{ marginBottom: '12px' }}>
          <div style={{ fontWeight: 600, marginBottom: '8px', fontSize: '0.9rem' }}>📤 Công việc</div>
          {participant.tasks.map((task, idx) => (
            <div key={task.id || idx} style={{ padding: '10px 12px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', border: '1px solid var(--border-subtle)', marginBottom: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  #{task.id} {task.approved === true && <span className="badge badge-success" style={{ fontSize: '0.6rem', marginLeft: '4px' }}>✅</span>}
                  {task.approved === false && <span className="badge" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', fontSize: '0.6rem', marginLeft: '4px' }}>❌</span>}
                  {task.createdAt && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '8px' }}>📅 {new Date(task.createdAt).toLocaleDateString('vi-VN')}</span>}
                </div>
                {task.approved === null && (isOwner || isMe) && (
                  <button className="btn btn-sm" style={{ background: 'rgba(34, 197, 94, 0.15)', color: '#22c55e', border: '1px solid rgba(34, 197, 94, 0.3)', fontSize: '0.7rem' }}
                    onClick={() => handleApproveTask(task.id)} disabled={isLoading(`approve-task-${task.id}`)}>
                    {isLoading(`approve-task-${task.id}`) ? '⏳...' : '✅ Duyệt'}
                  </button>
                )}
              </div>
              {/* File đính kèm */}
              {task.resource && (
                <div style={{ marginTop: '6px', fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 8px', background: 'rgba(99,102,241,0.05)', borderRadius: '4px' }}>
                  <span>📎</span>
                  <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{task.resource.name || `Resource #${task.resource.id}`}</span>
                  {task.resource.size && <span>({(task.resource.size / 1024).toFixed(1)} KB)</span>}
                  <button style={{ padding: '2px 8px', fontSize: '0.7rem', cursor: 'pointer', background: 'var(--primary)', color: '#000', border: 'none', borderRadius: '4px', fontWeight: 600 }}
                    onClick={() => handleDownloadResource(task.resource.id, task.resource.name)}>
                    Tải xuống
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Evidence */}
      {participant.evidence && participant.evidence.length > 0 && (
        <div style={{ marginBottom: '12px' }}>
          <div style={{ fontWeight: 600, marginBottom: '8px', fontSize: '0.9rem' }}>📎 Bằng chứng</div>
          {participant.evidence.map((ev, idx) => (
            <div key={ev.id || idx} style={{ padding: '10px 12px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', border: '1px solid var(--border-subtle)', marginBottom: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  #{ev.id} {ev.approved === true && <span className="badge badge-success" style={{ fontSize: '0.6rem', marginLeft: '4px' }}>✅</span>}
                  {ev.approved === false && <span className="badge" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', fontSize: '0.6rem', marginLeft: '4px' }}>❌</span>}
                  {ev.submittedAt && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '8px' }}>📅 {new Date(ev.submittedAt).toLocaleDateString('vi-VN')}</span>}
                </div>
                {ev.approved === null && (isOwner || isMe) && (
                  <button className="btn btn-sm" style={{ background: 'rgba(34, 197, 94, 0.15)', color: '#22c55e', border: '1px solid rgba(34, 197, 94, 0.3)', fontSize: '0.7rem' }}
                    onClick={() => handleApproveEvidence(ev.id)} disabled={isLoading(`approve-evidence-${ev.id}`)}>
                    {isLoading(`approve-evidence-${ev.id}`) ? '⏳...' : '✅ Duyệt'}
                  </button>
                )}
              </div>
              {/* File đính kèm */}
              {ev.resourceId && (
                <div style={{ marginTop: '6px', fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 8px', background: 'rgba(99,102,241,0.05)', borderRadius: '4px' }}>
                  <span>📎</span>
                  <span style={{ flex: 1 }}>Tệp đính kèm</span>
                  <button style={{ padding: '2px 8px', fontSize: '0.7rem', cursor: 'pointer', background: 'var(--primary)', color: '#000', border: 'none', borderRadius: '4px', fontWeight: 600 }}
                    onClick={() => handleDownloadResource(ev.resourceId)}>
                    Tải xuống
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-subtle)', paddingTop: '12px', marginTop: '12px' }}>
        {isOwner && (
          <button className="btn btn-sm btn-primary" onClick={() => setShowSendTask(true)} style={{ fontSize: '0.8rem' }}>
            📤 Giao việc
          </button>
        )}
      </div>
      {showSendTask && (
        <SendTaskForm
          tradePostId={tradePostId}
          tradeId={participant.tradeId}
          onSuccess={onRefresh}
          onCancel={() => setShowSendTask(false)}
        />
      )}
    </div>
  );
}
