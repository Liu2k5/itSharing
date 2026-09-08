'use client';

import React from 'react';
import StaffStatCards from './StaffStatCards';
import DashboardNotifications from './DashboardNotifications';

function AdminDashboard() {
    return (
        <div className="admin-dashboard fade-in" style={{ padding: '30px' }}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ color: 'var(--primary)' }}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                        </span>
                        Bảng điều khiển Quản trị
                    </h1>
                    <p style={{ color: 'var(--text-secondary)' }}>Quản lý hệ thống, kiểm duyệt nội dung và theo dõi người dùng.</p>
                </div>
                <div>
                    <span className="badge" style={{ background: 'var(--success-glow)', color: 'var(--success)', fontSize: '0.9rem' }}>
                        ● System Status: Online
                    </span>
                </div>
            </div>

            {/* Các con số thống kê */}
            <StaffStatCards />

            {/* Thông báo cá nhân & Thông báo nhóm Quản trị */}
            <div className="glass-panel" style={{ padding: '30px', marginTop: '30px' }}>
                <DashboardNotifications />
            </div>

        </div>
    );
}

export default AdminDashboard;