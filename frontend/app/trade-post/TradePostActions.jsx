'use client';

import React, { useState, useEffect } from 'react';
import { tradePostsApi, evidenceApi, applicationsApi, tasksApi } from '../../src/api';
import { useConfirm } from './ConfirmModal';
import SendTaskForm from './forms/SendTaskForm';
import SendEvidenceForm from './forms/SendEvidenceForm';
import SendApplicationForm from './forms/SendApplicationForm';

const ACTION_CONFIG = {
  SEND_APPLICATION:     { label: 'Ứng tuyển',         icon: '📋', style: 'primary' },
  APPROVE_APPLICATION:  { label: 'Duyệt ứng tuyển',   icon: '✅', style: 'primary' },
  REJECT_APPLICATION:   { label: 'Từ chối ứng tuyển', icon: '❌', style: 'danger' },
  SEND_TASK:            { label: 'Giao việc',          icon: '📤', style: 'primary' },
  APPROVE_TASK:         { label: 'Duyệt việc',         icon: '✅', style: 'primary' },
  REJECT_TASK:          { label: 'Từ chối việc',       icon: '❌', style: 'danger' },
  SEND_EVIDENCE:        { label: 'Nộp bằng chứng',     icon: '📎', style: 'primary' },
  APPROVE_EVIDENCE:     { label: 'Duyệt bằng chứng',   icon: '✅', style: 'primary' },
  REJECT_EVIDENCE:      { label: 'Từ chối bằng chứng', icon: '❌', style: 'danger' },
};

/**
 * TradePostActions — Hiển thị các nút nghiệp vụ động cho mỗi bài trade post.
 * 
 * Props:
 *   tradePost    - object (TradePostDto) — bài đăng
 *   currentUser  - object — user hiện tại
 *   onActionDone - function (optional) — callback sau khi thực hiện action thành công
 *   isOwner      - boolean (optional) — nếu không truyền sẽ tự check
 *   tradeId      - number (optional) — ID của trade để truyền vào API, mặc định null
 */
