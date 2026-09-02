'use client';

import React, { useState, useEffect } from 'react';
import AppShell, { useAppShell } from '../AppShell';
import { rolePermissionsApi } from '../../src/api';

export default function RolePermissionPage() {
  return (
    <AppShell>
      <RolePermissionInner />
    </AppShell>
  );
}

function RolePermissionInner() {
  const { currentUser, loadingUser } = useAppShell();
  return <RolePermissionView currentUser={currentUser} loadingUser={loadingUser} />;
}

function RolePermissionView({ currentUser, loadingUser }) {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [mappings, setMappings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add permission state
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedPermission, setSelectedPermission] = useState('');

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      rolePermissionsApi.getRoles(),
      rolePermissionsApi.getPermissions(),
      rolePermissionsApi.getAll(),
    ])
      .then(([rolesRes, permsRes, mappingsRes]) => {
        setRoles(rolesRes.data);
        setPermissions(permsRes.data);
        setMappings(mappingsRes.data);
      })
      .catch(err => console.error('Lỗi khi tải dữ liệu:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddPermission = () => {
    if (!selectedRole || !selectedPermission) return;
    rolePermissionsApi.add(selectedRole, selectedPermission)
      .then(() => {
        fetchData();
        setSelectedRole('');
        setSelectedPermission('');
        window.__appPopup('Thêm quyền thành công.', 'success');
      })
      .catch(err => window.__appPopup('Lỗi khi thêm permission: ' + (err.response?.data?.message || err.message)));
  };

  const handleRemovePermission = (role, permission) => {
    rolePermissionsApi.remove(role, permission)
      .then(() => {
        fetchData();
        window.__appPopup('Xóa quyền thành công.', 'success');
      })
      .catch(err => window.__appPopup('Lỗi khi xóa permission: ' + (err.response?.data?.message || err.message)));
  };

  if (loadingUser) {
    return (
      <div className="fade-in" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh', color: 'var(--text-secondary)' }}>
        <div className="gradient-text" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Đang tải thông tin người dùng...</div>
      </div>
    );
  }

  // Build a matrix: per role, which permissions does it have?
  const rolePermissionMap = {};
  roles.forEach(role => { rolePermissionMap[role] = []; });
  mappings.forEach(m => {
    if (rolePermissionMap[m.role]) {
      rolePermissionMap[m.role].push(m.permission);
    }
  });

  return (
    <div className="fade-in" style={{ padding: '30px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', display: 'flex', alignItems: 'center', gap: '12px', margin: 0 }}>
            <span style={{ color: 'var(--primary)' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
            </span>
            Phân quyền hệ thống
          </h1>
          <p style={{ color: 'var(--text-secondary)', margin: '8px 0 0 0' }}>Quản lý quyền (permissions) cho từng vai trò (roles) trong hệ thống.</p>
        </div>
      </div>

      {/* Add Permission Form */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px' }}>
        <h3 style={{ margin: '0 0 16px 0', fontSize: '1.1rem' }}>Thêm quyền cho vai trò</h3>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Vai trò</label>
            <select
              style={{ padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem', minWidth: '160px' }}
              value={selectedRole}
              onChange={e => setSelectedRole(e.target.value)}
            >
              <option value="">-- Chọn role --</option>
              {roles.map(role => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Quyền</label>
            <select
              style={{ padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem', minWidth: '200px' }}
              value={selectedPermission}
              onChange={e => setSelectedPermission(e.target.value)}
            >
              <option value="">-- Chọn permission --</option>
              {permissions.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <button className="btn btn-primary" onClick={handleAddPermission} disabled={!selectedRole || !selectedPermission}>
            + Thêm quyền
          </button>
        </div>
      </div>

      {/* Permission Matrix */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>Đang tải...</div>
      ) : (
        <div className="glass-panel" style={{ overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <th style={{ padding: '16px 20px', textAlign: 'left', color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600', minWidth: '180px' }}>
                    Permission \ Role
                  </th>
                  {roles.map(role => (
                    <th key={role} style={{ padding: '16px 20px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {role}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {permissions.length === 0 ? (
                  <tr>
                    <td colSpan={roles.length + 1} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                      Chưa có quyền nào được định nghĩa.
                    </td>
                  </tr>
                ) : (
                  permissions.map((perm, idx) => (
                    <tr key={perm} style={{ borderBottom: idx < permissions.length - 1 ? '1px solid var(--border-subtle)' : 'none', transition: 'background 0.2s' }}
                      onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                      onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <td style={{ padding: '12px 20px', fontWeight: '500', color: 'var(--text-primary)' }}>
                        <code style={{ fontSize: '0.85rem', background: 'rgba(255,255,255,0.04)', padding: '3px 8px', borderRadius: '6px' }}>{perm}</code>
                      </td>
                      {roles.map(role => {
                        const hasPermission = rolePermissionMap[role]?.includes(perm);
                        return (
                          <td key={role} style={{ padding: '12px 20px', textAlign: 'center' }}>
                            {hasPermission ? (
                              <button
                                className="btn btn-sm"
                                style={{ background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.25)', color: 'var(--success)', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem' }}
                                onClick={() => handleRemovePermission(role, perm)}
                                title="Nhấn để xóa quyền này"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                              </button>
                            ) : (
                              <span style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>—</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Legend */}
      <div style={{ marginTop: '20px', display: 'flex', gap: '24px', alignItems: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ display: 'inline-flex', width: '20px', height: '20px', borderRadius: '4px', background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.25)', alignItems: 'center', justifyContent: 'center', color: 'var(--success)' }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
          </span>
          Có quyền — nhấn để thu hồi
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ display: 'inline-flex', width: '20px', height: '20px', borderRadius: '4px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>—</span>
          Không có quyền
        </span>
      </div>
    </div>
  );
}
