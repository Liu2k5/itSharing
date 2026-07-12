'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useAppShell } from '../AppShell';
import Introduction from './Introduction';
import MemberDashboard from './MemberDashboard';
import ModeratorDashboard from './ModeratorDashboard';
import AdminDashboard from './AdminDashboard';

const tabRouteMap = {
  surveys: '/survey',
  data: '/resource',
  gigs: '/support',
  forum: '/collaboration',
};

export default function Dashboard() {
  const { currentUser, loadingUser, userError, retryFetchUser } = useAppShell();
  const router = useRouter();

  const setTab = (tab) => {
    const route = tabRouteMap[tab];
    if (route) router.push(route);
  };

  if (loadingUser) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh', color: 'var(--text-secondary)' }}>
        <div className="gradient-text" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Đang tải thông tin người dùng...</div>
      </div>
    );
  }

  if (userError) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '50vh', gap: '16px', color: 'var(--text-secondary)' }}>
        <div style={{ fontSize: '3rem' }}>⚠️</div>
        <div style={{ fontSize: '1.1rem', textAlign: 'center', maxWidth: '400px' }}>
          Không thể kết nối đến máy chủ.<br />
          Vui lòng kiểm tra backend đã được khởi động chưa.
        </div>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Lỗi: {userError}
        </div>
        <button
          className="btn btn-primary"
          onClick={retryFetchUser}
          style={{ marginTop: '8px' }}
        >
          🔄 Thử lại
        </button>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {!currentUser && <Introduction />}
      {currentUser?.roles?.includes('MEMBER') && <MemberDashboard currentUser={currentUser} setTab={setTab} />}
      {currentUser?.roles?.includes('MODERATOR') && <ModeratorDashboard currentUser={currentUser} setTab={setTab} />}
      {currentUser?.roles?.includes('ADMIN') && <AdminDashboard currentUser={currentUser} setTab={setTab} />}
    </div>
  );
}
