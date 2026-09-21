'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { tradePostsApi } from '../../src/api';
import LazyLoadMore, { useLazyList } from '../LazyList';

const TYPE_LABELS = {
  SURVEY: 'Khảo sát',
  RESOURCE: 'Tài nguyên',
  SUPPORT: 'Hỗ trợ',
  CONSULTATION: 'Tư vấn',
  COLLABORATION: 'Hợp tác',
};

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
}

/**
 * Tab "Bài của tôi" — danh sách đơn giản các bài đã đăng của user hiện tại
 * theo một loại giao dịch (cả REQUEST và OFFER). Bấm vào bài để xem chi tiết.
 *
 * Danh sách được TẢI DẦN (lazy loading): chỉ render `PAGE_SIZE` bài đầu tiên,
 * cuộn xuống cuối (hoặc bấm "Tải thêm") để hiển thị tiếp.
 */
export default function MyPosts({ tradeType, currentUser }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!tradeType || !currentUser) {
      return;
    }
    tradePostsApi.getMine(tradeType)
      .then(res => {
        setPosts(Array.isArray(res.data) ? res.data : []);
        setLoading(false);
      })
      .catch(() => {
        setPosts([]);
        setLoading(false);
      });
  }, [tradeType, currentUser]);

  // Lazy loading: mỗi lượt hiển thị thêm 6 bài
  const {
    visibleItems, shown, total, hasMore, loadMore,
  } = useLazyList(posts, 6);

  if (!currentUser) {
    return (
      <div className="glass-panel" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
        Đăng nhập để xem các bài đã đăng của bạn.
      </div>
    );
  }

  if (loading) {
    return <p style={{ color: 'var(--text-secondary)', padding: '20px 4px' }}>Đang tải…</p>;
  }

  if (posts.length === 0) {
    return (
      <div className="glass-panel" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
        Bạn chưa đăng bài nào mục {TYPE_LABELS[tradeType] || tradeType}.
      </div>
    );
  }

  return (
    <div>
      <div className="trade-post-grid">
        {visibleItems.map(post => (
          <div key={post.id} className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              <span className={`badge ${post.postType === 'OFFER' ? 'badge-secondary' : 'badge-primary'}`} style={{ fontSize: '0.7rem' }}>
                {post.postType === 'OFFER' ? 'Cung cấp' : 'Yêu cầu'}
              </span>
              <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>
                {post.tradeTypeString || TYPE_LABELS[tradeType] || tradeType}
              </span>
              {post.approved === true && post.closed !== true && (
                <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>Đã duyệt</span>
              )}
              {post.closed === true && (
                <span className="badge badge-danger" style={{ fontSize: '0.7rem' }}>Đã đóng</span>
              )}
              {post.approved !== true && post.closed !== true && (
                <span className="badge" style={{ fontSize: '0.7rem', background: 'rgba(245,158,11,0.15)', color: '#f59e0b' }}>Chờ duyệt</span>
              )}
            </div>

            <Link
              href={`/trade-post/detail?id=${post.id}`}
              style={{ textDecoration: 'none', color: 'inherit', fontSize: '1.05rem', fontWeight: 600, lineHeight: '1.35' }}
            >
              {post.title}
            </Link>

            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.5', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              {post.content}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 'auto', borderTop: '1px solid var(--border-subtle)', paddingTop: '10px' }}>
              <span>💰 <strong style={{ color: 'var(--primary)' }}>{post.price}</strong>đ</span>
              <span>{formatDate(post.createdAt)}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Tải dần khi cuộn tới cuối danh sách */}
      <LazyLoadMore
        loading={false}
        hasMore={hasMore}
        onLoadMore={loadMore}
        itemLabel="bài đăng"
        shown={shown}
        total={total}
      />
    </div>
  );
}
