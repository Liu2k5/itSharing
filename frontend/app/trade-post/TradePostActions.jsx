'use client';

import React, { useState, useEffect, useRef } from 'react';
import { tradePostsApi, evidenceApi, applicationsApi, tasksApi, resourcesApi } from '../../src/api';
import { useConfirm } from './ConfirmModal';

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
 */
export default function TradePostActions({ tradePost, currentUser, onActionDone, isOwner: isOwnerProp }) {
  const [actions, setActions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const { confirm, ConfirmModal } = useConfirm();

  const isOwner = isOwnerProp !== undefined
    ? isOwnerProp
    : (currentUser && tradePost && tradePost.username === currentUser.username);

  const fileInputRef = useRef(null);
  const pendingActionRef = useRef(null);

  /** Mở file picker và upload file, trả về resource data */
  const pickAndUploadFile = async () => {
    return new Promise((resolve, reject) => {
      pendingActionRef.current = { resolve, reject };
      fileInputRef.current?.click();
    });
  };

  /** Upload file đã chọn lên server */
  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      pendingActionRef.current?.reject?.(new Error('Không có tệp nào được chọn'));
      return;
    }
    try {
      const res = await resourcesApi.upload(file, 'OFFER');
      pendingActionRef.current?.resolve?.(res.data);
    } catch (err) {
      pendingActionRef.current?.reject?.(err);
    } finally {
      e.target.value = '';
    }
  };

  useEffect(() => {
    if (!tradePost?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    tradePostsApi.getAvailableActions(tradePost.id)
      .then(res => setActions(res.data || []))
      .catch(() => setActions([]))
      .finally(() => setLoading(false));
  }, [tradePost?.id]);

  const getButtonStyle = (cfg) => {
    if (cfg.style === 'danger') return { background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)' };
    if (cfg.style === 'primary') return { background: 'var(--primary)', color: '#000', border: 'none' };
    return { background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' };
  };

  const handleAction = async (action) => {
    if (actionLoading) return;
    setActionLoading(action);

    try {
      switch (action) {
        case 'SEND_APPLICATION': {
          const msg = window.prompt('Nhập lời nhắn khi ứng tuyển:', '');
          if (msg === null) { setActionLoading(null); return; }
          await applicationsApi.create(tradePost.id, {
            applicantUsername: currentUser.username,
            postId: tradePost.id,
            message: msg,
          }, tradePost.username, currentUser.username);
          break;
        }
        case 'APPROVE_APPLICATION': {
          if (!await confirm('Bạn có chắc muốn duyệt đơn ứng tuyển này?')) { setActionLoading(null); return; }
          const apps = (await applicationsApi.getByPost(tradePost.id)).data;
          if (apps.length === 0) { alert('Không tìm thấy đơn ứng tuyển nào.'); break; }
          const app = apps[0];
          // ApplicationId format: {applicantUsername}_{postId}
          await applicationsApi.approve(`${app.applicantUsername}_${tradePost.id}`, true, tradePost.username, currentUser.username);
          break;
        }
        case 'REJECT_APPLICATION': {
          if (!await confirm('Bạn có chắc muốn từ chối đơn ứng tuyển này?')) { setActionLoading(null); return; }
          const appsR = (await applicationsApi.getByPost(tradePost.id)).data;
          if (appsR.length === 0) { alert('Không tìm thấy đơn ứng tuyển nào.'); break; }
          const appR = appsR[0];
          await applicationsApi.approve(`${appR.applicantUsername}_${tradePost.id}`, false, tradePost.username, currentUser.username);
          break;
        }
        case 'SEND_TASK': {
          const desc = window.prompt('📝 Mô tả công việc:', '');
          if (desc === null) { setActionLoading(null); return; }
          const attachFile = window.confirm('Bạn có muốn đính kèm tệp tin cho công việc này không?');
          let resourceData = null;
          if (attachFile) {
            try {
              resourceData = await pickAndUploadFile();
            } catch (err) {
              alert('Lỗi khi tải tệp: ' + (err.response?.data?.message || err.message));
              setActionLoading(null);
              return;
            }
          }
          await tasksApi.create(tradePost.id, {
            description: desc,
            postId: tradePost.id,
            resource: resourceData ? { id: resourceData.id } : undefined,
          }, tradePost.username, currentUser.username);
          break;
        }
        case 'APPROVE_TASK':
        case 'REJECT_TASK': {
          if (!await confirm(action === 'APPROVE_TASK' ? 'Duyệt công việc này?' : 'Từ chối công việc này?')) { setActionLoading(null); return; }
          const tasks = (await tasksApi.getByTradePost(tradePost.id)).data;
          if (tasks.length === 0) { alert('Không tìm thấy công việc nào.'); break; }
          const task = tasks[0];
          await tasksApi.approve(task.id, action === 'APPROVE_TASK', tradePost.username, currentUser.username);
          break;
        }
        case 'SEND_EVIDENCE': {
          const msg = window.prompt('📝 Nhập nội dung bằng chứng:', 'Hoàn thành');
          if (msg === null) { setActionLoading(null); return; }
          const attachFile = window.confirm('Bạn có muốn đính kèm tệp tin làm bằng chứng không?');
          let resourceData = null;
          if (attachFile) {
            try {
              resourceData = await pickAndUploadFile();
            } catch (err) {
              alert('Lỗi khi tải tệp: ' + (err.response?.data?.message || err.message));
              setActionLoading(null);
              return;
            }
          }
          await evidenceApi.submit(tradePost.id, {
            supporterUsername: currentUser.username,
            postId: tradePost.id,
            description: msg,
            resource: resourceData ? { id: resourceData.id } : undefined,
          }, tradePost.username, currentUser.username);
          break;
        }
        case 'APPROVE_EVIDENCE': {
          console.log('Approving evidence for post', tradePost.id);
          const evs = (await evidenceApi.getByPost(tradePost.id)).data;
          console.log('Evidence list:', evs);
          const postId = Number(tradePost.id);
          const ev = evs.find(e => Number(e.postId) === postId);
          if (!ev) { alert('Không tìm thấy bằng chứng nào.'); break; }
          console.log('Found evidence:', ev);
          await evidenceApi.approve(ev.id, true, tradePost.username, currentUser.username);
          console.log('Approved evidence', ev.id);
          break;
        }
        case 'REJECT_EVIDENCE': {
          const evsR = (await evidenceApi.getByPost(tradePost.id)).data;
          const postIdR = Number(tradePost.id);
          const evR = evsR.find(e => Number(e.postId) === postIdR);
          if (!evR) { alert('Không tìm thấy bằng chứng nào.'); break; }
          await evidenceApi.approve(evR.id, false, tradePost.username, currentUser.username);
          break;
        }
      }
      // Refresh actions after success
      const res = await tradePostsApi.getAvailableActions(tradePost.id);
      setActions(res.data || []);
      if (onActionDone) onActionDone();
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message;
      console.error('Action error:', err);
      alert('Lỗi: ' + errorMsg);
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
      <input type="file" ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileSelected} />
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
    </>
  );
}
