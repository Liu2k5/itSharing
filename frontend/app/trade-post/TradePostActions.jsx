'use client';

import React, { useState, useEffect } from 'react';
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
 *   tradeId      - number (optional) — ID của trade để truyền vào API, mặc định null
 */
export default function TradePostActions({ tradePost, currentUser, onActionDone, isOwner: isOwnerProp, tradeId }) {
  const [actions, setActions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const { confirm, ConfirmModal } = useConfirm();

  const isOwner = isOwnerProp !== undefined
    ? isOwnerProp
    : (currentUser && tradePost && tradePost.username === currentUser.username);

  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [pendingAction, setPendingAction] = useState(null); // lưu action đang chờ file

  // Form state cho SEND_APPLICATION
  const [showAppForm, setShowAppForm] = useState(false);
  const [appMessage, setAppMessage] = useState('');
  const [appPrice, setAppPrice] = useState('');
  const [appDeadline, setAppDeadline] = useState('');

  // Form state cho SEND_TASK
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskDescription, setTaskDescription] = useState('');
  const [taskPrice, setTaskPrice] = useState('');
  const [taskDeadline, setTaskDeadline] = useState('');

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
          setActionLoading(null);
          setAppMessage('');
          setAppPrice('');
          setAppDeadline('');
          setShowAppForm(true);
          return; // chờ form submit
        }
        case 'APPROVE_APPLICATION': {
          if (!await confirm('Bạn có chắc muốn duyệt đơn ứng tuyển này?')) { setActionLoading(null); return; }
          const apps = (await applicationsApi.getByPost(tradePost.id)).data;
          if (apps.length === 0) { alert('Không tìm thấy đơn ứng tuyển nào.'); break; }
          const app = apps[0];
          // ApplicationId format: {applicantUsername}_{postId}
          await applicationsApi.approve(`${app.applicantUsername}_${tradePost.id}`, true, tradeId ?? null);
          break;
        }
        case 'REJECT_APPLICATION': {
          if (!await confirm('Bạn có chắc muốn từ chối đơn ứng tuyển này?')) { setActionLoading(null); return; }
          const appsR = (await applicationsApi.getByPost(tradePost.id)).data;
          if (appsR.length === 0) { alert('Không tìm thấy đơn ứng tuyển nào.'); break; }
          const appR = appsR[0];
          await applicationsApi.approve(`${appR.applicantUsername}_${tradePost.id}`, false, tradeId ?? null);
          break;
        }
        case 'SEND_TASK': {
          setActionLoading(null);
          setTaskDescription('');
          setTaskPrice('');
          setTaskDeadline('');
          setShowTaskForm(true);
          return; // chờ form submit
        }
        case 'APPROVE_TASK':
        case 'REJECT_TASK': {
          if (!await confirm(action === 'APPROVE_TASK' ? 'Duyệt công việc này?' : 'Từ chối công việc này?')) { setActionLoading(null); return; }
          const tasks = (await tasksApi.getByTradePost(tradePost.id)).data;
          if (tasks.length === 0) { alert('Không tìm thấy công việc nào.'); break; }
          const task = tasks[0];
          await tasksApi.approve(task.id, action === 'APPROVE_TASK', tradeId ?? null);
          break;
        }
        case 'SEND_EVIDENCE': {
          const msg = window.prompt('📝 Nhập nội dung bằng chứng:', 'Hoàn thành');
          if (msg === null) { setActionLoading(null); return; }
          const attachFile = window.confirm('Bạn có muốn đính kèm tệp tin không?');
          if (!attachFile) {
            await evidenceApi.submit(tradePost.id, {
              supporterUsername: currentUser.username, postId: tradePost.id, description: msg,
            }, tradeId ?? null);
          } else {
            setActionLoading(null);
            setPendingAction({ type: 'SEND_EVIDENCE', data: {
              supporterUsername: currentUser.username, postId: tradePost.id, description: msg,
            }});
            return; // chờ user chọn file
          }
          break;
        }
        case 'APPROVE_EVIDENCE': {
          console.log('Approving evidence for post', tradePost.id);
          const evs = (await evidenceApi.getByPost(tradePost.id)).data;
          console.log('Evidence list:', evs);
          if (!evs || evs.length === 0) { alert('Không tìm thấy bằng chứng nào.'); break; }
          const ev = evs[0];
          console.log('Found evidence:', ev);
          await evidenceApi.approve(ev.id, true, tradeId ?? null);
          console.log('Approved evidence', ev.id);
          break;
        }
        case 'REJECT_EVIDENCE': {
          const evsR = (await evidenceApi.getByPost(tradePost.id)).data;
          if (!evsR || evsR.length === 0) { alert('Không tìm thấy bằng chứng nào.'); break; }
          const evR = evsR[0];
          await evidenceApi.approve(evR.id, false, tradeId ?? null);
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
      {showAppForm && (
        <div style={{
          marginTop: '12px', padding: '16px', background: 'rgba(99,102,241,0.05)', borderRadius: '8px',
          border: '1px solid rgba(99,102,241,0.2)'
        }}>
          <div style={{ fontWeight: 600, marginBottom: '12px', fontSize: '0.9rem' }}>📋 Ứng tuyển</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <input type="text" placeholder="Lời nhắn khi ứng tuyển" value={appMessage}
              onChange={e => setAppMessage(e.target.value)}
              style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--border-light)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)', fontSize: '0.85rem' }} />
            <div style={{ display: 'flex', gap: '8px' }}>
              <input type="number" placeholder="Giá (Pts)" value={appPrice}
                onChange={e => setAppPrice(e.target.value)}
                style={{ flex: 1, padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--border-light)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)', fontSize: '0.85rem' }} />
              <input type="date" placeholder="Hạn chót" value={appDeadline}
                onChange={e => setAppDeadline(e.target.value)}
                style={{ flex: 1, padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--border-light)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)', fontSize: '0.85rem' }} />
            </div>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button className="btn btn-sm btn-primary"
                onClick={async () => {
                  setShowAppForm(false); setActionLoading('SEND_APPLICATION');
                  try {
                    await applicationsApi.create(tradePost.id, {
                      applicantUsername: currentUser.username, postId: tradePost.id,
                      message: appMessage,
                      price: appPrice ? Number(appPrice) : undefined,
                      deadline: appDeadline ? new Date(appDeadline).toISOString() : undefined,
                    }, tradeId ?? null);
                    const res = await tradePostsApi.getAvailableActions(tradePost.id);
                    setActions(res.data || []); if (onActionDone) onActionDone();
                  } catch (err) { alert('Lỗi: ' + (err.response?.data?.message || err.message)); }
                  finally { setActionLoading(null); }
                }}>Gửi</button>
              <button className="btn btn-sm" style={{ background: 'none', color: 'var(--text-muted)', border: '1px solid var(--border-subtle)' }}
                onClick={() => setShowAppForm(false)}>Hủy</button>
            </div>
          </div>
        </div>
      )}

      {/* Form giao việc (SEND_TASK) */}
      {showTaskForm && (
        <div style={{
          marginTop: '12px', padding: '16px', background: 'rgba(99,102,241,0.05)', borderRadius: '8px',
          border: '1px solid rgba(99,102,241,0.2)'
        }}>
          <div style={{ fontWeight: 600, marginBottom: '12px', fontSize: '0.9rem' }}>📤 Giao việc</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <input type="text" placeholder="Mô tả công việc" value={taskDescription}
              onChange={e => setTaskDescription(e.target.value)}
              style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--border-light)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)', fontSize: '0.85rem' }} />
            <div style={{ display: 'flex', gap: '8px' }}>
              <input type="number" placeholder="Giá (Pts)" value={taskPrice}
                onChange={e => setTaskPrice(e.target.value)}
                style={{ flex: 1, padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--border-light)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)', fontSize: '0.85rem' }} />
              <input type="date" placeholder="Hạn chót" value={taskDeadline}
                onChange={e => setTaskDeadline(e.target.value)}
                style={{ flex: 1, padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--border-light)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)', fontSize: '0.85rem' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <label style={{ padding: '6px 12px', fontSize: '0.8rem', cursor: 'pointer', background: 'rgba(99,102,241,0.1)', color: 'var(--primary)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: '6px' }}>
                {selectedFile ? '📎 ' + selectedFile.name : '📎 Đính kèm tệp'}
                <input type="file" style={{ display: 'none' }} onChange={e => setSelectedFile(e.target.files?.[0] || null)} />
              </label>
              {selectedFile && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', cursor: 'pointer' }} onClick={() => setSelectedFile(null)}>✕</span>}
            </div>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button className="btn btn-sm btn-primary"
                onClick={async () => {
                  setShowTaskForm(false); setActionLoading('SEND_TASK'); setUploading(true);
                  try {
                    let resourceData = null;
                    if (selectedFile) {
                      const uploadRes = await resourcesApi.upload(selectedFile, 'TASK');
                      resourceData = uploadRes.data;
                      setSelectedFile(null);
                    }
                    await tasksApi.create(tradePost.id, {
                      description: taskDescription, postId: tradePost.id,
                      price: taskPrice ? Number(taskPrice) : undefined,
                      deadline: taskDeadline ? new Date(taskDeadline).toISOString() : undefined,
                      resource: resourceData ? { id: resourceData.id } : undefined,
                    }, tradeId ?? null);
                    const res = await tradePostsApi.getAvailableActions(tradePost.id);
                    setActions(res.data || []); if (onActionDone) onActionDone();
                  } catch (err) { alert('Lỗi: ' + (err.response?.data?.message || err.message)); }
                  finally { setActionLoading(null); setUploading(false); }
                }}>Gửi</button>
              <button className="btn btn-sm" style={{ background: 'none', color: 'var(--text-muted)', border: '1px solid var(--border-subtle)' }}
                onClick={() => { setShowTaskForm(false); setSelectedFile(null); }}>Hủy</button>
            </div>
          </div>
        </div>
      )}

      {/* File picker tạm thời khi action cần đính kèm tệp */}
      {pendingAction && (
        <div style={{ marginTop: '8px', padding: '12px', background: 'rgba(99,102,241,0.05)', borderRadius: '8px', border: '1px solid rgba(99,102,241,0.2)' }}>
          <div style={{ fontSize: '0.85rem', marginBottom: '8px', color: 'var(--text-secondary)' }}>
            📎 Chọn tệp để đính kèm:
          </div>
          <label style={{
            display: 'inline-block', padding: '8px 16px', fontSize: '0.85rem', cursor: 'pointer',
            background: 'var(--primary)', color: '#000', borderRadius: '6px', fontWeight: 600
          }}>
            {uploading ? '⏳ Đang tải lên...' : '📁 Chọn tệp'}
            <input
              type="file" style={{ display: 'none' }}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setUploading(true);
                try {
                  const action = pendingAction;
                  const uploadRes = await resourcesApi.upload(file, action.type === 'SEND_TASK' ? 'TASK' : (action.type === 'SEND_EVIDENCE' ? 'EVIDENCE' : 'OFFER'));
                  setPendingAction(null);
                  if (action.type === 'SEND_TASK') {
                    await tasksApi.create(tradePost.id, { ...action.data, resource: { id: uploadRes.data.id } }, tradeId ?? null);
                  } else if (action.type === 'SEND_EVIDENCE') {
                    await evidenceApi.submit(tradePost.id, { ...action.data, resource: { id: uploadRes.data.id } }, tradeId ?? null);
                  }
                  const res = await tradePostsApi.getAvailableActions(tradePost.id);
                  setActions(res.data || []);
                  if (onActionDone) onActionDone();
                } catch (err) {
                  alert('Lỗi: ' + (err.response?.data?.message || err.message));
                  setPendingAction(null);
                } finally {
                  setUploading(false);
                  e.target.value = '';
                }
              }}
            />
          </label>
          <button style={{ marginLeft: '8px', padding: '8px 12px', fontSize: '0.8rem', cursor: 'pointer', background: 'none', color: 'var(--text-muted)', border: '1px solid var(--border-subtle)', borderRadius: '6px' }}
            onClick={() => setPendingAction(null)}>Hủy</button>
        </div>
      )}
    </>
  );
}
