import React, { useState, useEffect } from 'react';
import { Router, Routes, Route, Link, BrowserRouter } from "react-router";
import { loadDatabase, saveDatabase } from '../mockData';
import Dashboard from './Dashboard';
import SurveyView from './SurveyView';
import ResourceView from './ResourceView';
import SupportView from './SupportView';
import ConsultingView from './ConsultingView';
import CollaborationView from './CollaborationView';

function Home() {
  const [db, setDb] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showNotifications, setShowNotifications] = useState(false);

  // Load database on mount
  useEffect(() => {
    const loadedDb = loadDatabase();
    setDb(loadedDb);
  }, []);

  if (!db) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#060913', color: '#fff' }}>
        <div className="gradient-text" style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Đang tải ITSharing...</div>
      </div>
    );
  }

  const { currentUser, notifications } = db;
  const unreadCount = notifications.filter(n => !n.read).length;

  const updateDb = (newDb) => {
    setDb(newDb);
    saveDatabase(newDb);
  };

  const addNotification = (notif) => {
    const newNotif = {
      id: Date.now(),
      ...notif
    };
    const updatedNotifications = [newNotif, ...db.notifications];
    updateDb({
      ...db,
      notifications: updatedNotifications
    });
  };

  const handleMarkAllNotificationsRead = () => {
    const updatedNotifications = db.notifications.map(n => ({ ...n, read: true }));
    updateDb({
      ...db,
      notifications: updatedNotifications
    });
  };

  // const renderActiveView = () => {
  //   <Router>
  //       <nav>
  //           <Link to={"/"}>Home</Link>
  //           <Link to={"/survey"}>Khảo sát</Link>
  //           <Link to={"/resource"}>Tài nguyên</Link>
  //           <Link to={"/support"}>Hỗ trợ</Link>
  //           <Link to={"/consulting"}>Tư vấn</Link>
  //           <Link to={"/collaboration"}>Hợp tác</Link>
  //           <Link to={"/forum"}>Diễn đàn</Link>
  //       </nav>
  //       <Routes>
  //           <Route path="/" element={<Dashboard/>} />
  //           <Route path="/survey" element={<SurveyView/>} />
  //           <Route path="/resource" element={<ResourceView/>} />
  //           <Route path="/support" element={<SupportView/>}/>
  //           <Route path="/consulting/:id" element={<ConsultingView/>} />
  //           <Route path="/collaboration" element={<CollaborationView/>} />
  //           <Route path="/posts/:id" element={<Dashboard/>} />
  //       </Routes>
  //   </Router>
  // };

  return (
    <BrowserRouter>
    <div className="app-container">
      
      {/* Sidebar Navigation */}
      <aside className="sidebar-nav">
        {/* App Title Logo */}
        <div className="sidebar-logo" onClick={() => setActiveTab('dashboard')} style={{ cursor: 'pointer' }}>
          <div className="logo-glow-dot"></div>
          <span className="logo-text">IT<span className="gradient-text">Sharing</span></span>
        </div>

        {/* Navigation list */}
        <nav className="nav-menu">
          <Link to={"/"}>
            <button 
              className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="9"></rect><rect x="14" y="3" width="7" height="5"></rect><rect x="14" y="12" width="7" height="9"></rect><rect x="3" y="16" width="7" height="5"></rect></svg>
              <span>Tổng quan</span>
            </button>
          </Link>

          <Link to={"/survey"} >
            <button 
              className={`nav-item ${activeTab === 'survey' ? 'active' : ''}`}
              onClick={() => setActiveTab('survey')}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
              <span>Khảo sát (SURVEY)</span>
            </button>          
          </Link>

          <Link to={"/resource"} >
            <button 
              className={`nav-item ${activeTab === 'resource' ? 'active' : ''}`}
              onClick={() => setActiveTab('resource')}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"></path></svg>
              <span>Tài nguyên (RESOURCE)</span>
            </button>          
          </Link>

          <Link to={"/support"} >
            <button 
              className={`nav-item ${activeTab === 'support' ? 'active' : ''}`}
              onClick={() => setActiveTab('support')}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>
              <span>Hỗ trợ (SUPPORT)</span>
            </button>          
          </Link>

          <Link to={"/consulting"} >
            <button 
              className={`nav-item ${activeTab === 'consulting' ? 'active' : ''}`}
              onClick={() => setActiveTab('consulting')}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
              <span>Tư vấn (CONSULTING)</span>
            </button>          
          </Link>

          <Link to={"/collaboration"} >
            <button 
              className={`nav-item ${activeTab === 'collaboration' ? 'active' : ''}`}
              onClick={() => setActiveTab('collaboration')}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
              <span>Hợp tác (COLLABORATION)</span>
            </button>
          </Link>
        </nav>

        {/* Sidebar Footer Account */}
        <div className="sidebar-footer">
          <img 
            src={currentUser.avatarUrl} 
            alt="User Avatar" 
            className="user-profile-avatar"
          />
          <div className="user-profile-info">
            <div className="user-name">{currentUser.fullName}</div>
            <div className="user-username">@{currentUser.username}</div>
          </div>
        </div>
      </aside>

      {/* Main Panel View Wrapper */}
      <main className="main-content">
        
        {/* Top Header Bar */}
        <header className="main-header glass-panel">
          
          {/* Active Navigation Context */}
          <div className="header-title-wrapper">
            <h2 className="header-title">
              {activeTab === 'dashboard' && 'Bảng điều khiển tổng quan'}
              {activeTab === 'survey' && 'Khảo sát cộng đồng (SURVEY)'}
              {activeTab === 'resource' && 'Chia sẻ & Yêu cầu tài nguyên (RESOURCE)'}
              {activeTab === 'support' && 'Hỗ trợ kỹ thuật & Sửa lỗi (SUPPORT)'}
              {activeTab === 'consulting' && 'Tư vấn chuyên môn & Review Code (CONSULTING)'}
              {activeTab === 'collaboration' && 'Hợp tác xây dựng dự án (COLLABORATION)'}
            </h2>
          </div>

          {/* Account Metrics and Notifications */}
          <div className="header-actions">
            
            {/* Dynamic Point Balance Widget */}
            <div className="points-widget" title="Điểm thưởng (Bucket points) dùng để thuê mướn/trao đổi tài nguyên">
              <span className="points-icon-badge">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 8v8M8 12h8"></path></svg>
              </span>
              <span className="points-value">{currentUser.bucket} <span className="points-label">Pts</span></span>
            </div>

            {/* Notification Center */}
            <div className="notification-bell-wrapper">
              <button 
                className={`header-bell-btn ${unreadCount > 0 ? 'has-unread' : ''}`}
                onClick={() => setShowNotifications(!showNotifications)}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
                {unreadCount > 0 && <span className="unread-dot"></span>}
              </button>

              {/* Notification dropdown (Glass panel) */}
              {showNotifications && (
                <div className="notification-dropdown glass-panel-elevated fade-in">
                  <div className="dropdown-header">
                    <h3>Thông báo</h3>
                    {unreadCount > 0 && (
                      <button className="mark-read-btn" onClick={handleMarkAllNotificationsRead}>Đánh dấu đã đọc</button>
                    )}
                  </div>
                  <div className="dropdown-content">
                    {notifications.map((notif) => (
                      <div key={notif.id} className={`notif-item ${notif.read ? 'read' : 'unread'}`}>
                        <div className="notif-title-row">
                          <span className="notif-title">{notif.title}</span>
                          <span className="notif-time">{notif.time}</span>
                        </div>
                        <p className="notif-text">{notif.text}</p>
                      </div>
                    ))}
                    {notifications.length === 0 && (
                      <div className="notif-empty">Không có thông báo nào.</div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Avatar */}
            <img 
              src={currentUser.avatarUrl} 
              alt="User profile" 
              className="header-avatar"
            />
          </div>
        </header>

        {/* Active Content view layout wrapper */}
        <div className="view-content-wrapper">
          <Routes>
              <Route path="/" element={<Dashboard db={db} setTab={setActiveTab} />} />
              <Route path="/survey" element={<SurveyView db={db} updateDb={updateDb} addNotification={addNotification} />} />
              <Route path="/resource" element={<ResourceView db={db} updateDb={updateDb} addNotification={addNotification} />} />
              <Route path="/support" element={<SupportView db={db} updateDb={updateDb} addNotification={addNotification} />}/>
              <Route path="/consulting" element={<ConsultingView db={db} updateDb={updateDb} addNotification={addNotification} />} />
              <Route path="/collaboration" element={<CollaborationView db={db} updateDb={updateDb} addNotification={addNotification} />} />
              <Route path="/posts/:id" element={<Dashboard db={db} setTab={setActiveTab} />} />
          </Routes>
        </div>

      </main>

    </div>

    </BrowserRouter>
  );
}

export default Home;
