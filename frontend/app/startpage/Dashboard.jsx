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

export default function Dashboard({ db }) {
  const { currentUser, loadingUser } = useAppShell();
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

  return (
    <div className="dashboard">
      {!currentUser && <Introduction />}
      {currentUser?.roles?.includes('MEMBER') && <MemberDashboard currentUser={currentUser} db={db} setTab={setTab} />}
      {currentUser?.roles?.includes('MODERATOR') && <ModeratorDashboard currentUser={currentUser} db={db} setTab={setTab} />}
      {currentUser?.roles?.includes('ADMIN') && <AdminDashboard currentUser={currentUser} db={db} setTab={setTab} />}
    </div>
  );
}
