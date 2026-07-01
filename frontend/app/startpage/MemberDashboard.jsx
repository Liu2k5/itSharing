'use client';

import React, { useEffect } from 'react';

function MemberDashboard({ auth, currentUser, db, setTab }) {
  useEffect(() => {
    const handleMouseOver = (e) => {
      const target = e.target.closest('.action-row');
      if (target) {
        target.style.background = 'rgba(255,255,255,0.05)';
        target.style.borderColor = 'var(--primary)';
        target.style.transform = 'translateX(5px)';
      }
    };

    const handleMouseOut = (e) => {
      const target = e.target.closest('.action-row');
      if (target) {
        target.style.background = 'rgba(255,255,255,0.02)';
        target.style.borderColor = 'var(--border-subtle)';
        target.style.transform = 'translateX(0)';
      }
    };

    document.addEventListener('mouseover', handleMouseOver);
    document.addEventListener('mouseout', handleMouseOut);

    return () => {
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('mouseout', handleMouseOut);
    };
  }, []);

  // CẬP NHẬT: Thêm giá trị mặc định (default values) để tránh lỗi undefined
  // và fallback datasets về resourceProvisions nếu cần
  const {
    surveys = [],
    datasets = db?.resourceProvisions || [],
    gigs = [],
    forumThreads = [],
    // currentUser = {}
  } = db || {};

  // Compute metrics
  const activeSurveys = surveys.filter(s => s.responsesCount < s.responsesNeeded).length;
  const sharedDataCount = datasets.length;
  const activeGigsCount = gigs.filter(g => g.status === 'Open').length;
  const totalPosts = forumThreads.length;

  // Compile recent activities (sorted by mock events)
  const activities = [
    {
      type: 'survey',
      user: 'an_nguyen',
      action: 'đã yêu cầu khảo sát mới:',
      target: surveys[0]?.title || 'Khảo sát ẩn',
      time: '10 phút trước',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="activity-icon-svg"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
      ),
      badgeColor: 'badge-primary',
      tabTarget: 'surveys'
    },
    {
      type: 'gig',
      user: 'ngoc_anh',
      action: 'đang tìm Frontend dev cho dự án:',
      target: gigs[0]?.title || 'Dự án mới',
      time: '45 phút trước',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="activity-icon-svg"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path><line x1="12" y1="11" x2="12" y2="17"></line><line x1="9" y1="14" x2="15" y2="14"></line></svg>
      ),
      badgeColor: 'badge-secondary',
      tabTarget: 'gigs'
    },
    {
      type: 'data',
      user: 'thao_vy',
      action: 'đã chia sẻ dataset mới:',
      target: datasets[0]?.title || 'Dataset mới',
      time: '2 giờ trước',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="activity-icon-svg"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"></path></svg>
      ),
      badgeColor: 'badge-success',
      tabTarget: 'data'
    },
    {
      type: 'forum',
      user: 'dev_chay_bo',
      action: 'đã tạo chủ đề thảo luận mới:',
      target: forumThreads[1]?.title || forumThreads[0]?.title || 'Chủ đề mới',
      time: '5 giờ trước',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="activity-icon-svg"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
      ),
      badgeColor: 'badge-primary',
      tabTarget: 'forum'
    }
  ];

  return (
    <div className="dashboard-view fade-in" style={{ padding: '30px' }}>

      {/* Hero Welcome Banner */}
      <div className="glass-panel welcome-hero" style={{
        padding: '40px',
        marginBottom: '30px',
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, rgba(14, 19, 38, 0.9) 0%, rgba(22, 30, 56, 0.7) 100%)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid rgba(255, 255, 255, 0.08)'
      }}>
        <div style={{ position: 'relative', zIndex: 2, maxWidth: '650px' }}>
          <span className="badge badge-primary" style={{ marginBottom: '12px' }}>Tech Resource Center</span>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '16px', lineHeight: '1.2' }}>
            Chào mừng quay trở lại, <span className="gradient-text">{currentUser?.fullname || 'Guest'}</span>!
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '24px' }}>
            ITSharing là nơi kết nối và chia sẻ nguồn lực công nghệ. Điền khảo sát tích lũy điểm thưởng, xin và đóng góp dữ liệu mẫu, thuê ngoài thiết kế frontend hoặc trao đổi kinh nghiệm hữu ích.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={() => setTab('surveys')}>Làm Khảo Sát kiếm Điểm</button>
            <button className="btn btn-outline" onClick={() => setTab('gigs')}>Tìm Dự Án Code</button>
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
          background: 'var(--primary-glow)',
          filter: 'blur(80px)',
          zIndex: 1
        }}></div>
      </div>

      {/* Stats Counter Grid */}
      <div className="grid-4" style={{ marginBottom: '40px' }}>
        <div className="glass-panel stat-card" style={{ padding: '24px', transition: 'var(--transition-normal)', position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <span style={{ color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.95rem' }}>Khảo sát cần phản hồi</span>
            <span style={{ color: 'var(--primary)', background: 'var(--primary-glow)', padding: '6px', borderRadius: '8px' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
            </span>
          </div>
          <h2 style={{ fontSize: '2rem', fontWeight: '800' }}>{activeSurveys} <span style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-secondary)' }}>active</span></h2>
        </div>

        <div className="glass-panel stat-card" style={{ padding: '24px', transition: 'var(--transition-normal)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <span style={{ color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.95rem' }}>Kho dữ liệu chia sẻ</span>
            <span style={{ color: 'var(--success)', background: 'var(--success-glow)', padding: '6px', borderRadius: '8px' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"></path></svg>
            </span>
          </div>
          <h2 style={{ fontSize: '2rem', fontWeight: '800' }}>{sharedDataCount} <span style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-secondary)' }}>datasets</span></h2>
        </div>

        <div className="glass-panel stat-card" style={{ padding: '24px', transition: 'var(--transition-normal)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <span style={{ color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.95rem' }}>Yêu cầu code Frontend</span>
            <span style={{ color: 'var(--secondary)', background: 'var(--secondary-glow)', padding: '6px', borderRadius: '8px' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
            </span>
          </div>
          <h2 style={{ fontSize: '2rem', fontWeight: '800' }}>{activeGigsCount} <span style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-secondary)' }}>gigs</span></h2>
        </div>

        <div className="glass-panel stat-card" style={{ padding: '24px', transition: 'var(--transition-normal)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <span style={{ color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.95rem' }}>Chủ đề thảo luận</span>
            <span style={{ color: 'var(--primary)', background: 'var(--primary-glow)', padding: '6px', borderRadius: '8px' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
            </span>
          </div>
          <h2 style={{ fontSize: '2rem', fontWeight: '800' }}>{totalPosts} <span style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-secondary)' }}>threads</span></h2>
        </div>
      </div>

      <div className="grid-2">
        {/* Main Actions Panel */}
        <div className="glass-panel" style={{ padding: '30px' }}>
          <h3 style={{ fontSize: '1.4rem', marginBottom: '20px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px' }}>
            Lối tắt Tiện ích
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="action-row" onClick={() => setTab('surveys')} style={actionRowStyle}>
              <div style={actionIconContainer('#06b6d4')}>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 600 }}>Tạo khảo sát nhờ thực hiện</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Chi tiền thưởng để lấy ý kiến và khảo sát nhanh từ cộng đồng dev.</p>
              </div>
            </div>

            <div className="action-row" onClick={() => setTab('data')} style={actionRowStyle}>
              <div style={actionIconContainer('#10b981')}>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 600 }}>Yêu cầu dữ liệu kiểm thử</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Mô tả loại data, định dạng mong muốn và đặt điểm thưởng tương xứng.</p>
              </div>
            </div>

            <div className="action-row" onClick={() => setTab('gigs')} style={actionRowStyle}>
              <div style={actionIconContainer('#6366f1')}>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 600 }}>Đăng dự án tìm Frontend Dev</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Có mockup figma nhưng cần code HTML/CSS/React? Đăng bài tìm freelancer.</p>
              </div>
            </div>

            <div className="action-row" onClick={() => setTab('forum')} style={actionRowStyle}>
              <div style={actionIconContainer('#a855f7')}>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line></svg>
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 600 }}>Đăng bài trên Forum công nghệ</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Hỏi đáp, chia sẻ code hay tài nguyên hữu ích cho cộng đồng.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Live Activity Feed */}
        <div className="glass-panel" style={{ padding: '30px' }}>
          <h3 style={{ fontSize: '1.4rem', marginBottom: '20px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px' }}>
            Hoạt động Mới nhất
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {activities.map((act, index) => (
              <div key={index} style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                <div style={{
                  background: 'var(--bg-surface-elevated)',
                  border: '1px solid var(--border-light)',
                  padding: '10px',
                  borderRadius: '10px',
                  display: 'flex',
                  color: 'var(--primary)',
                  boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
                }}>
                  {act.icon}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.9rem', marginBottom: '4px' }}>
                    <strong style={{ color: 'var(--text-primary)' }}>{act.user}</strong>{' '}
                    <span style={{ color: 'var(--text-secondary)' }}>{act.action}</span>
                  </div>
                  <div
                    onClick={() => setTab(act.tabTarget)}
                    style={{
                      fontSize: '0.95rem',
                      fontWeight: 600,
                      color: 'var(--primary)',
                      cursor: 'pointer',
                      display: 'inline-block',
                      transition: 'var(--transition-fast)'
                    }}
                    onMouseOver={(e) => e.target.style.color = 'var(--secondary)'}
                    onMouseOut={(e) => e.target.style.color = 'var(--primary)'}
                  >
                    {act.target}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    {act.time}
                  </div>
                </div>
              </div>
            ))}
          </div>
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
  color: color,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center'
});

export default MemberDashboard;