'use client';

import React, { useState, useEffect } from 'react';
import AppShell, { useAppShell } from '../AppShell';
import { categorySkillsApi } from '../../src/api';

export default function CategorySkillPage() {
  return (
    <AppShell>
      <CategorySkillInner />
    </AppShell>
  );
}

function CategorySkillInner() {
  const { currentUser, loadingUser } = useAppShell();
  return <CategorySkillView currentUser={currentUser} loadingUser={loadingUser} />;
}

function CategorySkillView({ currentUser, loadingUser }) {
  const [activeTab, setActiveTab] = useState('category'); // category | skill

  // ─── Category state ─────────────────────────────
  const [categories, setCategories] = useState([]);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editCategoryId, setEditCategoryId] = useState(null);
  const [categoryName, setCategoryName] = useState('');
  const [deleteCategoryId, setDeleteCategoryId] = useState(null);

  // ─── Skill state ────────────────────────────────
  const [skills, setSkills] = useState([]);
  const [showSkillForm, setShowSkillForm] = useState(false);
  const [editSkillId, setEditSkillId] = useState(null);
  const [skillName, setSkillName] = useState('');
  const [skillCategoryIds, setSkillCategoryIds] = useState([]);
  const [deleteSkillId, setDeleteSkillId] = useState(null);

  const [loading, setLoading] = useState(true);

  // ─── Fetch ──────────────────────────────────────
  const fetchCategories = () => {
    categorySkillsApi.getCategories()
      .then(res => setCategories(res.data))
      .catch(err => console.error('Lỗi khi tải categories:', err));
  };

  const fetchSkills = () => {
    categorySkillsApi.getSkills()
      .then(res => setSkills(res.data))
      .catch(err => console.error('Lỗi khi tải skills:', err));
  };

  const fetchAll = () => {
    setLoading(true);
    Promise.all([
      categorySkillsApi.getCategories(),
      categorySkillsApi.getSkills(),
    ])
      .then(([catRes, sklRes]) => {
        setCategories(catRes.data);
        setSkills(sklRes.data);
      })
      .catch(err => console.error('Lỗi khi tải dữ liệu:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);

  // ─── Category handlers ──────────────────────────
  const resetCategoryForm = () => {
    setCategoryName('');
    setEditCategoryId(null);
    setShowCategoryForm(false);
  };

  const handleEditCategory = (cat) => {
    setEditCategoryId(cat.id);
    setCategoryName(cat.name);
    setShowCategoryForm(true);
  };

  const handleSaveCategory = (e) => {
    e.preventDefault();
    if (!categoryName.trim()) return;
    const promise = editCategoryId
      ? categorySkillsApi.updateCategory(editCategoryId, { name: categoryName })
      : categorySkillsApi.createCategory({ name: categoryName });
    promise
      .then(() => {
        fetchCategories();
        resetCategoryForm();
        window.__appPopup(editCategoryId ? 'Cập nhật danh mục thành công.' : 'Tạo danh mục thành công.', 'success');
      })
      .catch(err => window.__appPopup('Lỗi: ' + (err.response?.data?.message || err.message)));
  };

  const handleDeleteCategory = (id) => {
    categorySkillsApi.deleteCategory(id)
      .then(() => {
        setDeleteCategoryId(null);
        fetchCategories();
        window.__appPopup('Xóa danh mục thành công.', 'success');
      })
      .catch(err => window.__appPopup('Lỗi: ' + (err.response?.data?.message || err.message)));
  };

  // ─── Skill handlers ─────────────────────────────
  const resetSkillForm = () => {
    setSkillName('');
    setSkillCategoryIds([]);
    setEditSkillId(null);
    setShowSkillForm(false);
  };

  const handleEditSkill = (skl) => {
    setEditSkillId(skl.id);
    setSkillName(skl.name);
    setSkillCategoryIds(skl.categoryId || []);
    setShowSkillForm(true);
  };

  const handleSaveSkill = (e) => {
    e.preventDefault();
    if (!skillName.trim()) return;
    const data = { name: skillName, categoryId: skillCategoryIds };
    const promise = editSkillId
      ? categorySkillsApi.updateSkill(editSkillId, data)
      : categorySkillsApi.createSkill(data);
    promise
      .then(() => {
        fetchSkills();
        resetSkillForm();
        window.__appPopup(editSkillId ? 'Cập nhật kỹ năng thành công.' : 'Tạo kỹ năng thành công.', 'success');
      })
      .catch(err => window.__appPopup('Lỗi: ' + (err.response?.data?.message || err.message)));
  };

  const handleDeleteSkill = (id) => {
    categorySkillsApi.deleteSkill(id)
      .then(() => {
        setDeleteSkillId(null);
        fetchSkills();
        window.__appPopup('Xóa kỹ năng thành công.', 'success');
      })
      .catch(err => window.__appPopup('Lỗi: ' + (err.response?.data?.message || err.message)));
  };

  const toggleCategoryId = (id) => {
    setSkillCategoryIds(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  if (loadingUser) {
    return (
      <div className="fade-in" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh', color: 'var(--text-secondary)' }}>
        <div className="gradient-text" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Đang tải thông tin người dùng...</div>
      </div>
    );
  }

  return (
    <div className="fade-in" style={{ padding: '30px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', display: 'flex', alignItems: 'center', gap: '12px', margin: 0 }}>
            <span style={{ color: 'var(--primary)' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>
            </span>
            Danh mục & Kỹ năng
          </h1>
          <p style={{ color: 'var(--text-secondary)', margin: '8px 0 0 0' }}>Quản lý các danh mục (category) và kỹ năng (skill) trong hệ thống.</p>
        </div>
      </div>

      {/* Tab switcher */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
        <button
          className={`btn ${activeTab === 'category' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('category')}
        >
          Danh mục ({categories.length})
        </button>
        <button
          className={`btn ${activeTab === 'skill' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('skill')}
        >
          Kỹ năng ({skills.length})
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>Đang tải...</div>
      ) : activeTab === 'category' ? (
        /* ═══════════════ CATEGORY TAB ═══════════════ */
        <div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
            <button className="btn btn-primary" onClick={() => { resetCategoryForm(); setShowCategoryForm(!showCategoryForm); }}>
              {showCategoryForm ? '✕ Hủy' : '+ Thêm danh mục'}
            </button>
          </div>

          {showCategoryForm && (
            <div className="glass-panel" style={{ padding: '20px', marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 16px 0', fontSize: '1.05rem' }}>
                {editCategoryId ? 'Sửa danh mục' : 'Thêm danh mục mới'}
              </h3>
              <form onSubmit={handleSaveCategory} style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Tên danh mục</label>
                  <input
                    style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
                    value={categoryName}
                    onChange={e => setCategoryName(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary">
                  {editCategoryId ? 'Cập nhật' : 'Tạo'}
                </button>
                {editCategoryId && (
                  <button type="button" className="btn btn-ghost" onClick={resetCategoryForm}>Hủy</button>
                )}
              </form>
            </div>
          )}

          <div className="glass-panel" style={{ overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '600', width: '80px' }}>ID</th>
                  <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '600' }}>Tên danh mục</th>
                  <th style={{ padding: '16px 20px', textAlign: 'center', fontWeight: '600', width: '160px' }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {categories.length === 0 ? (
                  <tr><td colSpan="3" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Chưa có danh mục nào.</td></tr>
                ) : (
                  categories.map((cat, idx) => (
                    <tr key={cat.id} style={{ borderBottom: idx < categories.length - 1 ? '1px solid var(--border-subtle)' : 'none', transition: 'background 0.2s' }}
                      onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                      onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <td style={{ padding: '14px 20px', color: 'var(--text-muted)' }}>#{cat.id}</td>
                      <td style={{ padding: '14px 20px', fontWeight: '500' }}>{cat.name}</td>
                      <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                          <button className="btn btn-sm btn-outline" onClick={() => handleEditCategory(cat)} title="Sửa">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                          </button>
                          {deleteCategoryId === cat.id ? (
                            <div style={{ display: 'flex', gap: '4px' }}>
                              <button className="btn btn-sm" style={{ background: 'var(--error)', color: '#fff', padding: '6px 10px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '0.75rem' }}
                                onClick={() => handleDeleteCategory(cat.id)}>Xác nhận</button>
                              <button className="btn btn-sm btn-ghost" style={{ padding: '6px 10px' }}
                                onClick={() => setDeleteCategoryId(null)}>Hủy</button>
                            </div>
                          ) : (
                            <button className="btn btn-sm" style={{ padding: '6px 10px', background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.2)', color: 'var(--error)' }}
                              onClick={() => setDeleteCategoryId(cat.id)} title="Xóa">
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* ═══════════════ SKILL TAB ═════════════════ */
        <div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
            <button className="btn btn-primary" onClick={() => { resetSkillForm(); setShowSkillForm(!showSkillForm); }}>
              {showSkillForm ? '✕ Hủy' : '+ Thêm kỹ năng'}
            </button>
          </div>

          {showSkillForm && (
            <div className="glass-panel" style={{ padding: '20px', marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 16px 0', fontSize: '1.05rem' }}>
                {editSkillId ? 'Sửa kỹ năng' : 'Thêm kỹ năng mới'}
              </h3>
              <form onSubmit={handleSaveSkill}>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Tên kỹ năng</label>
                  <input
                    style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
                    value={skillName}
                    onChange={e => setSkillName(e.target.value)}
                    required
                  />
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Danh mục</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', padding: '8px 0' }}>
                    {categories.map(cat => (
                      <label key={cat.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '0.9rem', padding: '6px 12px', borderRadius: '8px', border: `1px solid ${skillCategoryIds.includes(cat.id) ? 'var(--primary)' : 'var(--border-subtle)'}`, background: skillCategoryIds.includes(cat.id) ? 'var(--primary-glow)' : 'transparent' }}>
                        <input
                          type="checkbox"
                          checked={skillCategoryIds.includes(cat.id)}
                          onChange={() => toggleCategoryId(cat.id)}
                          style={{ display: 'none' }}
                        />
                        {cat.name}
                      </label>
                    ))}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button type="submit" className="btn btn-primary">{editSkillId ? 'Cập nhật' : 'Tạo'}</button>
                  {editSkillId && <button type="button" className="btn btn-ghost" onClick={resetSkillForm}>Hủy</button>}
                </div>
              </form>
            </div>
          )}

          <div className="glass-panel" style={{ overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '600', width: '80px' }}>ID</th>
                  <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '600' }}>Tên kỹ năng</th>
                  <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '600' }}>Danh mục</th>
                  <th style={{ padding: '16px 20px', textAlign: 'center', fontWeight: '600', width: '160px' }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {skills.length === 0 ? (
                  <tr><td colSpan="4" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Chưa có kỹ năng nào.</td></tr>
                ) : (
                  skills.map((skl, idx) => (
                    <tr key={skl.id} style={{ borderBottom: idx < skills.length - 1 ? '1px solid var(--border-subtle)' : 'none', transition: 'background 0.2s' }}
                      onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                      onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <td style={{ padding: '14px 20px', color: 'var(--text-muted)' }}>#{skl.id}</td>
                      <td style={{ padding: '14px 20px', fontWeight: '500' }}>{skl.name}</td>
                      <td style={{ padding: '14px 20px' }}>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {skl.category?.map(c => (
                            <span key={c} className="badge badge-primary">{c}</span>
                          )) || <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>—</span>}
                        </div>
                      </td>
                      <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                          <button className="btn btn-sm btn-outline" onClick={() => handleEditSkill(skl)} title="Sửa">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                          </button>
                          {deleteSkillId === skl.id ? (
                            <div style={{ display: 'flex', gap: '4px' }}>
                              <button className="btn btn-sm" style={{ background: 'var(--error)', color: '#fff', padding: '6px 10px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '0.75rem' }}
                                onClick={() => handleDeleteSkill(skl.id)}>Xác nhận</button>
                              <button className="btn btn-sm btn-ghost" style={{ padding: '6px 10px' }}
                                onClick={() => setDeleteSkillId(null)}>Hủy</button>
                            </div>
                          ) : (
                            <button className="btn btn-sm" style={{ padding: '6px 10px', background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.2)', color: 'var(--error)' }}
                              onClick={() => setDeleteSkillId(skl.id)} title="Xóa">
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
