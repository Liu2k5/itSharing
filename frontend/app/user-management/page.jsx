'use client';

import React, { useState, useEffect, useMemo } from 'react';
import AppShell, { useAppShell } from '../AppShell';
import { userManagementApi, membershipApi } from '../../src/api';
import { avatarSrc, handleAvatarError } from '../../src/imageUrls';
import SearchBox from '../SearchBox';
import Pagination, { usePagination } from '../Pagination';
import PasswordInput from '../PasswordInput';

// alias cho tương thích với các lời gọi usersApi trong file
const usersApi = userManagementApi;

export default function UserPage() {
  return (
    <AppShell>
      <UserInner />
    </AppShell>
  );
}

function UserInner() {
  const { currentUser, loadingUser } = useAppShell();
  return <UserView currentUser={currentUser} loadingUser={loadingUser} />;
}

function UserView({ currentUser, loadingUser }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  // Create form state
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    fullname: '',
    citizenId: '',
    roles: ['MEMBER'],
  });

  // Edit roles state
  const [editRoles, setEditRoles] = useState([]);
  // Gói đang được cập nhật (để disable select)
  const [savingPackage, setSavingPackage] = useState(null);

  // Tìm kiếm + phân trang
  const [keyword, setKeyword] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [pageSize, setPageSize] = useState(10);

  const fetchUsers = () => {
    setLoading(true);
    userManagementApi.getAll()
      .then(res => setUsers(res.data))
      .catch(err => console.error('Lỗi khi tải danh sách users:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreate = (e) => {
    e.preventDefault();
    usersApi.create(formData)
      .then(() => {
        fetchUsers();
        setShowCreateForm(false);
        setFormData({ username: '', password: '', fullname: '', citizenId: '', roles: ['MEMBER'] });
        window.__appPopup('Tạo người dùng thành công.', 'success');
      })
      .catch(err => window.__appPopup('Lỗi khi tạo user: ' + (err.response?.data?.message || err.message)));
  };

  /**
   * Đổi GÓI người dùng (Free / Bạc / Vàng) — chỉ Admin/Moderator.
   * Gói trả phí dùng thời hạn mặc định của gói (Bạc 180 ngày, Vàng 365 ngày).
   */
  const handleChangePackage = (user, code) => {
    setSavingPackage(user.username);
    membershipApi.setUserPackage(user.username, code)
      .then(() => {
        fetchUsers();
        window.__appPopup(`Đã đặt gói ${code} cho @${user.username}.`, 'success');
      })
      .catch(err => window.__appPopup('Lỗi khi đổi gói: ' + (err.response?.data?.message || err.message)))
      .finally(() => setSavingPackage(null));
  };

  const handleToggleEnable = (user) => {    if (user.enabled) {
      usersApi.disable(user.username)
        .then(() => {
          fetchUsers();
          window.__appPopup('Cập nhật trạng thái người dùng thành công.', 'success');
        })
        .catch(err => window.__appPopup('Lỗi: ' + (err.response?.data?.message || err.message)));
    } else {
      usersApi.enable(user.username)
        .then(() => {
          fetchUsers();
          window.__appPopup('Cập nhật trạng thái người dùng thành công.', 'success');
        })
        .catch(err => window.__appPopup('Lỗi: ' + (err.response?.data?.message || err.message)));
    }
  };

  const handleEditRoles = (user) => {
    setEditingUser(user.username);
    setEditRoles([...user.roles]);
  };

  const handleSaveRoles = () => {
    usersApi.update(editingUser, { roles: editRoles })
      .then(() => {
        fetchUsers();
        setEditingUser(null);
        window.__appPopup('Cập nhật quyền người dùng thành công.', 'success');
      })
      .catch(err => window.__appPopup('Lỗi khi cập nhật roles: ' + (err.response?.data?.message || err.message)));
  };

  const handleDelete = (username) => {
    usersApi.delete(username)
      .then(() => {
        fetchUsers();
        setConfirmDelete(null);
        window.__appPopup('Xóa người dùng thành công.', 'success');
      })
      .catch(err => window.__appPopup('Lỗi khi xóa user: ' + (err.response?.data?.message || err.message)));
  };

  const handleRoleToggle = (role) => {
    setEditRoles(prev =>
      prev.includes(role) ? prev.filter(r => r !== role) : [...prev, role]
    );
  };

  const allRoles = ['ADMIN', 'MODERATOR', 'MEMBER'];

  /**
   * Lọc theo từ khoá (tên đăng nhập / họ tên / email / vai trò / gói) + 2 bộ lọc nhanh
   * theo vai trò và trạng thái tài khoản.
   */
  const filteredUsers = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return users.filter(user => {
      if (roleFilter !== 'ALL' && !user.roles?.includes(roleFilter)) return false;
      if (statusFilter === 'ACTIVE' && !user.enabled) return false;
      if (statusFilter === 'LOCKED' && user.enabled) return false;
      if (!q) return true;
      const haystack = [
        user.username,
        user.fullname,
        user.email,
        user.packageCode,
        user.packageLabel,
        ...(user.roles || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [users, keyword, roleFilter, statusFilter]);

  const {
    page, setPage, pageCount, pageItems, total, from, to,
  } = usePagination(filteredUsers, pageSize);

  /** Giữ bộ lọc và trang luôn đồng bộ khi người dùng thay đổi điều kiện tìm kiếm. */
  const handleKeywordChange = (value) => {
    setKeyword(value);
    setPage(1);
  };

  const handleRoleFilterChange = (value) => {
    setRoleFilter(value);
    setPage(1);
  };

  const handleStatusFilterChange = (value) => {
    setStatusFilter(value);
    setPage(1);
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
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
            </span>
            Quản lý người dùng
          </h1>
          <p style={{ color: 'var(--text-secondary)', margin: '8px 0 0 0' }}>Quản lý tài khoản, phân quyền và trạng thái người dùng.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreateForm(!showCreateForm)}>
          {showCreateForm ? '✕ Hủy' : '+ Thêm người dùng'}
        </button>
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '1.1rem' }}>Thêm người dùng mới</h3>
          <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Tên đăng nhập *</label>
              <input
                style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
                value={formData.username}
                onChange={e => setFormData({ ...formData, username: e.target.value })}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Mật khẩu *</label>
              <PasswordInput
                value={formData.password}
                onChange={e => setFormData({ ...formData, password: e.target.value })}
                placeholder="Nhập mật khẩu..."
                autoComplete="new-password"
                required
                inputStyle={{ padding: '10px 46px 10px 14px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Họ và tên</label>
              <input
                style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
                value={formData.fullname}
                onChange={e => setFormData({ ...formData, fullname: e.target.value })}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Email</label>
              <input
                style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
                value={formData.citizenId}
                onChange={e => setFormData({ ...formData, citizenId: e.target.value })}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Vai trò</label>
              <div style={{ display: 'flex', gap: '12px', padding: '10px 0' }}>
                {allRoles.map(role => (
                  <label key={role} style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '0.9rem' }}>
                    <input
                      type="checkbox"
                      checked={formData.roles.includes(role)}
                      onChange={() => setFormData(prev => ({
                        ...prev,
                        roles: prev.roles.includes(role)
                          ? prev.roles.filter(r => r !== role)
                          : [...prev.roles, role]
                      }))}
                    />
                    {role}
                  </label>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', gridColumn: '1 / -1' }}>
              <button type="submit" className="btn btn-primary">Tạo người dùng</button>
            </div>
          </form>
        </div>
      )}

      {/* Tìm kiếm + bộ lọc */}
      <div className="glass-panel" style={{ padding: '16px 20px', marginBottom: '18px', display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center' }}>
        <SearchBox
          value={keyword}
          onChange={handleKeywordChange}
          placeholder="Tìm theo tên đăng nhập, họ tên, email, vai trò hoặc gói..."
          style={{ flex: '1 1 320px', minWidth: '240px' }}
        />
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
          Vai trò
          <select
            value={roleFilter}
            onChange={e => handleRoleFilterChange(e.target.value)}
            style={{ padding: '8px 10px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.82rem' }}
          >
            <option value="ALL">Tất cả</option>
            {allRoles.map(role => (
              <option key={role} value={role}>{role}</option>
            ))}
          </select>
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
          Trạng thái
          <select
            value={statusFilter}
            onChange={e => handleStatusFilterChange(e.target.value)}
            style={{ padding: '8px 10px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.82rem' }}
          >
            <option value="ALL">Tất cả</option>
            <option value="ACTIVE">Hoạt động</option>
            <option value="LOCKED">Đã khóa</option>
          </select>
        </label>
        {(keyword || roleFilter !== 'ALL' || statusFilter !== 'ALL') && (
          <button
            className="btn btn-sm btn-outline"
            onClick={() => { setKeyword(''); setRoleFilter('ALL'); setStatusFilter('ALL'); setPage(1); }}
          >
            ✕ Xoá bộ lọc
          </button>
        )}
      </div>

      {/* Users Table */}
      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '600' }}>Người dùng</th>
                <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '600' }}>Tên đăng nhập</th>
                <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '600' }}>Vai trò</th>
                <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '600' }}>Gói</th>
                <th style={{ padding: '16px 20px', textAlign: 'center', fontWeight: '600' }}>Trạng thái</th>
                <th style={{ padding: '16px 20px', textAlign: 'center', fontWeight: '600' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Đang tải...</td>
                </tr>
              ) : pageItems.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    {users.length === 0
                      ? 'Chưa có người dùng nào.'
                      : 'Không tìm thấy người dùng nào khớp với bộ lọc hiện tại.'}
                  </td>
                </tr>
              ) : (
                pageItems.map((user, idx) => (
                  <tr key={user.username} style={{ borderBottom: idx < pageItems.length - 1 ? '1px solid var(--border-subtle)' : 'none', transition: 'background 0.2s' }}
                    onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                    onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img src={avatarSrc(user.username, !!user.avatar?.id)} alt="" style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-subtle)' }}
                          onError={handleAvatarError} />
                        <div>
                          <div style={{ fontWeight: '600' }}>{user.fullname}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '14px 20px', color: 'var(--text-secondary)' }}>@{user.username}</td>
                    <td style={{ padding: '14px 20px' }}>
                      {editingUser === user.username ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {allRoles.map(role => (
                            <label key={role} style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '0.85rem' }}>
                              <input
                                type="checkbox"
                                checked={editRoles.includes(role)}
                                onChange={() => handleRoleToggle(role)}
                              />
                              {role}
                            </label>
                          ))}
                          <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
                            <button className="btn btn-sm btn-primary" onClick={handleSaveRoles}>Lưu</button>
                            <button className="btn btn-sm btn-ghost" onClick={() => setEditingUser(null)}>Hủy</button>
                          </div>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {user.roles?.map(role => (
                            <span key={role} className={`badge ${role === 'ADMIN' ? 'badge-primary' : role === 'MODERATOR' ? 'badge-secondary' : 'badge-success'}`}>
                              {role}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      {/* Gói người dùng: Free / Bạc / Vàng (áp dụng cho MEMBER; Admin/Moderator không giới hạn) */}
                      <select
                        value={user.packageCode || 'FREE'}
                        disabled={user.roles?.includes('ADMIN') || user.roles?.includes('MODERATOR') || savingPackage === user.username}
                        onChange={e => handleChangePackage(user, e.target.value)}
                        style={{
                          padding: '6px 10px', borderRadius: '8px', fontSize: '0.8rem',
                          background: 'rgba(255,255,255,0.04)', color: 'var(--text-primary)',
                          border: '1px solid var(--border-subtle)', cursor: 'pointer',
                        }}
                        title={user.packageExpiresAt ? `Hết hạn: ${new Date(user.packageExpiresAt).toLocaleDateString('vi-VN')}` : 'Gói miễn phí'}
                      >
                        <option value="FREE">🆓 Free</option>
                        <option value="SILVER">🥈 Bạc</option>
                        <option value="GOLD">🥇 Vàng</option>
                      </select>
                      {user.packageExpiresAt && (
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                          Hết hạn {new Date(user.packageExpiresAt).toLocaleDateString('vi-VN')}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                      <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: '6px',
                        padding: '4px 12px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: '600',
                        background: user.enabled ? 'rgba(34,197,94,0.12)' : 'rgba(244,63,94,0.12)',
                        color: user.enabled ? 'var(--success)' : 'var(--error)',
                        border: `1px solid ${user.enabled ? 'rgba(34,197,94,0.25)' : 'rgba(244,63,94,0.25)'}`
                      }}>
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'currentColor' }}></span>
                        {user.enabled ? 'Hoạt động' : 'Đã khóa'}
                      </span>
                    </td>
                    <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                        <button
                          className="btn btn-sm btn-outline"
                          onClick={() => handleEditRoles(user)}
                          title="Chỉnh sửa vai trò"
                          style={{ padding: '6px 10px' }}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                        </button>
                        <button
                          className="btn btn-sm"
                          style={{
                            padding: '6px 10px',
                            background: user.enabled ? 'rgba(244,63,94,0.12)' : 'rgba(34,197,94,0.12)',
                            border: `1px solid ${user.enabled ? 'rgba(244,63,94,0.25)' : 'rgba(34,197,94,0.25)'}`,
                            color: user.enabled ? 'var(--error)' : 'var(--success)'
                          }}
                          onClick={() => handleToggleEnable(user)}
                          title={user.enabled ? 'Vô hiệu hóa' : 'Kích hoạt'}
                        >
                          {user.enabled ? (
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                          ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 9.9-1"></path></svg>
                          )}
                        </button>
                        {confirmDelete === user.username ? (
                          <div style={{ display: 'flex', gap: '4px' }}>
                            <button className="btn btn-sm" style={{ background: 'var(--error)', color: '#fff', padding: '6px 10px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '0.75rem' }}
                              onClick={() => handleDelete(user.username)}>Xác nhận</button>
                            <button className="btn btn-sm btn-ghost" style={{ padding: '6px 10px' }}
                              onClick={() => setConfirmDelete(null)}>Hủy</button>
                          </div>
                        ) : (
                          <button
                            className="btn btn-sm"
                            style={{ padding: '6px 10px', background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.2)', color: 'var(--error)' }}
                            onClick={() => setConfirmDelete(user.username)}
                            title="Xóa người dùng"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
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

        {/* Phân trang */}
        <div style={{ padding: '0 20px 16px' }}>
          <Pagination
            page={page}
            pageCount={pageCount}
            total={total}
            from={from}
            to={to}
            onChange={setPage}
            pageSize={pageSize}
            onPageSizeChange={(size) => { setPageSize(size); setPage(1); }}
            itemLabel="người dùng"
          />
        </div>
      </div>
    </div>
  );
}
