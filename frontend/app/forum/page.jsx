'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AppShell, { useAppShell } from '../AppShell';
import ReportButton from '../report/ReportDialog';
import SearchBox from '../SearchBox';

export default function ForumPage() {
  return (
    <AppShell>
      <ForumContent />
    </AppShell>
  );
}

function ForumContent() {
  const router = useRouter();
  const { currentUser } = useAppShell();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [categories, setCategories] = useState([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState([]);
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');

  const fetchPosts = () => {
    setLoading(true);
    fetch('/api/forum')
      .then(res => res.json())
      .then(data => setPosts(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchPosts();
    fetch('/api/category-skill/category')
      .then(r => r.json())
      .then(setCategories)
      .catch(() => {});
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setUploading(true);
    try {
      const res = await fetch('/api/forum', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), content: content.trim(), categoryIds: selectedCategoryIds }),
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const post = await res.json();

      for (const file of files) {
        const fd = new FormData();
        fd.append('file', file);
        await fetch(`/api/forum/${post.id}/resource`, { method: 'POST', body: fd });
      }

      setTitle(''); setContent(''); setFiles([]); setSelectedCategoryIds([]); setShowForm(false);
      fetchPosts();
    } catch (err) {
      window.__appPopup('Lỗi: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa bài viết này?')) return;
    try {
      await fetch(`/api/forum/${id}`, { method: 'DELETE' });
      fetchPosts();
    } catch (err) {
      window.__appPopup('Lỗi: ' + err.message);
    }
  };

  const term = search.trim().toLowerCase();
  const visiblePosts = term
    ? posts.filter(p =>
        (p.title || '').toLowerCase().includes(term) ||
        (p.content || '').toLowerCase().includes(term))
    : posts;

  return (
    <div className="forum-view fade-in" style={{ padding: '30px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '2rem', margin: 0 }}>💬 Diễn đàn</h1>
        {currentUser && (
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Đóng' : '➕ Bài viết mới'}
          </button>
        )}
      </div>

      <div style={{ marginBottom: '18px', maxWidth: 560 }}>
        <SearchBox value={search} onChange={setSearch} placeholder="Tìm bài viết diễn đàn..." />
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="glass-panel" style={{ padding: '20px', marginBottom: '24px' }}>
          <input type="text" placeholder="Tiêu đề" value={title} onChange={e => setTitle(e.target.value)}
            style={{ width: '100%', padding: '10px', marginBottom: '12px', borderRadius: '6px', border: '1px solid var(--border-light)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)' }} required />
          <textarea placeholder="Nội dung" value={content} onChange={e => setContent(e.target.value)} rows={4}
            style={{ width: '100%', padding: '10px', marginBottom: '12px', borderRadius: '6px', border: '1px solid var(--border-light)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)' }} required />

          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
              📂 Lĩnh vực (có thể chọn nhiều)
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {categories.map(cat => (
                <label key={cat.id} style={{
                  display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer',
                  fontSize: '0.85rem', padding: '4px 10px', borderRadius: '6px',
                  background: selectedCategoryIds.includes(cat.id) ? 'rgba(59,130,246,0.15)' : 'rgba(255,255,255,0.03)',
                  border: selectedCategoryIds.includes(cat.id) ? '1px solid var(--primary)' : '1px solid var(--border-subtle)',
                  color: selectedCategoryIds.includes(cat.id) ? 'var(--primary)' : 'var(--text-secondary)',
                }}>
                  <input type="checkbox" checked={selectedCategoryIds.includes(cat.id)}
                    onChange={() => setSelectedCategoryIds(prev =>
                      prev.includes(cat.id) ? prev.filter(i => i !== cat.id) : [...prev, cat.id]
                    )} style={{ accentColor: 'var(--primary)' }} />
                  {cat.name}
                </label>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
              📎 Tệp đính kèm {files.length > 0 && <span>({files.length} tệp)</span>}
            </label>
            <input type="file" multiple onChange={e => setFiles(Array.from(e.target.files))}
              style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }} />
            {files.length > 0 && (
              <div style={{ marginTop: '6px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {Array.from(files).map((f, i) => (
                  <span key={i} style={{ fontSize: '0.75rem', background: 'rgba(59,130,246,0.1)', padding: '2px 8px', borderRadius: '4px', color: 'var(--primary)' }}>{f.name}</span>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={uploading}>{uploading ? 'Đang tải...' : 'Đăng bài'}</button>
            <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Hủy</button>
          </div>
        </form>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Đang tải...</div>
      ) : visiblePosts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>{search.trim() ? 'Không tìm thấy bài viết phù hợp.' : 'Chưa có bài viết nào.'}</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {visiblePosts.map(post => (
            <div key={post.id} className="glass-panel" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => router.push(`/forum/${post.id}`)}>
                  <h3 style={{ margin: '0 0 6px', fontSize: '1.1rem', color: 'var(--primary)' }}>{post.title}</h3>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    👤 <a href={`/member/${post.authorUsername}`} style={{ color: 'var(--primary)', textDecoration: 'none' }}
                      onClick={e => e.stopPropagation()}>@{post.authorUsername}</a>
                    {post.authorFullName && <span> ({post.authorFullName})</span>}
                    {post.categoryNames && post.categoryNames.length > 0 && (
                      <span> · 📂 {post.categoryNames.join(', ')}</span>
                    )}
                    <span> · {new Date(post.createdAt).toLocaleDateString('vi-VN')}</span>
                    <span> · 💬 {post.commentCount}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {currentUser && currentUser.username !== post.authorUsername && (
                    <ReportButton contentType="FORUM_POST" contentId={post.id} compact />
                  )}
                  {currentUser?.username === post.authorUsername && (
                    <button className="btn btn-sm" style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: 'none', fontSize: '0.7rem', padding: '2px 6px' }}
                      onClick={() => handleDelete(post.id)}>✕</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
