'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import AppShell, { useAppShell } from '../../AppShell';
import { tradePostsApi, forumApi } from '../../../src/api';
import TradePostSkills from '../TradePostSkills';

const TRADE_TYPE_LABELS = {
  SURVEY: 'Khảo sát',
  RESOURCE: 'Tài nguyên',
  SUPPORT: 'Hỗ trợ',
  CONSULTATION: 'Tư vấn',
  TESTING: 'Kiểm thử',
  COLLABORATION: 'Hợp tác',
};

export default function TradePostModerationPage() {
  return (
    <AppShell>
      <ModerationContent />
    </AppShell>
  );
}

function ModerationContent() {
  const { currentUser, loadingUser } = useAppShell();
  const isModerator = currentUser?.roles?.includes('MODERATOR') || currentUser?.roles?.includes('ADMIN');

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState(null);

  // Bài diễn đàn chờ duyệt (gói Free phải chờ Moderator duyệt)
  const [forumPosts, setForumPosts] = useState([]);
  const [actingForumId, setActingForumId] = useState(null);

  const fetchPending = () => {
    setLoading(true);
    tradePostsApi.getPendingPosts()
      .then(res => setPosts(res.data || []))
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  };

  const fetchPendingForumPosts = () => {
    forumApi.getPendingPosts()
      .then(res => setForumPosts(res.data || []))
      .catch(() => setForumPosts([]));
  };

  useEffect(() => {
    if (isModerator) {
      /* eslint-disable react-hooks/set-state-in-effect */
      fetchPending();
      fetchPendingForumPosts();
      /* eslint-enable react-hooks/set-state-in-effect */
    }
  }, [isModerator]);

  /** Duyệt / từ chối một bài diễn đàn đang chờ. */
  const handleForumAction = (post, action) => {
    const isApprove = action === 'approve';
    if (!window.confirm(isApprove
      ? `Duyệt bài viết diễn đàn "${post.title}"?`
      : `Từ chối bài viết diễn đàn "${post.title}"?`)) return;

    setActingForumId(post.id);
    const request = isApprove ? forumApi.approve(post.id) : forumApi.reject(post.id);
    request
      .then(() => {
        window.__appPopup(isApprove
          ? `Đã duyệt bài viết "${post.title}"`
          : `Đã từ chối bài viết "${post.title}"`, 'success');
        setForumPosts(prev => prev.filter(p => p.id !== post.id));
      })
      .catch(err => window.__appPopup('Lỗi: ' + (err.response?.data?.message || err.message)))
      .finally(() => setActingForumId(null));
  };

  const handleAction = (post, action) => {
    const isApprove = action === 'approve';
    if (!window.confirm(isApprove
      ? `Duyệt bài đăng "${post.title}"? Bài đăng sẽ hiển thị công khai.`
      : `Từ chối bài đăng "${post.title}"? Bài đăng sẽ không hiển thị công khai.`)) return;

    setActingId(post.id);
    const request = isApprove ? tradePostsApi.approvePost(post.id) : tradePostsApi.rejectPost(post.id);
    request
      .then(() => {
        window.__appPopup(isApprove
          ? `Đã duyệt bài đăng "${post.title}"`
          : `Đã từ chối bài đăng "${post.title}"`, 'success');
        setPosts(prev => prev.filter(p => p.id !== post.id));
      })
      .catch(() => {})
      .finally(() => setActingId(null));
  };

  if (loadingUser) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh', color: 'var(--text-secondary)' }}>
        <div className="gradient-text" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Đang tải...</div>
      </div>
    );
  }

  if (!currentUser || !isModerator) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
        <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🚫</div>
        <div style={{ fontSize: '1.1rem' }}>Bạn không có quyền truy cập trang này.</div>
      </div>
    );
  }

  return (
    <div className="fade-in" style={{ padding: '30px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ color: 'var(--primary)' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 12l2 2 4-4"></path><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
            </span>
            Duyệt bài đăng
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '6px 0 0 0' }}>
            Kiểm duyệt các bài đăng mới trước khi chúng xuất hiện công khai trên hệ thống.
          </p>
        </div>
        <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Đang chờ duyệt: <strong style={{ color: 'var(--warning)' }}>{posts.length}</strong>
          {' · '}Diễn đàn: <strong style={{ color: 'var(--warning)' }}>{forumPosts.length}</strong>
        </div>
      </div>

      {/* Bài diễn đàn chờ duyệt: gói Free phải chờ Moderator, gói Bạc/Vàng không cần chờ */}
      <div className="glass-panel" style={{ padding: '20px 22px', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '1.05rem', margin: '0 0 4px 0' }}>📝 Bài diễn đàn chờ duyệt</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', margin: '0 0 14px 0' }}>
          Thành viên gói Free phải chờ duyệt bài diễn đàn; gói Bạc/Vàng được đăng ngay.
        </p>
        {forumPosts.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>✅ Không có bài viết diễn đàn nào đang chờ duyệt.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {forumPosts.map(post => (
              <div key={post.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                gap: '12px', flexWrap: 'wrap', padding: '12px 14px',
                borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.02)',
              }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>#{post.id} · {post.title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    @{post.authorUsername}
                    {post.createdAt ? ` · ${new Date(post.createdAt).toLocaleString('vi-VN')}` : ''}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn btn-sm btn-primary" disabled={actingForumId === post.id}
                    onClick={() => handleForumAction(post, 'approve')}>
                    ✅ Duyệt
                  </button>
                  <button className="btn btn-sm" disabled={actingForumId === post.id}
                    style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)' }}
                    onClick={() => handleForumAction(post, 'reject')}>
                    ❌ Từ chối
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Đang tải...</div>
      ) : posts.length === 0 ? (        <div className="glass-panel" style={{ padding: '50px', textAlign: 'center', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>✅</div>
          Không có bài đăng nào đang chờ duyệt.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {posts.map((post) => (
            <div key={post.id} className="glass-panel" style={{ padding: '20px 22px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap', marginBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: '700', color: 'var(--text-secondary)' }}>#{post.id}</span>
                  <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>
                    {post.postTypeString === 'REQUEST' ? 'Yêu cầu' : 'Cung cấp'}
                  </span>
                  <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>
                    {TRADE_TYPE_LABELS[post.tradeTypeString] || post.tradeTypeString}
                  </span>
                  <span className="badge" style={{ background: 'rgba(245,158,11,0.15)', color: 'var(--warning)', fontSize: '0.7rem' }}>
                    Chờ duyệt
                  </span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'right' }}>
                  <div>Bởi <strong style={{ color: 'var(--text-secondary)' }}>@{post.username}</strong>{post.userFullName ? ` (${post.userFullName})` : ''}</div>
                  <div>{post.createdAt ? new Date(post.createdAt).toLocaleString('vi-VN') : ''}</div>
                </div>
              </div>

              <h3 style={{ margin: '0 0 6px', fontSize: '1.15rem' }}>
                <Link href={`/trade-post/detail?id=${post.id}`} style={{ color: 'var(--text-primary)', textDecoration: 'none' }}>
                  {post.title}
                </Link>
              </h3>

              <TradePostSkills skills={post.skillName} />

              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.6', margin: '0 0 12px', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                {(post.content || '').length > 300 ? `${post.content.slice(0, 300)}...` : post.content}
              </p>

              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '14px' }}>
                <span>💰 <strong>{post.price}</strong>đ</span>
                <span>👥 Giới hạn: <strong>{post.applicationLimit}</strong></span>
                {post.minutes && <span>⏱ {post.minutes} phút</span>}
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-subtle)', paddingTop: '14px' }}>
                <Link
                  href={`/trade-post/detail?id=${post.id}`}
                  target="_blank"
                  className="btn btn-outline"
                  style={{ padding: '7px 14px', fontSize: '0.85rem', textDecoration: 'none' }}
                >
                  Xem chi tiết
                </Link>
                <button
                  className="btn btn-outline"
                  disabled={actingId === post.id}
                  onClick={() => handleAction(post, 'reject')}
                  style={{ padding: '7px 14px', fontSize: '0.85rem', borderColor: 'var(--error)', color: 'var(--error)' }}
                >
                  ✕ Từ chối
                </button>
                <button
                  className="btn btn-primary"
                  disabled={actingId === post.id}
                  onClick={() => handleAction(post, 'approve')}
                  style={{ padding: '7px 16px', fontSize: '0.85rem' }}
                >
                  {actingId === post.id ? 'Đang xử lý...' : '✓ Duyệt'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
