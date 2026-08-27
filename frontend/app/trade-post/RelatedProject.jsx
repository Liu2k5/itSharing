'use client';

import React, { useState } from 'react';

const TASK_STATUS_LABEL = {
  TODO: 'Chưa bắt đầu',
  PROCESSING: 'Đang thực hiện',
  CANCELLED: 'Đã hủy',
  DONE: 'Hoàn thành',
};

const TASK_STATUS_COLOR = {
  TODO: '#f59e0b',
  PROCESSING: '#6366f1',
  CANCELLED: '#ef4444',
  DONE: '#22c55e',
};

const taskStatusLabel = (s) => TASK_STATUS_LABEL[s] || s;

/**
 * RelatedProject — Hiển thị dự án liên quan của một trade post.
 * 
 * Props:
 *   tradePost  - object (TradePostDto) — bài đăng, cần có projectName, projectType, projectDescription, projectTaskTitle, projectTaskStatus
 *   expandable - boolean (default false) — nếu true thì có thể mở rộng để xem description
 *   compact    - boolean (default false) — nếu true thì hiển thị dạng inline nhỏ
 */
export default function RelatedProject({ tradePost, expandable = false, compact = false }) {
  const [expanded, setExpanded] = useState(false);

  if (!tradePost?.projectName) return null;

  if (compact) {
    return (
      <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 500 }}>
        📌 {tradePost.projectName}
        {tradePost.projectTaskTitle && (
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 400, marginLeft: '4px' }}>
            · {tradePost.projectTaskTitle}
            {tradePost.projectTaskStatus ? ` (${taskStatusLabel(tradePost.projectTaskStatus)})` : ''}
          </span>
        )}
        {tradePost.projectType && (
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 400, marginLeft: '4px' }}>
            ({tradePost.projectType})
          </span>
        )}
        {tradePost.projectWebsite && (
          <a href={tradePost.projectWebsite.startsWith('http') ? tradePost.projectWebsite : 'https://' + tradePost.projectWebsite}
             target="_blank" rel="noopener noreferrer"
             onClick={e => e.stopPropagation()}
             style={{ marginLeft: '6px', fontSize: '0.7rem', color: 'var(--primary)', textDecoration: 'underline' }}>
            🌐 Web
          </a>
        )}
      </span>
    );
  }

  return (
    <div
      style={{
        background: 'rgba(99, 102, 241, 0.15)',
        border: '1px solid rgba(99, 102, 241, 0.3)',
        borderRadius: '8px',
        padding: expandable ? '8px 12px' : '8px 12px',
        cursor: expandable ? 'pointer' : 'default',
        transition: 'all 0.2s ease',
      }}
      onClick={() => expandable && setExpanded(!expanded)}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 500 }}>
        <span>
          📌 {tradePost.projectName}
        </span>
        {tradePost.projectType && (
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 400 }}>
            ({tradePost.projectType})
          </span>
        )}
        {tradePost.projectWebsite && (
          <a href={tradePost.projectWebsite.startsWith('http') ? tradePost.projectWebsite : 'https://' + tradePost.projectWebsite}
             target="_blank" rel="noopener noreferrer"
             onClick={e => e.stopPropagation()}
             style={{ marginLeft: 'auto', fontSize: '0.75rem', color: 'var(--primary)', textDecoration: 'underline' }}>
            🌐 Website
          </a>
        )}
        {expandable && tradePost.projectDescription && (
          <span style={{ marginLeft: 'auto', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            {expanded ? '▲' : '▼'}
          </span>
        )}
      </div>
      {/* Công việc đang theo dõi (ProjectTask) */}
      {tradePost.projectTaskTitle && (
        <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', flexWrap: 'wrap' }}>
          <span style={{ color: 'var(--text-secondary)' }}>📈 Công việc:</span>
          <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{tradePost.projectTaskTitle}</span>
          {tradePost.projectTaskStatus && (
            <span style={{
              padding: '2px 8px',
              borderRadius: '6px',
              fontSize: '0.7rem',
              fontWeight: 600,
              background: `${TASK_STATUS_COLOR[tradePost.projectTaskStatus] || '#888'}22`,
              color: TASK_STATUS_COLOR[tradePost.projectTaskStatus] || '#888',
              border: `1px solid ${TASK_STATUS_COLOR[tradePost.projectTaskStatus] || '#888'}55`,
            }}>
              {taskStatusLabel(tradePost.projectTaskStatus)}
            </span>
          )}
        </div>
      )}
      {expanded && tradePost.projectDescription && (
        <div
          style={{
            marginTop: '8px',
            paddingTop: '8px',
            borderTop: '1px solid rgba(99, 102, 241, 0.2)',
            fontSize: '0.85rem',
            color: 'var(--text-secondary)',
            lineHeight: '1.5',
          }}
        >
          {tradePost.projectDescription}
        </div>
      )}
    </div>
  );
}
