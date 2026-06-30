import React from 'react';

function AdminDashboard({ db, setTab }) {
    // CẬP NHẬT: Thêm giá trị mặc định (default values)
    const {
        usersCount = 1254,
        pendingResources = 12,
        reportedPosts = 5,
        activeSurveys = 45
    } = db?.adminStats || {};

    return (
        <div className="admin-dashboard fade-in" style={{ padding: '30px' }}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ color: 'var(--error)' }}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                        </span>
                        Moderator Control Panel
                    </h1>
                    <p style={{ color: 'var(--text-secondary)' }}>Quản lý hệ thống, kiểm duyệt nội dung và theo dõi người dùng.</p>
                </div>
                <div>
                    <span className="badge" style={{ background: 'var(--success-glow)', color: 'var(--success)', fontSize: '0.9rem' }}>
                        ● System Status: Online
                    </span>
                </div>
            </div>

            {/* Admin Stats Grid */}
            <div className="grid-4" style={{ marginBottom: '30px' }}>
                <AdminStatCard title="Tổng Người Dùng" value={usersCount} icon="users" color="#06b6d4" />
                <AdminStatCard title="Tài Nguyên Chờ Duyệt" value={pendingResources} icon="file" color="#f59e0b" alert={pendingResources > 10} />
                <AdminStatCard title="Bài Viết Bị Báo Cáo" value={reportedPosts} icon="flag" color="#ef4444" alert={reportedPosts > 0} />
                <AdminStatCard title="Khảo Sát Đang Chạy" value={activeSurveys} icon="activity" color="#10b981" />
            </div>

            <div className="grid-2">
                {/* Pending Approvals Panel */}
                <div className="glass-panel" style={{ padding: '24px' }}>
                    <h3 style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between' }}>
                        <span>Hành động Cần thiết</span>
                        <span style={{ fontSize: '0.9rem', color: 'var(--primary)', cursor: 'pointer' }}>Xem tất cả</span>
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <ApprovalItem
                            type="Dataset" title="[E-commerce] Hành vi mua hàng 2023.csv" user="data_miner" time="15 phút trước"
                        />
                        <ApprovalItem
                            type="Report" title="Spam link trong box Thảo luận React" user="system_bot" time="1 giờ trước" isDanger
                        />
                        <ApprovalItem
                            type="Survey" title="Khảo sát mức lương IT 2024" user="hr_dept" time="3 giờ trước"
                        />
                    </div>
                </div>

                {/* Quick Admin Actions */}
                <div className="glass-panel" style={{ padding: '24px' }}>
                    <h3 style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px', marginBottom: '20px' }}>
                        Lối tắt Quản trị
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <AdminActionButton icon="user-check" label="Quản lý Users" onClick={() => setTab('admin-users')} />
                        <AdminActionButton icon="shield" label="Phân quyền Role" onClick={() => setTab('admin-roles')} />
                        <AdminActionButton icon="database" label="Backup Dữ liệu" onClick={() => alert('Đang tạo bản backup...')} />
                        <AdminActionButton icon="settings" label="Cấu hình Hệ thống" onClick={() => setTab('admin-settings')} />
                    </div>
                </div>
            </div>
        </div>
    );
}

// Components phụ trợ cho AdminDashboard
function AdminStatCard({ title, value, icon, color, alert }) {
    return (
        <div className="glass-panel stat-card" style={{ padding: '20px', position: 'relative', border: alert ? `1px solid ${color}` : '' }}>
            {alert && <div style={{ position: 'absolute', top: '-5px', right: '-5px', width: '12px', height: '12px', borderRadius: '50%', background: color, boxShadow: `0 0 10px ${color}` }}></div>}
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '10px' }}>{title}</div>
            <div style={{ fontSize: '2.2rem', fontWeight: '800', color: alert ? color : 'var(--text-primary)' }}>{value}</div>
        </div>
    );
}

function ApprovalItem({ type, title, user, time, isDanger }) {
    return (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', borderLeft: `3px solid ${isDanger ? 'var(--error)' : 'var(--warning)'}` }}>
            <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>{type} • bởi {user}</div>
                <div style={{ fontWeight: '500', fontSize: '0.95rem' }}>{title}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>{time}</div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
                <button className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>Duyệt</button>
                <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.85rem', borderColor: 'var(--error)', color: 'var(--error)' }}>Từ chối</button>
            </div>
        </div>
    );
}

function AdminActionButton({ icon, label, onClick }) {
    return (
        <div onClick={onClick} style={{ padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid var(--border-subtle)', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s' }}
            onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
            onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}>
            <div style={{ marginBottom: '8px', color: 'var(--primary)' }}>
                {/* Placeholder SVG icon cho lối tắt */}
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
            </div>
            <div style={{ fontSize: '0.9rem', fontWeight: '500' }}>{label}</div>
        </div>
    );
}

export default AdminDashboard;