'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import StaffStatCards from './StaffStatCards';
import DashboardNotifications from './DashboardNotifications';

function ModeratorDashboard({ currentUser }) {
  const router = useRouter();

  const shortcuts = [
    {
      key: 'approvePosts',
      label: 'Duyệt bài đăng',
      desc: 'Kiểm duyệt các bài đăng mới (khảo sát, tài nguyên, hỗ trợ...) trước khi chúng hiển thị công khai.',
      color: '#06b6d4',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 12l2 2 4-4"></path><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
      ),
      onClick: () => router.push('/trade-post/moderation'),
    },
    {
      key: 'sanction',
      label: 'Quản lý xử phạt',
      desc: 'Cảnh cáo, cấm đăng nội dung, khóa tạm thời hoặc vô hiệu hóa người dùng vi phạm.',
      color: '#ef4444',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 9v4"></path><path d="M12 17h.01"></path><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path></svg>
      ),
      onClick: () => router.push('/sanction'),
    },
    {
      key: 'report',
      label: 'Xử lý báo cáo',
      desc: 'Kiểm duyệt nội dung bị thành viên tố cáo (bài đăng, tin nhắn, bài viết, bình luận).',
      color: '#ef4444',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line></svg>
      ),
      onClick: () => router.push('/report'),
    },
    {
      key: 'announce',
      label: 'Đăng thông báo quản trị',
      desc: 'Gửi thông báo chung hiển thị ở trang chủ "Hoạt động Mới nhất" cho toàn cộng đồng.',
      color: '#06b6d4',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
      ),
      onClick: () => router.push('/admin-notification'),
    },
    {
      key: 'forum',
      label: 'Theo dõi Diễn đàn',
      desc: 'Đọc các chủ đề thảo luận, kiểm duyệt bài viết và bình luận của cộng đồng.',
      color: '#10b981',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
      ),
      onClick: () => router.push('/forum'),
    },
  ];

  return (
    <div className="dashboard-view fade-in" style={{ padding: '30px' }}>
      {/* Hero Welcome Banner */}
      <div className="glass-panel welcome-hero" style={{
        padding: '40px',
        marginBottom: '30px',
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, rgba(14, 19, 38, 0.9) 0%, rgba(60, 16, 40, 0.6) 100%)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid rgba(255, 255, 255, 0.08)'
      }}>
        <div style={{ position: 'relative', zIndex: 2, maxWidth: '680px' }}>
          <span className="badge badge-primary" style={{ marginBottom: '12px' }}>Moderator Control Panel</span>
          <h1 style={{ fontSize: '2.3rem', marginBottom: '16px', lineHeight: '1.2' }}>
            Xin chào, <span className="gradient-text">{currentUser?.fullname || 'Moderator'}</span>!
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', marginBottom: '24px' }}>
            Chào mừng bạn đến với trang kiểm duyệt ITSharing. Theo dõi hoạt động mới nhất, xử lý các báo cáo từ thành viên và giữ cho cộng đồng luôn an toàn, lành mạnh.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={() => router.push('/report')}>🚩 Xử lý báo cáo</button>
            <button className="btn btn-outline" onClick={() => router.push('/admin-notification')}>📢 Đăng thông báo</button>
          </div>
        </div>

        {/* Decorative Glowing Circle */}
        <div style={{
          position: 'absolute',
          right: '-50px',
          top: '-50px',
          width: '250px',
          height: '250px',
          borderRadius: '50%',
          background: 'rgba(239,68,68,0.25)',
          filter: 'blur(80px)',
          zIndex: 1
        }}></div>
      </div>

      {/* Các con số thống kê */}
      <StaffStatCards pendingReportHref="/report" />

      <div className="grid-2">
        {/* Lối tắt kiểm duyệt */}
        <div className="glass-panel" style={{ padding: '30px' }}>
          <h3 style={{ fontSize: '1.4rem', marginBottom: '20px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px' }}>
            Lối tắt Kiểm duyệt
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {shortcuts.map((item) => (
              <div key={item.key} onClick={item.onClick} className="action-row" style={actionRowStyle}>
                <div style={actionIconContainer(item.color)}>
                  {item.icon}
                </div>
                <div style={{ flex: 1 }}>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 600, margin: 0 }}>{item.label}</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Thông báo cá nhân & Thông báo nhóm Quản trị */}
        <div className="glass-panel" style={{ padding: '30px' }}>
          <DashboardNotifications />
        </div>
      </div>
    </div>
  );
}

const actionRowStyle = {
  display: 'flex',
  gap: '16px',
  padding: '16px',
  borderRadius: 'var(--radius-md)',
  background: 'rgba(255,255,255,0.02)',
  border: '1px solid var(--border-subtle)',
  cursor: 'pointer',
  transition: 'all 0.2s ease'
};

const actionIconContainer = (color) => ({
  background: 'rgba(255,255,255,0.03)',
  border: `1px solid rgba(255,255,255,0.08)`,
  padding: '12px',
  borderRadius: '12px',
  color,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center'
});

export default ModeratorDashboard;