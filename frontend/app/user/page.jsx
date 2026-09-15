'use client';

import React, { useState, useEffect } from 'react';
import AppShell, { useAppShell } from '../AppShell';
import { userProfileApi, categorySkillsApi, resourcesApi, banksApi } from '../../src/api';
import { avatarSrc, bannerSrc, PLACEHOLDER_AVATAR, PLACEHOLDER_BANNER } from '../../src/imageUrls';
import MembershipSection from './MembershipSection';

export default function SettingsPage() {
  return (
    <AppShell>
      <SettingsInner />
    </AppShell>
  );
}

function SettingsInner() {
  const { currentUser, loadingUser, retryFetchUser } = useAppShell();
  return <SettingsView currentUser={currentUser} loadingUser={loadingUser} retryFetchUser={retryFetchUser} />;
}

function SettingsView({ currentUser, loadingUser, retryFetchUser }) {
  const [activeSection, setActiveSection] = useState('profile');

  if (loadingUser) {
    return (
      <div className="fade-in" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh', color: 'var(--text-secondary)' }}>
        <div className="gradient-text" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Đang tải...</div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="fade-in" style={{ padding: '30px', textAlign: 'center', color: 'var(--text-secondary)' }}>
        Vui lòng đăng nhập để truy cập trang này.
      </div>
    );
  }

  const sections = [
    { key: 'profile', label: 'Thông tin tài khoản', icon: '👤' },
    { key: 'password', label: 'Đổi mật khẩu', icon: '🔒' },
    { key: 'skills', label: 'Kỹ năng', icon: '⚡' },
    { key: 'bank', label: 'Tài khoản ngân hàng', icon: '🏦' },
    { key: 'membership', label: 'Gói thành viên', icon: '💎' },
  ];

  return (
    <div className="fade-in" style={{ padding: '30px', maxWidth: '900px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '30px' }}>
        <h1 style={{ fontSize: '1.8rem', display: 'flex', alignItems: 'center', gap: '12px', margin: 0 }}>
          <span style={{ color: 'var(--primary)' }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
          </span>
          Cài đặt tài khoản
        </h1>
        <p style={{ color: 'var(--text-secondary)', margin: '8px 0 0 0' }}>Quản lý thông tin cá nhân, mật khẩu và kỹ năng của bạn.</p>
      </div>

      {/* Section Tabs */}
      <div className="glass-panel" style={{ display: 'flex', gap: '4px', padding: '6px', marginBottom: '24px', borderRadius: '14px' }}>
        {sections.map(s => (
          <button
            key={s.key}
            onClick={() => setActiveSection(s.key)}
            style={{
              flex: 1, padding: '12px 16px', borderRadius: '10px', border: 'none',
              background: activeSection === s.key ? 'var(--primary)' : 'transparent',
              color: activeSection === s.key ? '#fff' : 'var(--text-secondary)',
              fontWeight: activeSection === s.key ? '700' : '500',
              cursor: 'pointer', fontSize: '0.9rem', transition: 'all 0.2s',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            }}
          >
            <span>{s.icon}</span> {s.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {activeSection === 'profile' && <ProfileSection currentUser={currentUser} />}
      {activeSection === 'password' && <PasswordSection />}
      {activeSection === 'skills' && <SkillsSection />}
      {activeSection === 'bank' && <BankSection currentUser={currentUser} retryFetchUser={retryFetchUser} />}
      {activeSection === 'membership' && <MembershipSection currentUser={currentUser} />}
    </div>
  );
}

/* ─── Profile Section ──────────────────────────────────── */
function ProfileSection({ currentUser }) {
  const [form, setForm] = useState({
    fullname: '',
    email: '',
    avatar: null,   // ResourceDto hiện tại
    banner: null,   // ResourceDto hiện tại
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [bannerFile, setBannerFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [bannerPreview, setBannerPreview] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (currentUser) {
      setForm({
        fullname: currentUser.fullname || '',
        email: currentUser.email || '',
        avatar: currentUser.avatar || null,
        banner: currentUser.banner || null,
      });
    }
  }, [currentUser]);

  useEffect(() => () => {
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    if (bannerPreview) URL.revokeObjectURL(bannerPreview);
  }, [avatarPreview, bannerPreview]);

  const handlePickAvatar = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handlePickBanner = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBannerFile(file);
    if (bannerPreview) URL.revokeObjectURL(bannerPreview);
    setBannerPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const payload = {
        fullname: form.fullname,
        email: form.email,
      };
      // Upload ảnh mới nếu người dùng đã chọn tệp
      if (avatarFile) {
        const up = await resourcesApi.upload(avatarFile, 'PROFILE');
        payload.avatar = { id: up.data.id };
      }
      if (bannerFile) {
        const up = await resourcesApi.upload(bannerFile, 'PROFILE');
        payload.banner = { id: up.data.id };
      }
      await userProfileApi.updateProfile(payload);
      setMessage({ type: 'success', text: 'Cập nhật thông tin thành công!' });
      setTimeout(() => window.location.reload(), 1500);
    } catch (err) {
      setMessage({ type: 'error', text: 'Lỗi: ' + (err.response?.data?.message || err.message) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '28px' }}>
      <h3 style={{ margin: '0 0 6px 0', fontSize: '1.1rem' }}>Thông tin cá nhân</h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '0 0 20px 0' }}>Cập nhật thông tin hiển thị trên hồ sơ của bạn.</p>

      {message && (
        <div style={{
          padding: '12px 16px', borderRadius: '10px', marginBottom: '16px', fontSize: '0.85rem',
          background: message.type === 'success' ? 'rgba(34,197,94,0.12)' : 'rgba(244,63,94,0.12)',
          border: `1px solid ${message.type === 'success' ? 'rgba(34,197,94,0.25)' : 'rgba(244,63,94,0.25)'}`,
          color: message.type === 'success' ? 'var(--success)' : 'var(--error)',
        }}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        {/* Avatar upload */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <img
            src={avatarPreview || avatarSrc(currentUser?.username, !!currentUser?.avatar?.id)}
            alt="Avatar"
            style={{ width: '72px', height: '72px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--border-subtle)' }}
            onError={e => { e.target.src = PLACEHOLDER_AVATAR; }}
          />
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Ảnh đại diện</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '10px', cursor: 'pointer', fontSize: '0.85rem', background: 'rgba(99,102,241,0.1)', color: 'var(--primary)', border: '1px solid rgba(99,102,241,0.3)' }}>
                📷 {avatarFile ? 'Đổi ảnh' : 'Chọn ảnh đại diện'}
                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePickAvatar} />
              </label>
              {avatarFile && (
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  {avatarFile.name}
                  <span style={{ cursor: 'pointer', marginLeft: '6px', color: '#ef4444' }}
                    onClick={() => { setAvatarFile(null); setAvatarPreview(null); }}>✕</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Banner upload */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{
            width: '72px', height: '48px', borderRadius: '8px', overflow: 'hidden', flexShrink: 0,
            border: '2px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', color: 'var(--text-muted)',
          }}>
            <img
              src={bannerPreview || bannerSrc(currentUser?.username, !!currentUser?.banner?.id)}
              alt="Banner"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={e => { e.target.src = PLACEHOLDER_BANNER; }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Ảnh bìa (Banner)</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '10px', cursor: 'pointer', fontSize: '0.85rem', background: 'rgba(99,102,241,0.1)', color: 'var(--primary)', border: '1px solid rgba(99,102,241,0.3)' }}>
                🖼️ {bannerFile ? 'Đổi ảnh' : 'Chọn ảnh bìa'}
                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePickBanner} />
              </label>
              {bannerFile && (
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  {bannerFile.name}
                  <span style={{ cursor: 'pointer', marginLeft: '6px', color: '#ef4444' }}
                    onClick={() => { setBannerFile(null); setBannerPreview(null); }}>✕</span>
                </span>
              )}
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Tên đăng nhập</label>
            <input
              disabled
              style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-muted)', fontSize: '0.9rem', opacity: 0.6 }}
              value={currentUser?.username || ''}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Họ và tên</label>
            <input
              style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
              value={form.fullname}
              onChange={e => setForm({ ...form, fullname: e.target.value })}
              placeholder="Nhập họ và tên"
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Email</label>
            <input
              disabled
              style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-muted)', fontSize: '0.9rem' }}
              value={form.email}
                // onChange={e => setForm({ ...form, email: e.target.value })}
                // placeholder="Nhập email"
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ─── Password Section ─────────────────────────────────── */
function PasswordSection() {
  const [form, setForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) {
      setMessage({ type: 'error', text: 'Mật khẩu mới không khớp.' });
      return;
    }
    if (form.newPassword.length < 3) {
      setMessage({ type: 'error', text: 'Mật khẩu phải có ít nhất 3 ký tự.' });
      return;
    }
    setSaving(true);
    setMessage(null);
    userProfileApi.changePassword({ oldPassword: form.oldPassword, newPassword: form.newPassword })
      .then(() => {
        setMessage({ type: 'success', text: 'Đổi mật khẩu thành công!' });
        setForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
      })
      .catch(err => {
        const msg = err.response?.data?.message || err.message;
        setMessage({ type: 'error', text: 'Lỗi: ' + msg });
      })
      .finally(() => setSaving(false));
  };

  return (
    <div className="glass-panel" style={{ padding: '28px' }}>
      <h3 style={{ margin: '0 0 6px 0', fontSize: '1.1rem' }}>Đổi mật khẩu</h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '0 0 20px 0' }}>Thay đổi mật khẩu đăng nhập của bạn.</p>

      {message && (
        <div style={{
          padding: '12px 16px', borderRadius: '10px', marginBottom: '16px', fontSize: '0.85rem',
          background: message.type === 'success' ? 'rgba(34,197,94,0.12)' : 'rgba(244,63,94,0.12)',
          border: `1px solid ${message.type === 'success' ? 'rgba(34,197,94,0.25)' : 'rgba(244,63,94,0.25)'}`,
          color: message.type === 'success' ? 'var(--success)' : 'var(--error)',
        }}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '450px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Mật khẩu cũ</label>
          <input
            type="password"
            required
            style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
            value={form.oldPassword}
            onChange={e => setForm({ ...form, oldPassword: e.target.value })}
            placeholder="Nhập mật khẩu hiện tại"
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Mật khẩu mới</label>
          <input
            type="password"
            required
            style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
            value={form.newPassword}
            onChange={e => setForm({ ...form, newPassword: e.target.value })}
            placeholder="Nhập mật khẩu mới"
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Xác nhận mật khẩu mới</label>
          <input
            type="password"
            required
            style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
            value={form.confirmPassword}
            onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
            placeholder="Nhập lại mật khẩu mới"
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Đang xử lý...' : 'Đổi mật khẩu'}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ─── Skills Section ───────────────────────────────────── */
function SkillsSection() {
  const [skills, setSkills] = useState([]);
  const [allSkills, setAllSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ skillId: '', level: 3, yearOfExperience: 1 });
  const [editForm, setEditForm] = useState({ level: 3, yearOfExperience: 1 });
  const [message, setMessage] = useState(null);

  const fetchSkills = () => {
    setLoading(true);
    Promise.all([
      userProfileApi.getSkills(),
      categorySkillsApi.getSkills()
    ])
      .then(([skillsRes, allSkillsRes]) => {
        setSkills(skillsRes.data);
        setAllSkills(allSkillsRes.data);
      })
      .catch(err => console.error('Lỗi khi tải kỹ năng:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchSkills(); }, []);

  const getSkillName = (skillId) => {
    const skill = allSkills.find(s => s.id === skillId);
    return skill ? skill.name : 'Đang tải...';
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.skillId) return;
    userProfileApi.addSkill({
      skillId: parseInt(form.skillId),
      level: parseInt(form.level),
      yearOfExperience: parseInt(form.yearOfExperience),
    })
      .then(() => {
        fetchSkills();
        setShowAddForm(false);
        setForm({ skillId: '', level: 3, yearOfExperience: 1 });
        setMessage({ type: 'success', text: 'Thêm kỹ năng thành công!' });
        setTimeout(() => setMessage(null), 3000);
      })
      .catch(err => {
        setMessage({ type: 'error', text: 'Lỗi: ' + (err.response?.data?.message || err.message) });
        setTimeout(() => setMessage(null), 3000);
      });
  };

  const handleUpdate = (skillId) => {
    userProfileApi.updateSkill({
      skillId: parseInt(skillId),
      level: parseInt(editForm.level),
      yearOfExperience: parseInt(editForm.yearOfExperience),
    })
      .then(() => {
        fetchSkills();
        setEditingId(null);
        setMessage({ type: 'success', text: 'Cập nhật kỹ năng thành công!' });
        setTimeout(() => setMessage(null), 3000);
      })
      .catch(err => {
        setMessage({ type: 'error', text: 'Lỗi: ' + (err.response?.data?.message || err.message) });
        setTimeout(() => setMessage(null), 3000);
      });
  };

  const handleRemove = (skillId) => {
    if (!confirm('Bạn có chắc chắn muốn xóa kỹ năng này?')) return;
    userProfileApi.removeSkill(skillId)
      .then(() => {
        fetchSkills();
        setMessage({ type: 'success', text: 'Xóa kỹ năng thành công!' });
        setTimeout(() => setMessage(null), 3000);
      })
      .catch(err => {
        setMessage({ type: 'error', text: 'Lỗi: ' + (err.response?.data?.message || err.message) });
        setTimeout(() => setMessage(null), 3000);
      });
  };

  const startEdit = (skill) => {
    setEditingId(skill.skillId);
    setEditForm({ level: skill.level, yearOfExperience: skill.yearOfExperience });
  };

  const availableSkills = allSkills.filter(s => !skills.some(us => us.skillId === s.id));

  const levelLabel = (lv) => {
    const labels = ['', 'Cơ bản', 'Sơ cấp', 'Trung cấp', 'Cao cấp', 'Chuyên gia'];
    return labels[lv] || lv;
  };

  return (
    <div className="glass-panel" style={{ padding: '28px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Kỹ năng của tôi</h3>
        <button className="btn btn-sm btn-primary" onClick={() => setShowAddForm(!showAddForm)}>
          {showAddForm ? '✕ Hủy' : '+ Thêm kỹ năng'}
        </button>
      </div>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '0 0 20px 0' }}>Quản lý các kỹ năng chuyên môn của bạn.</p>

      {message && (
        <div style={{
          padding: '12px 16px', borderRadius: '10px', marginBottom: '16px', fontSize: '0.85rem',
          background: message.type === 'success' ? 'rgba(34,197,94,0.12)' : 'rgba(244,63,94,0.12)',
          border: `1px solid ${message.type === 'success' ? 'rgba(34,197,94,0.25)' : 'rgba(244,63,94,0.25)'}`,
          color: message.type === 'success' ? 'var(--success)' : 'var(--error)',
        }}>
          {message.text}
        </div>
      )}

      {/* Add Skill Form */}
      {showAddForm && (
        <form onSubmit={handleAdd} style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', padding: '16px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', marginBottom: '20px', flexWrap: 'wrap' }}>
          <div style={{ flex: '1', minWidth: '180px' }}>
            <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Kỹ năng</label>
            <select
              required
              style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
              value={form.skillId}
              onChange={e => setForm({ ...form, skillId: e.target.value })}
            >
              <option value="">-- Chọn kỹ năng --</option>
              {availableSkills.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div style={{ minWidth: '100px' }}>
            <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Cấp độ (1-5)</label>
            <input
              type="number" min="1" max="5" required
              style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
              value={form.level}
              onChange={e => setForm({ ...form, level: e.target.value })}
            />
          </div>
          <div style={{ minWidth: '100px' }}>
            <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Năm KN</label>
            <input
              type="number" min="0" max="50" required
              style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
              value={form.yearOfExperience}
              onChange={e => setForm({ ...form, yearOfExperience: e.target.value })}
            />
          </div>
          <button type="submit" className="btn btn-primary">Thêm</button>
        </form>
      )}

      {/* Skills List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>Đang tải...</div>
      ) : skills.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
          Bạn chưa có kỹ năng nào. Hãy thêm kỹ năng đầu tiên!
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {skills.map(skill => (
            <div key={skill.skillId} className="glass-panel" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              {editingId === skill.skillId ? (
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', flex: 1, flexWrap: 'wrap' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Cấp độ</label>
                    <input type="number" min="1" max="5"
                      style={{ width: '80px', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.85rem' }}
                      value={editForm.level}
                      onChange={e => setEditForm({ ...editForm, level: e.target.value })}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Năm KN</label>
                    <input type="number" min="0" max="50"
                      style={{ width: '80px', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.85rem' }}
                      value={editForm.yearOfExperience}
                      onChange={e => setEditForm({ ...editForm, yearOfExperience: e.target.value })}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button className="btn btn-sm btn-primary" onClick={() => handleUpdate(skill.skillId)}>Lưu</button>
                    <button className="btn btn-sm btn-ghost" onClick={() => setEditingId(null)}>Hủy</button>
                  </div>
                </div>
              ) : (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{
                      width: '40px', height: '40px', borderRadius: '10px',
                      background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: '#fff', fontWeight: 'bold', fontSize: '1rem'
                    }}>
                      {skill.skillName?.charAt(0) || '?'}
                    </div>
                    <div>
                      <div style={{ fontWeight: '600', fontSize: '0.95rem' }}>{skill.skillName || getSkillName(skill.skillId)}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          Cấp độ: {skill.level}/5
                        </span>
                        <span style={{ width: '60px', height: '6px', borderRadius: '3px', background: 'rgba(255,255,255,0.08)', display: 'inline-block', overflow: 'hidden', verticalAlign: 'middle' }}>
                          <span style={{ display: 'block', height: '100%', width: `${skill.level * 20}%`, borderRadius: '3px', background: 'var(--primary)' }}></span>
                        </span>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          {skill.yearOfExperience} năm
                        </span>
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button className="btn btn-sm btn-outline" onClick={() => startEdit(skill)} title="Chỉnh sửa">
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                    </button>
                    <button className="btn btn-sm" style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.2)', color: 'var(--error)', padding: '6px 10px' }}
                      onClick={() => handleRemove(skill.skillId)} title="Xóa">
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Bank Account Section ─────────────────────────────── */
function BankSection({ currentUser, retryFetchUser }) {
  const [banks, setBanks] = useState([]);
  const [loadingBanks, setLoadingBanks] = useState(true);
  const [bankBin, setBankBin] = useState(currentUser?.bankBin || '');
  const [accountNumber, setAccountNumber] = useState(currentUser?.bankAccountNumber || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  // Trạng thái tải logo ngân hàng: nếu CDN lỗi thì hiển thị chữ viết tắt thay cho ảnh
  const [logoOk, setLogoOk] = useState(true);

  useEffect(() => {
    banksApi.getBanks()
      .then(res => {
        const list = Array.isArray(res.data) ? res.data : [];
        setBanks(list);
        // Nếu user đã lưu NH nhưng chưa có trong danh sách (bin thủ công) thì vẫn hiển thị
        if (currentUser?.bankBin && !list.find(b => b.bin === currentUser.bankBin)) {
          setBanks(prev => [{ bin: currentUser.bankBin, code: '', shortName: currentUser.bankBin, name: `Ngân hàng ${currentUser.bankBin}`, logo: '' }, ...prev]);
        }
      })
      .catch(err => setMessage({ type: 'error', text: 'Lỗi tải danh sách ngân hàng: ' + (err.response?.data?.message || err.message) }))
      .finally(() => setLoadingBanks(false));
  }, [currentUser?.bankBin]);

  const selectedBank = banks.find(b => b.bin === bankBin);
  const bankInitials = (selectedBank?.shortName || selectedBank?.code || '?')
    .replace(/[^0-9A-Za-z]/g, '')
    .slice(0, 4)
    .toUpperCase();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!bankBin) { setMessage({ type: 'error', text: 'Vui lòng chọn ngân hàng.' }); return; }
    if (!accountNumber || !accountNumber.trim()) { setMessage({ type: 'error', text: 'Vui lòng nhập số tài khoản.' }); return; }
    if (!/^[0-9A-Za-z]{8,20}$/.test(accountNumber.trim())) { setMessage({ type: 'error', text: 'Số tài khoản phải gồm 8–20 ký tự (chỉ chữ số và chữ cái A-Z).' }); return; }
    setSaving(true);
    setMessage(null);
    try {
      const res = await userProfileApi.updateBank({ bankBin, bankAccountNumber: accountNumber.trim().toUpperCase() });
      void res;
      // Làm mới currentUser trên toàn app (header/bell)
      if (retryFetchUser) retryFetchUser();
      setMessage({
        type: 'success',
        text: 'Đã lưu thông tin tài khoản ngân hàng.',
      });
    } catch (err) {
      setMessage({ type: 'error', text: 'Lỗi: ' + (err.response?.data?.message || err.message) });
    } finally {
      setSaving(false);
    }
  };

  const handleClear = async () => {
    if (!window.confirm('Bạn có chắc muốn gỡ thông tin tài khoản ngân hàng?')) return;
    setSaving(true);
    setMessage(null);
    try {
      await userProfileApi.clearBank();
      setBankBin('');
      setAccountNumber('');
      if (retryFetchUser) retryFetchUser();
      setMessage({ type: 'success', text: 'Đã xóa thông tin tài khoản ngân hàng.' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Lỗi: ' + (err.response?.data?.message || err.message) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '28px' }}>
      <h3 style={{ margin: '0 0 6px 0', fontSize: '1.1rem' }}>Tài khoản ngân hàng</h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '0 0 20px 0' }}>
        Thông tin này dùng để nhận thanh toán khi giao dịch hoàn thành. Hãy đảm bảo số tài khoản
        thuộc về chính bạn.
      </p>

      {currentUser?.bankVerified && (
        <div style={{
          padding: '12px 16px', borderRadius: '10px', marginBottom: '18px', fontSize: '0.85rem',
          background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)', color: 'var(--success)',
        }}>
          ✅ Đã lưu tài khoản ngân hàng nhận thanh toán.
        </div>
      )}

      {message && (
        <div style={{
          padding: '12px 16px', borderRadius: '10px', marginBottom: '16px', fontSize: '0.85rem',
          background: message.type === 'success' ? 'rgba(34,197,94,0.12)' : 'rgba(244,63,94,0.12)',
          border: `1px solid ${message.type === 'success' ? 'rgba(34,197,94,0.25)' : 'rgba(244,63,94,0.25)'}`,
          color: message.type === 'success' ? 'var(--success)' : 'var(--error)',
        }}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '520px' }}>
        {/* Chọn ngân hàng */}
        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
            Ngân hàng *
          </label>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            {/* Logo ngân hàng: luôn hiển thị — ảnh từ CDN VietQR, nếu tải lỗi thì hiện chữ viết tắt */}
            <div style={{ width: '44px', height: '44px', flexShrink: 0, borderRadius: '8px', background: '#fff', padding: '4px', border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              {selectedBank?.logo && logoOk ? (
                <img
                  src={selectedBank.logo}
                  alt={selectedBank.shortName || bankBin}
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  onError={() => setLogoOk(false)}
                />
              ) : (
                <span style={{ fontWeight: 700, fontSize: '0.72rem', color: '#0f172a', textAlign: 'center', lineHeight: 1.1 }}>
                  {selectedBank ? bankInitials : '🏦'}
                </span>
              )}
            </div>
            <select
              value={bankBin}
              onChange={e => { setBankBin(e.target.value); setLogoOk(true); }}
              style={{ flex: 1, padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
              disabled={loadingBanks}
            >
              <option value="">{loadingBanks ? 'Đang tải danh sách ngân hàng…' : '— Chọn ngân hàng —'}</option>
              {banks.map(b => (
                <option key={b.bin} value={b.bin}>{b.shortName} ({b.name})</option>
              ))}
            </select>
          </div>
        </div>

        {/* Số tài khoản */}
        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
            Số tài khoản *
          </label>
          <input
            value={accountNumber}
            onChange={e => setAccountNumber(e.target.value.replace(/\s+/g, ''))}
            placeholder="Nhập số tài khoản ngân hàng"
            style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem', boxSizing: 'border-box' }}
          />
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '6px' }}>
            Số tài khoản nhận thanh toán của bạn (chỉ chữ số, không dấu cách).
          </div>
        </div>

        {/* Nút lưu / xóa */}
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          {currentUser?.bankAccountNumber && (
            <button type="button" className="btn btn-outline" onClick={handleClear} disabled={saving} style={{ color: 'var(--error)' }}>
              Gỡ tài khoản
            </button>
          )}
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Đang lưu…' : 'Lưu thông tin'}
          </button>
        </div>
      </form>
    </div>
  );
}
