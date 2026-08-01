'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import AppShell, { useAppShell } from '../../AppShell';

export default function ForumDetailPage() {
  return (
    <AppShell>
      <ForumDetailContent />
    </AppShell>
  );
}

function ForumDetailContent() {
  const { id } = useParams();
  const router = useRouter();
  const { currentUser } = useAppShell();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchPost = () => {
    setLoading(true);
    Promise.all([
      fetch(`/api/forum/${id}`).then(r => r.json()),
      fetch(`/api/forum/${id}/comments`).then(r => r.json()),
    ])
      .then(([postData, commentsData]) => {
        setPost(postData);
        setComments(commentsData);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPost(); }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Xóa bài viết này?')) return;
    try {
      await fetch(`/api/forum/${id}`, { method: 'DELETE' });
      router.push('/forum');
    } catch (err) {
      alert('Lỗi: ' + err.message);
    }
  };

  const handleAddComment = async () => {
    if (!commentText.trim()) return;
    try {
      await fetch(`/api/forum/${id}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: commentText.trim() }),
      });
      setCommentText('');
      const res = await fetch(`/api/forum/${id}/comments`);
      setComments(await res.json());
    } catch (err) {
      alert('Lỗi: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>Đang tải...</div>
    );
  }

  if (!post) {
    return (
      <div className="forum-view fade-in" style={{ padding: '30px' }}>
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📭</div>
          <div>Không tìm thấy bài viết.</div>
          <button className="btn btn-outline" style={{ marginTop: '16px' }} onClick={() => router.push('/forum')}>
            ← Quay lại diễn đàn
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="forum-view fade-in" style={{ padding: '30px', maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ marginBottom: '24px' }}>
        <button className="btn btn-outline btn-sm" onClick={() => router.push('/forum')}>
          ← Quay lại diễn đàn
        </button>
      </div>

      <div className="glass-panel" style={{ padding: '28px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <h1 style={{ margin: '0 0 10px', fontSize: '1.6rem' }}>{post.title}</h1>
          {currentUser?.username === post.authorUsername && (
            <button className="btn btn-sm" style={{
              background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: 'none',
              fontSize: '0.75rem', padding: '4px 10px', whiteSpace: 'nowrap',
            }} onClick={handleDelete}>🗑️ Xóa</button>
          )}
        </div>

        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
          👤 <a href={`/member/${post.authorUsername}`} style={{ color: 'var(--primary)', textDecoration: 'none' }}>
            @{post.authorUsername}
          </a>
          {post.authorFullName && <span> ({post.authorFullName})</span>}
          {post.categoryNames && post.categoryNames.length > 0 && (
            <span> · 📂 {post.categoryNames.join(', ')}</span>
          )}
          <span> · 🕐 {new Date(post.createdAt).toLocaleString('vi-VN')}</span>
          <span> · 💬 {post.commentCount} bình luận</span>
        </div>

        <div style={{
          fontSize: '1rem', color: 'var(--text-secondary)', lineHeight: '1.8',
          whiteSpace: 'pre-wrap', borderTop: '1px solid var(--border-subtle)',
          paddingTop: '20px',
        }}>
          {post.content}
        </div>

        {post.resources && post.resources.length > 0 && (
          <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '8px', color: 'var(--text-muted)' }}>
              📎 Tệp đính kèm
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {post.resources.map(r => (
                <a key={r.id} href={`/api/resource/${r.id}/download`} target="_blank" rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: '6px',
                    padding: '8px 14px', background: 'rgba(59,130,246,0.08)', borderRadius: '8px',
                    fontSize: '0.85rem', color: 'var(--primary)', textDecoration: 'none',
                    border: '1px solid rgba(59,130,246,0.15)',
                  }}>
                  📄 {r.name}
                  {r.size && <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>({(r.size / 1024).toFixed(1)} KB)</span>}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ margin: '0 0 16px', fontSize: '1.1rem' }}>💬 Bình luận ({comments.length})</h3>

        {comments.length === 0 && (
          <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Chưa có bình luận nào. Hãy là người đầu tiên!
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
          {comments.map(c => (
            <div key={c.id} style={{
              padding: '12px 16px', background: 'rgba(255,255,255,0.03)',
              borderRadius: '8px', border: '1px solid var(--border-subtle)',
            }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                <a href={`/member/${c.username}`} style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>
                  @{c.username}
                </a>
                {c.userFullName && <span> ({c.userFullName})</span>}
                <span> · {new Date(c.createdAt).toLocaleString('vi-VN')}</span>
              </div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>
                {c.content}
              </div>
            </div>
          ))}
        </div>

        {currentUser && (
          <div style={{ display: 'flex', gap: '10px', borderTop: '1px solid var(--border-subtle)', paddingTop: '16px' }}>
            <input
              type="text" placeholder="Viết bình luận..." value={commentText}
              onChange={e => setCommentText(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleAddComment(); }}
              style={{
                flex: 1, padding: '10px 14px', borderRadius: '8px',
                border: '1px solid var(--border-light)',
                background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)',
                fontSize: '0.9rem',
              }}
            />
            <button className="btn btn-primary" onClick={handleAddComment} disabled={!commentText.trim()}>
              Gửi
            </button>
          </div>
        )}

        {!currentUser && (
          <div style={{ textAlign: 'center', padding: '12px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            <a href="/login" style={{ color: 'var(--primary)' }}>Đăng nhập</a> để bình luận
          </div>
        )}
      </div>
    </div>
  );
}