export default function TradePostActions({ tradePost, currentUser, onActionDone, isOwner: isOwnerProp, tradeId, application, tasks, evidence }) {
  const [actions, setActions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const { confirm, ConfirmModal } = useConfirm();

  const isOwner = isOwnerProp !== undefined
    ? isOwnerProp
    : (currentUser && tradePost && tradePost.username === currentUser.username);

  // Form đang mở: 'APPLICATION' | 'TASK' | 'EVIDENCE' | null
  const [formOpen, setFormOpen] = useState(null);

  /**
   * Thông tin của bài đăng dùng để TỰ ĐỘNG ĐIỀN sẵn trong form:
   *  - form Ứng tuyển: `price` → ô "Giá chào"
   *  - form Giao việc: `deadline` (hoặc `minutes`) → ô "Hạn chót"
   */
  const postInfo = {
    price: tradePost?.price,
    deadline: tradePost?.deadline,
    minutes: tradePost?.minutes,
  };

  useEffect(() => {
    if (!tradePost?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    // Truyền tradeId để backend tính actions theo đúng giao dịch này
    // (quan trọng khi chủ bài đăng có nhiều hơn 1 giao dịch)
    tradePostsApi.getAvailableActions(tradePost.id, tradeId)
      .then(res => setActions(res.data || []))
      .catch(() => setActions([]))
      .finally(() => setLoading(false));
  }, [tradePost?.id, tradeId]);

  const getButtonStyle = (cfg) => {
    if (cfg.style === 'danger') return { background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)' };
    if (cfg.style === 'primary') return { background: 'var(--primary)', color: '#000', border: 'none' };
    return { background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' };
  };

  // Hỏi lý do từ chối; trả về chuỗi đã trim hoặc null nếu người dùng hủy
  const askRejectReason = () => {
    const reason = window.prompt('Vui lòng nhập lý do từ chối (có thể bỏ trống):', '');
    return reason === null ? null : reason.trim();
  };

  // Dữ liệu bằng chứng có thể là MẢNG hoặc OBJECT đơn (tùy phiên bản backend) → chuẩn hoá về mảng
  const toArray = (value) => (Array.isArray(value) ? value : (value ? [value] : []));

  // Tìm bản ghi bằng chứng chờ duyệt: ưu tiên prop, nếu không có thì gọi API theo trade
  const findEvidence = async () => {
    let list = toArray(evidence);
    let found = list.find(e => e.approved === null);
    if (!found) {
      const res = await evidenceApi.getByTrade(tradeId ?? null);
      list = toArray(res?.data);
      found = list.find(e => e.approved === null) || list[0];
    }
    return found || null;
  };

  const handleAction = async (action) => {
    if (actionLoading) return;
    setActionLoading(action);

    try {
      switch (action) {
        case 'SEND_APPLICATION': {
          setActionLoading(null);
          setFormOpen('APPLICATION');
          return; // chờ form submit
        }
        case 'APPROVE_APPLICATION': {
          if (!await confirm('Bạn có chắc muốn duyệt đơn ứng tuyển này?')) { setActionLoading(null); return; }
          const app = (application && application.approved === null) ? application : (await applicationsApi.getByPost(tradePost.id)).data[0];
          if (!app) { window.__appPopup('Không tìm thấy đơn ứng tuyển nào.'); break; }
          // ApplicationId format: {applicantUsername}_{postId}
          await applicationsApi.approve(`${app.applicantUsername}_${tradePost.id}`, tradeId ?? null, true);
          break;
        }
        case 'REJECT_APPLICATION': {
          if (!await confirm('Bạn có chắc muốn từ chối đơn ứng tuyển này?')) { setActionLoading(null); return; }
          const rejectReason = askRejectReason();
          if (rejectReason === null) { setActionLoading(null); return; }
          const appR = (application && application.approved === null) ? application : (await applicationsApi.getByPost(tradePost.id)).data[0];
          if (!appR) { window.__appPopup('Không tìm thấy đơn ứng tuyển nào.'); break; }
          await applicationsApi.approve(`${appR.applicantUsername}_${tradePost.id}`, tradeId ?? null, false, rejectReason);
          break;
        }
        case 'SEND_TASK': {
          setActionLoading(null);
          setFormOpen('TASK');
          return; // chờ form submit
        }
        case 'APPROVE_TASK':
        case 'REJECT_TASK': {
          if (!await confirm(action === 'APPROVE_TASK' ? 'Duyệt công việc này?' : 'Từ chối công việc này?')) { setActionLoading(null); return; }
          let rejectReason = null;
          if (action === 'REJECT_TASK') {
            rejectReason = askRejectReason();
            if (rejectReason === null) { setActionLoading(null); return; }
          }
          let task = Array.isArray(tasks) ? tasks.find(t => t.approved === null) : null;
          if (!task) {
            const taskList = (await tasksApi.getByTradePost(tradePost.id)).data;
            task = taskList[0];
          }
          if (!task) { window.__appPopup('Không tìm thấy công việc nào.'); break; }
          await tasksApi.approve(task.id, tradeId ?? null, action === 'APPROVE_TASK', rejectReason);
          break;
        }
        case 'SEND_EVIDENCE': {
          setActionLoading(null);
          setFormOpen('EVIDENCE');
          return; // chờ form submit
        }
        case 'APPROVE_EVIDENCE': {
          const ev = await findEvidence();
          if (!ev) {
            // Không có bản ghi bằng chứng (bên nộp không đính kèm tệp) → bỏ qua, vẫn duyệt bước này
            if (!await confirm('Giao dịch không có tệp bằng chứng đính kèm. Vẫn duyệt để hoàn tất bước này?')) { setActionLoading(null); return; }
            await evidenceApi.approveWithoutEvidence(tradeId ?? null, true);
            break;
          }
          await evidenceApi.approve(ev.id, tradeId ?? null, true);
          break;
        }
        case 'REJECT_EVIDENCE': {
          const evR = await findEvidence();
          if (!evR) {
            // Không có bản ghi bằng chứng → chỉ chuyển bước nghiệp vụ, không báo lỗi thiếu bằng chứng
            if (!await confirm('Giao dịch không có tệp bằng chứng đính kèm. Vẫn từ chối bước này?')) { setActionLoading(null); return; }
            const reasonNoEv = askRejectReason();
            if (reasonNoEv === null) { setActionLoading(null); return; }
            await evidenceApi.approveWithoutEvidence(tradeId ?? null, false, reasonNoEv);
            break;
          }
          if (!await confirm('Bạn có chắc muốn từ chối bằng chứng này?')) { setActionLoading(null); return; }
          const rejectReason = askRejectReason();
          if (rejectReason === null) { setActionLoading(null); return; }
          await evidenceApi.approve(evR.id, tradeId ?? null, false, rejectReason);
          break;
        }
      }
      // Refresh actions after success
      const res = await tradePostsApi.getAvailableActions(tradePost.id, tradeId);
      setActions(res.data || []);
      if (onActionDone) onActionDone();
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message;
      console.error('Action error:', err);
      window.__appPopup('Lỗi: ' + errorMsg);
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Đang tải...</div>;
  }

  if (actions.length === 0) {
    return null;
  }

  return (
    <>
      <ConfirmModal />
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px' }}>
      {actions.map(action => {
        const cfg = ACTION_CONFIG[action];
        if (!cfg) return null;
        return (
          <button
            key={action}
            className={`btn btn-sm btn-${cfg.style}`}
            style={{
              ...getButtonStyle(cfg),
              opacity: actionLoading === action ? 0.6 : 1,
              cursor: actionLoading ? 'wait' : 'pointer',
              fontSize: '0.8rem',
            }}
            onClick={() => {
              console.log('Clicked action', action);
              handleAction(action);
            }}
            disabled={actionLoading !== null}
          >
            {actionLoading === action ? '⏳ Đang xử lý...' : `${cfg.icon} ${cfg.label}`}
          </button>
        );
      })}
    </div>

      {/* Form ứng tuyển (SEND_APPLICATION) */}
      {formOpen === 'APPLICATION' && (
        <SendApplicationForm
          tradePostId={tradePost.id}
          tradeId={tradeId}
          postInfo={postInfo}
          onSuccess={async () => {
            setFormOpen(null);
            const res = await tradePostsApi.getAvailableActions(tradePost.id, tradeId);
            setActions(res.data || []);
            if (onActionDone) onActionDone();
          }}
          onCancel={() => setFormOpen(null)}
        />
      )}

      {/* Form giao việc (SEND_TASK) */}
      {formOpen === 'TASK' && (
        <SendTaskForm
          tradePostId={tradePost.id}
          tradeId={tradeId}
          postInfo={postInfo}
          onSuccess={async () => {
            setFormOpen(null);
            const res = await tradePostsApi.getAvailableActions(tradePost.id, tradeId);
            setActions(res.data || []);
            if (onActionDone) onActionDone();
          }}
          onCancel={() => setFormOpen(null)}
        />
      )}

      {/* Form nộp bằng chứng (SEND_EVIDENCE) */}
      {formOpen === 'EVIDENCE' && (
        <SendEvidenceForm
          tradePostId={tradePost.id}
          tradeId={tradeId}
          onSuccess={async () => {
            setFormOpen(null);
            const res = await tradePostsApi.getAvailableActions(tradePost.id, tradeId);
            setActions(res.data || []);
            if (onActionDone) onActionDone();
          }}
          onCancel={() => setFormOpen(null)}
        />
      )}
    </>
  );
}
