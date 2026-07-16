'use client';

import React, { useState } from 'react';
import Link from 'next/link';

/**
 * RelatedProject — Hiển thị dự án liên quan của một trade post.
 * 
 * Props:
 *   tradePost  - object (TradePostDto) — bài đăng, cần có projectName, projectType, projectDescription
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
        <Link href={`/project?id=${tradePost.projectId}`} style={{ textDecoration: 'none', color: 'inherit' }}>
          📌 {tradePost.projectName}
        </Link>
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
