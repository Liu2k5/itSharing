'use client';

import React from 'react';
import TradePostForm from './TradePostForm';

/**
 * Modal sửa bài đăng — tái sử dụng đúng form tạo trade post của loại/chiều tương ứng
 * (chế độ edit). Sau khi lưu, bài được mở lại (closed = false) và approved = null
 * để chờ Moderator duyệt lại.
 */
export default function EditPostModal({ tradePost, currentUser, onClose, onSaved }) {
  const postType = tradePost?.postType === 'OFFER' ? 'OFFER' : 'REQUEST';

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(0,0,0,0.55)', padding: '20px',
    }} onClick={onClose}>
      <div
        className="glass-panel"
        onClick={(e) => e.stopPropagation()}
        style={{ width: '100%', maxWidth: 680, maxHeight: '88vh', overflowY: 'auto', padding: '24px' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <h2 style={{ margin: 0, fontSize: '1.2rem' }}>✏️ Chỉnh sửa bài đăng</h2>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>✕</button>
        </div>

        <TradePostForm
          key={`${tradePost?.id}-${postType}`}
          tradeType={tradePost?.tradeType}
          postType={postType}
          mode="edit"
          initial={tradePost}
          currentUser={currentUser}
          onSaved={onSaved}
          onCancel={onClose}
        />
      </div>
    </div>
  );
}
