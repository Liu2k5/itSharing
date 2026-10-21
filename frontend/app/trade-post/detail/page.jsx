'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import AppShell, { useAppShell } from '../../AppShell';
import { tradePostsApi, tradesApi, applicationsApi, evidenceApi, tasksApi, resourcesApi } from '../../../src/api';
import TradePostActions from '../TradePostActions';
import PaymentPanel from '../PaymentPanel';
import EditPostModal from '../EditPostModal';
import SendTaskForm from '../forms/SendTaskForm';
import RelatedProject from '../RelatedProject';
import PostImage from '../PostImage';
import TradePostSkills from '../TradePostSkills';
import OwnerName from '../OwnerName';
import SurveyResultButton from '../SurveyResultButton';
import TradeReviewForm from '../TradeReviewForm';
import { Stars } from '../../StarRating';
import ReportButton from '../../report/ReportDialog';

export default function TradePostDetailPage() {
  return (
    <AppShell>
      <Suspense fallback={<div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Đang tải...</div>}>
        <DetailView />
      </Suspense>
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
  const { currentUser, loadingUser } = useAppShell();

  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);
  const [myTradeId, setMyTradeId] = useState(null);
  const [showEdit, setShowEdit] = useState(false);
  const [closing, setClosing] = useState(false);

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

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDetail();
  }, [postId]);

  // Nhãn trạng thái kiểm duyệt/đóng cho chủ bài viết
  const postStatus = (tp) => {
    if (tp.closed) return { text: 'Đã đóng', color: '#ef4444' };
    if (tp.approved === true) return { text: 'Đã duyệt', color: '#22c55e' };
    return { text: 'Chờ duyệt', color: '#f59e0b' };
  };

  // Chủ bài viết đóng bài đăng (không hiển thị công khai, không nhận tương tác mới)
  const handleClosePost = async () => {
    if (!detail?.tradePost) return;
    if (!window.confirm('Đóng bài đăng này? Bài đăng sẽ không còn hiển thị công khai cho tới khi bạn cập nhật lại.')) return;
    setClosing(true);
    try {
      await tradePostsApi.close(detail.tradePost.id);
      window.__appPopup('Đã đóng bài đăng.', 'success');
      fetchDetail();
    } catch (err) {
      window.__appPopup('Lỗi: ' + (err.response?.data?.message || err.message));
    } finally {
      setClosing(false);
    }
  };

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

  const { tradePost, participants } = detail;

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

        <TradePostSkills skills={tradePost.skillName} />

        {currentUser && currentUser.username !== tradePost.username && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '10px' }}>
            <ReportButton contentType="TRADE_POST" contentId={tradePost.id} />
          </div>
        )}

        <h1 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>{tradePost.title}</h1>

        <PostImage tradePost={tradePost} height={280} radius={14} />

        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '12px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          <span>💰 <strong>{tradePost.price}</strong>đ</span>
          {tradePost.minutes && <span>⏱ {tradePost.minutes} phút</span>}
          <OwnerName username={tradePost.username} currentUser={currentUser} loadingUser={loadingUser}
            style={{ color: 'var(--text-secondary)' }} />
        </div>

        <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', marginBottom: '12px' }}>{tradePost.content}</p>

        {/* Project info */}
        <RelatedProject tradePost={tradePost} expandable />

        {tradePost.projectTaskId && currentUser.username === tradePost.username && (
          <div style={{ marginTop: '12px' }}>
            <Link
              href={`/project-task/${tradePost.projectTaskId}`}
              className="btn btn-outline btn-sm"
              style={{ textDecoration: 'none' }}
            >
              Xem chi tiết ProjectTask
            </Link>
          </div>
        )}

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

        {/* Khu vực chủ bài viết: trạng thái + chỉnh sửa + đóng bài đăng */}
        {currentUser && currentUser.username === tradePost.username && (
          <div style={{
            marginTop: '18px', paddingTop: '14px', borderTop: '1px solid var(--border-subtle)',
            display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center',
          }}>
            <span style={{ fontSize: '0.85rem', marginRight: 'auto', color: 'var(--text-secondary)' }}>
              Trạng thái: <strong style={{ color: postStatus(tradePost).color }}>{postStatus(tradePost).text}</strong>
              {!tradePost.approved && !tradePost.closed && (
                <span style={{ marginLeft: '6px', color: 'var(--text-muted)' }}>
                  — bài đăng cần Moderator duyệt sau khi cập nhật
                </span>
              )}
            </span>
            {/* Nút tới trang kết quả khảo sát — component tự ẩn nếu không phải chủ bài khảo sát */}
            <SurveyResultButton tradePost={tradePost} currentUser={currentUser} isOwner={detail.isOwner} />
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowEdit(true)}>
              ✏️ Chỉnh sửa
            </button>
            {!tradePost.closed && (
              <button type="button" className="btn btn-danger btn-sm" onClick={handleClosePost} disabled={closing}>
                {closing ? 'Đang đóng…' : 'Đóng bài đăng'}
              </button>
            )}
          </div>
        )}
      {/* TradePostActions đặt BÊN NGOÀI chi tiết tiến độ trade —
          hiển thị cho cả chủ bài lẫn người tương tác, kể cả khi trade chưa được tạo */}
      {myTradeId == null && myTradeId == undefined &&
        <TradePostActions
          tradePost={{
            id: tradePost.id,
            username: tradePost.username,
            // để form Ứng tuyển / Giao việc tự động điền giá & hạn chót của bài đăng
            price: tradePost.price,
            deadline: tradePost.deadline,
            minutes: tradePost.minutes,
          }}
          currentUser={currentUser}
          onActionDone={fetchDetail}
          tradeId={myTradeId}
        />
      }
      </div>

      {currentUser?.username === tradePost.username && (
        <>
          {/* Danh sách người tham gia */}
          <h2 style={{ fontSize: '1.3rem', marginBottom: '16px' }}>
            Người tham gia {participants.length > 0 && <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>({participants.length})</span>}
          </h2>  
        </>
      )}

      {participants.length === 0 ? (
        <div className="glass-panel" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
          {currentUser?.username === tradePost.username ? 'Chưa có người tham gia.' :
           tradePost.applicationCount < tradePost.applicationLimit ? 'Hãy ứng tuyển để tham gia.' : 'Bài đăng đã hết lượt ứng tuyển.'}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {participants.map((p) => (
            <ParticipantCard
              key={p.tradeId}
              participant={p}
              tradePostId={tradePost.id}
              tradePostUsername={tradePost.username}
              postInfo={{
                price: tradePost.price,
                deadline: tradePost.deadline,
                minutes: tradePost.minutes,
              }}
              currentUser={currentUser}
              onRefresh={fetchDetail}
              actionLoading={actionLoading}
              setActionLoading={setActionLoading}
            />
          ))}
        </div>
      )}

      {showEdit && detail && (
        <EditPostModal
          key={detail.tradePost.id}
          tradePost={detail.tradePost}
          currentUser={currentUser}
          onClose={() => setShowEdit(false)}
          onSaved={() => {
            setShowEdit(false);
            fetchDetail();
          }}
        />
      )}
    </div>
  );
}

function ParticipantCard({ participant, tradePostId, tradePostUsername, postInfo, currentUser, onRefresh, actionLoading, setActionLoading }) {
  // Bằng chứng: backend có thể trả mảng hoặc object đơn → luôn chuẩn hoá thành mảng để render
  const evidences = Array.isArray(participant.evidence)
    ? participant.evidence
    : (participant.evidence ? [participant.evidence] : []);
  // Công việc: cũng chuẩn hoá thành mảng (backend trả List, nhưng vẫn chịu được object đơn)
  const tasks = Array.isArray(participant.tasks)
    ? participant.tasks
    : (participant.tasks ? [participant.tasks] : []);
  const [showSendTask, setShowSendTask] = useState(false);
  const [availableActions, setAvailableActions] = useState([]);

  // Lấy danh sách hành động được phép từ backend (getAvailableActions)
  // để quy định việc hiển thị các nút thao tác trong thẻ người tham gia.
  useEffect(() => {
    if (!tradePostId) return;
    tradePostsApi.getAvailableActions(tradePostId)
      .then(res => setAvailableActions(res.data || []))
      .catch(() => setAvailableActions([]));
  }, [tradePostId, participant.businessStep]);

  const hasAction = (action) => availableActions.includes(action);

  const handleApproveApplication = async () => {
    if (!window.confirm(`Duyệt đơn ứng tuyển của @${participant.username}?`)) return;
    setActionLoading(`approve-app-${participant.tradeId}`);
    try {
      await applicationsApi.approve(`${participant.username}_${tradePostId}`, participant.tradeId, true);
      onRefresh();
    } catch (err) {
      window.__appPopup('Lỗi: ' + (err.response?.data?.message || err.message));
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectApplication = async () => {
    if (!window.confirm(`Từ chối đơn ứng tuyển của @${participant.username}?`)) return;
    const rejectedReason = window.prompt('Lý do từ chối (có thể bỏ trống):', '');
    if (rejectedReason === null) return;
    setActionLoading(`reject-app-${participant.tradeId}`);
    try {
      await applicationsApi.approve(`${participant.username}_${tradePostId}`, participant.tradeId, false, rejectedReason.trim());
      onRefresh();
    } catch (err) {
      window.__appPopup('Lỗi: ' + (err.response?.data?.message || err.message));
    } finally {
      setActionLoading(null);
    }
  };

  const handleApproveTask = async (taskId) => {
    if (!window.confirm('Duyệt công việc này?')) return;
    setActionLoading(`approve-task-${taskId}`);
    try {
      await tasksApi.approve(taskId, participant.tradeId, true);
      onRefresh();
    } catch (err) {
      window.__appPopup('Lỗi: ' + (err.response?.data?.message || err.message));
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
      window.__appPopup('Lỗi khi tải tệp: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleApproveEvidence = async (evidenceId) => {
    if (!window.confirm('Duyệt bằng chứng này?')) return;
    setActionLoading(`approve-evidence-${evidenceId}`);
    try {
      await evidenceApi.approve(evidenceId, participant.tradeId, true);
      onRefresh();
    } catch (err) {
      window.__appPopup('Lỗi: ' + (err.response?.data?.message || err.message));
    } finally {
      setActionLoading(null);
    }
  };

  const isLoading = (key) => actionLoading === key;

  return (
    <div className="glass-panel" style={{ padding: '20px' }}>
      {/* Header: user + business step */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
        <div>
          <strong style={{ fontSize: '1.05rem' }}>@{participant.username}</strong>
          {participant.userFullName && <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginLeft: '8px' }}>({participant.userFullName})</span>}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {currentUser && participant.tradeId && (
            <ReportButton contentType="TRADE" contentId={participant.tradeId} compact />
          )}
          <span className="badge" style={{
            background: participant.businessStep === 'COMPLETION' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(99, 102, 241, 0.15)',
            color: participant.businessStep === 'COMPLETION' ? '#22c55e' : 'var(--primary)',
            border: `1px solid ${participant.businessStep === 'COMPLETION' ? 'rgba(34, 197, 94, 0.3)' : 'rgba(99, 102, 241, 0.3)'}`
          }}>
            {STEP_LABELS[participant.businessStep] || participant.businessStep}
          </span>
        </div>
      </div>

      {/* Application */}
      {participant.application && (
        <div style={{ marginBottom: '12px' }}>
          <div style={{ fontWeight: 600, marginBottom: '8px', fontSize: '0.9rem' }}>📋 Đơn ứng tuyển</div>
          <div style={{ marginBottom: '12px', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  #{participant.application.postId} {participant.application.approved === true && <span className="badge badge-success" style={{ fontSize: '0.6rem', marginLeft: '4px' }}>✅</span>}
                  {participant.application.approved === false && <span className="badge" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', fontSize: '0.6rem', marginLeft: '4px' }}>❌</span>}
                  {participant.application.createdAt && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '8px' }}> Tạo: {new Date(participant.application.createdAt).toLocaleString('vi-VN')}</span>}
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>{participant.application.message || 'Không có lời nhắn'}</p>
                {participant.application.price != null && (
                  <span  style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>💰 {participant.application.price}đ</span>
                  
                )}
                {participant.application.approved === false && participant.application.rejectedReason && (
                  <div style={{ fontSize: '0.8rem', color: '#ef4444', marginTop: '6px', lineHeight: '1.4' }}>
                    ❗ Lý do từ chối: {participant.application.rejectedReason}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tasks */}
      {tasks.length > 0 && (
        <div style={{ marginBottom: '12px' }}>
          <div style={{ fontWeight: 600, marginBottom: '8px', fontSize: '0.9rem' }}>📤 Công việc</div>
          {tasks.map((task, idx) => (
            <div key={task.id || idx} style={{ padding: '10px 12px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', border: '1px solid var(--border-subtle)', marginBottom: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  #{task.id} {task.approved === true && <span className="badge badge-success" style={{ fontSize: '0.6rem', marginLeft: '4px' }}>✅</span>}
                  {task.approved === false && <span className="badge" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', fontSize: '0.6rem', marginLeft: '4px' }}>❌</span>}
                  {task.createdAt && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '8px' }}>� Tạo: {new Date(task.createdAt).toLocaleString('vi-VN')}</span>}
                </div>
              </div>
              {/* Mô tả công việc */}
              {task.description && (
                <p style={{ margin: '8px 0 4px', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>{task.description}</p>
              )}
              {/* Hạn chót */}
              {task.deadline && (
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                  <span>⏰ Hạn: {new Date(task.deadline).toLocaleString('vi-VN')}</span>
                </div>
              )}
              {/* Lý do từ chối */}
              {task.approved === false && task.rejectedReason && (
                <div style={{ fontSize: '0.8rem', color: '#ef4444', marginTop: '6px', lineHeight: '1.4' }}>
                  ❗ Lý do từ chối: {task.rejectedReason}
                </div>
              )}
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
      {evidences.length > 0 && (
        <div style={{ marginBottom: '12px' }}>
          <div style={{ fontWeight: 600, marginBottom: '8px', fontSize: '0.9rem' }}>📎 Bằng chứng</div>
          {evidences.map((ev, idx) => (
            <div key={ev.id || idx} style={{ padding: '10px 12px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', border: '1px solid var(--border-subtle)', marginBottom: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  #{ev.id} {ev.approved === true && <span className="badge badge-success" style={{ fontSize: '0.6rem', marginLeft: '4px' }}>✅</span>}
                  {ev.approved === false && <span className="badge" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', fontSize: '0.6rem', marginLeft: '4px' }}>❌</span>}
                  {ev.submittedAt && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '8px' }}>� Nộp: {new Date(ev.submittedAt).toLocaleString('vi-VN')}</span>}
                </div>
              </div>
              {/* Mô tả bằng chứng */}
              {ev.description && (
                <p style={{ margin: '8px 0 4px', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>{ev.description}</p>
              )}
              {/* Lý do từ chối */}
              {ev.approved === false && ev.rejectedReason && (
                <div style={{ fontSize: '0.8rem', color: '#ef4444', marginTop: '6px', lineHeight: '1.4' }}>
                  ❗ Lý do từ chối: {ev.rejectedReason}
                </div>
              )}
              {/* File đính kèm */}
              {ev.resourceId ? (
                <div style={{ marginTop: '6px', fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 8px', background: 'rgba(99,102,241,0.05)', borderRadius: '4px' }}>
                  <span>📎</span>
                  <span style={{ flex: 1 }}>Tệp đính kèm</span>
                  <button style={{ padding: '2px 8px', fontSize: '0.7rem', cursor: 'pointer', background: 'var(--primary)', color: '#000', border: 'none', borderRadius: '4px', fontWeight: 600 }}
                    onClick={() => handleDownloadResource(ev.resourceId)}>
                    Tải xuống
                  </button>
                </div>
              ) : (
                <div style={{ marginTop: '6px', fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  Không có tệp đính kèm
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showSendTask && (
        <SendTaskForm
          tradePostId={tradePostId}
          tradeId={participant.tradeId}
          postInfo={postInfo}
          onSuccess={onRefresh}
          onCancel={() => setShowSendTask(false)}
        />
      )}

      {/* TradePostActions bên trong thẻ người tham gia — nút nghiệp vụ theo getAvailableActions,
          scope theo đúng trade của thẻ này (chủ bài có thể có nhiều hơn 1 trade) */}
      (currentUser.permissions.includes('APPLICATION') || 
      currentUser.permissions.includes('TASK') || 
      currentUser.permissions.includes('EVIDENCE')) && (
      <TradePostActions
        tradePost={{ id: tradePostId, username: tradePostUsername, ...(postInfo || {}) }}
        currentUser={currentUser}
        onActionDone={onRefresh}
        tradeId={participant.tradeId}
        application={participant.application}
        tasks={tasks}
        evidence={evidences}
      />
      )

      {/* PaymentPanel — hiển thị QR + xác nhận "đã nhận tiền" (bên nhận) khi trade đã vào
          COMPLETION_PENDING. Sau khi PAID, getAvailableActions mới trả về action hoàn tất. */}
      {participant.tradeId && (
        <PaymentPanel
          tradeId={participant.tradeId}
          currentUser={currentUser}
          onChanged={onRefresh}
        />
      )}

      {/* Đánh giá chất lượng giao dịch — chỉ bên THUÊ dịch vụ và chỉ sau khi giao dịch hoàn thành */}
      {participant.tradeId && participant.reviewedByMe && (
        <div style={{
          marginTop: '12px', padding: '10px 14px', borderRadius: '10px',
          background: 'rgba(251,191,36,0.07)', border: '1px solid rgba(251,191,36,0.25)',
          fontSize: '0.82rem', color: 'var(--text-secondary)',
          display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap',
        }}>
          <span>Bạn đã đánh giá giao dịch này:</span>
          <Stars value={participant.myRating || 0} size={16} />
          {participant.reviewTargetUsername && (
            <Link href={`/member/${participant.reviewTargetUsername}`} style={{ color: 'var(--primary)', textDecoration: 'none' }}>
              @{participant.reviewTargetUsername}
            </Link>
          )}
        </div>
      )}

      {participant.tradeId && participant.canReview && (
        <TradeReviewForm
          tradeId={participant.tradeId}
          targetName={participant.reviewTargetFullname || participant.reviewTargetUsername}
          onDone={onRefresh}
        />
      )}
    </div>
  );
}
