'use client';

import React, { useState, useEffect } from 'react';
// import {
//   Routes,
//   Route,
//   Link,
//   useNavigate,
// } from "react-router-dom";
import { Link } from "next/link";
import { loadDatabase, saveDatabase } from '../src/mockData';
import axios from 'axios';
import Sidebar from './Sidebar';
import Dashboard from './startpage/Dashboard';
import SurveyView from './survey/page';
import ResourceView from './resource/page';
import SupportView from './support/page';
import ConsultationView from './consultation/page';
import CollaborationView from './collaboration/page';

function Home() {
  const [db, setDb] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showNotifications, setShowNotifications] = useState(false);

  // const navigate = useNavigate();
  const [loadingUser, setLoadingUser] = useState(true);
  const [auth, setAuth] = useState(null);
  const [currentUser, setCurrentUser] = useState(undefined);
  const [roles, setRoles] = useState([]);
  const handleFetchCurrentUser = () => {
    axios.get("/api/auth/me").then((response) => {
      setCurrentUser(response.data);
      setRoles(response.data.roles);
      console.log("Current user data:", response.data);
    }).catch((error) => {
      console.error("Error fetching current user data:", error);
    })
      .finally(() => {
        setLoadingUser(false);
      });
  }
  useEffect(() => {
    handleFetchCurrentUser();
  }, [loadingUser]);

  // Load database on mount
  useEffect(() => {
    const loadedDb = loadDatabase();
    setDb(loadedDb);
  }, []);


  const updateDb = (newDb) => {
    setDb(newDb);
    saveDatabase(newDb);
  };

  const addNotification = (notif) => {
    const newNotif = {
      id: Date.now(),
      ...notif
    };
  };

  if (!db) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#060913', color: '#fff' }}>
        <div className="gradient-text" style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Đang tải ITSharing...</div>
      </div>
    );
  }

  if (loadingUser) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#060913', color: '#fff' }}>
        <div className="gradient-text" style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Đang tải thông tin người dùng...</div>
      </div>
    );
  }

  return (
    <>
      <div className="app-container">

        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} roles={roles} currentUser={currentUser} />
        {/* Main Panel View Wrapper */}
        <main className="main-content">

          {/* Top Header Bar */}
          <header className="main-header glass-panel">

            {/* Active Navigation Context */}
            <div className="header-title-wrapper">
              <h2 className="header-title">
                {activeTab === 'introduction' && 'Chào mừng đến với ITSharing'}
                {activeTab === 'dashboard' && 'Tổng quan'}
                {activeTab === 'survey' && 'Khảo sát cộng đồng (SURVEY)'}
                {activeTab === 'resource' && 'Chia sẻ & Yêu cầu tài nguyên (RESOURCE)'}
                {activeTab === 'support' && 'Hỗ trợ kỹ thuật & Sửa lỗi (SUPPORT)'}
                {activeTab === 'consultation' && 'Tư vấn chuyên môn & Review Code (CONSULTATION)'}
                {activeTab === 'testing' && 'Kiểm thử phần mềm & Đánh giá (TESTING)'}
                {activeTab === 'collaboration' && 'Hợp tác xây dựng dự án (COLLABORATION)'}

              </h2>
            </div>

            {/* Account Metrics and Notifications */}
            <div className="header-actions">
              {
                (currentUser) ? (
                  <Abcd
                    currentUser={currentUser}
                    setCurrentUser={setCurrentUser}
                    loadingUser={loadingUser}
                    setLoadingUser={setLoadingUser}
                    showNotifications={showNotifications}
                    setShowNotifications={setShowNotifications}
                  />
                ) : (
                  <>
                    <div className="login">
                      {/* <Link to="/login"> */}
                      <button className="login-btn" onClick={() => navigate('/login')}>
                        Đăng nhập
                      </button>
                      {/* </Link> */}
                    </div>
                    <div className="register">
                      {/* <Link to="/register"> */}
                      <button className="register-btn" onClick={() => navigate('/register')}>
                        Đăng ký
                      </button>
                      {/* </Link> */}
                    </div>
                  </>
                )
              }
            </div>
          </header>

          {/* Active Content view layout wrapper */}
          <div className="view-content-wrapper">
            {/* <Routes>
              <Route path="/" element={<Dashboard auth={auth} currentUser={currentUser} db={db} setTab={setActiveTab} />} />
              <Route path="/survey" element={<SurveyView currentUser={currentUser} addNotification={addNotification} />} />
              <Route path="/resource" element={<ResourceView db={db} updateDb={updateDb} addNotification={addNotification} />} />
              <Route path="/support" element={<SupportView db={db} updateDb={updateDb} addNotification={addNotification} />} />
              <Route path="/consultation" element={<ConsultationView db={db} updateDb={updateDb} addNotification={addNotification} />} />
              <Route path="/collaboration" element={<CollaborationView db={db} updateDb={updateDb} addNotification={addNotification} />} />

            </Routes> */}
          </div>

        </main>

      </div>
    </>
  );
}

export default Home;

function Abcd(props) {
  const navigate = useNavigate();
  const { currentUser, setCurrentUser, loadingUser, setLoadingUser, showNotifications, setShowNotifications } = props;

  const [notifications, setNotifications] = useState([]);
  const handleFetchNotifications = () => {
    if (loadingUser || !currentUser) return; // Wait until user data is loaded
    axios.get("/api/notification").then((response) => {
      setNotifications(response.data);
      console.log("Notifications fetched:", response.data);
    }).catch((error) => {
      console.error("Error fetching notifications:", error);
    });
  };
  useEffect(() => {
    handleFetchNotifications();
  }, [currentUser, loadingUser]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkNotificationRead = (id) => {
    if (!currentUser || loadingUser) return; // Wait until user data is loaded
    if (notifications.find(n => n.id === id)?.isRead) return; // Already read, no need to update
    axios.post(`/api/notification/${id}/mark-read`).then(() => {
      console.log(`Notification ${id} marked as read in backend`);
    }).catch((error) => {
      console.error(`Error marking notification ${id} as read:`, error);
    });
    const updatedNotifications = notifications.map(n => n.id === id ? { ...n, read: true } : n);
    setNotifications(updatedNotifications);
  };
  const handleMarkAllNotificationsRead = () => {
    if (!currentUser || loadingUser) return; // Wait until user data is loaded
    axios.post(`/api/notification/mark-all-read`).then(() => {
      console.log(`All notifications marked as read in backend`);
    }).catch((error) => {
      console.error(`Error marking all notifications as read:`, error);
    });
    const updatedNotifications = notifications.map(n => ({ ...n, read: true }));
    setNotifications(updatedNotifications);
  };

  const handleLogout = () => {
    axios.post("/logout").then(() => {
      setLoadingUser(true);
      setCurrentUser(undefined);
      // navigate('/');
      window.location.href = '/';
      // setLoadingUser(false);
      console.log("Logged out successfully");
    }).catch((error) => {
      console.error("Error logging out:", error);
    })
      ;
  };

  if (!currentUser) {
    return null; // Or a placeholder avatar/icon
  }

  return (
    <>
      {/* Temporary Logout button */}
      <button className="logout-btn" onClick={handleLogout}>
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
      </button>

      {/* Dynamic Point Balance Widget */}
      <div className="points-widget" title="Điểm thưởng (Bucket points) dùng để thuê mướn/trao đổi tài nguyên">
        <span className="points-icon-badge">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 8v8M8 12h8"></path></svg>
        </span>
        <span className="points-value">{currentUser?.bucket} <span className="points-label">Pts</span></span>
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
                <Link to={notif.url} key={notif.id} className={`notif-item-link ${notif.isRead ? 'read' : 'unread'}`} onClick={() => handleMarkNotificationRead(notif.id)}>
                  <div className={`notif-item ${notif.isRead ? 'read' : 'unread'}`}>
                    <div className="notif-title-row">
                      <span className="notif-time">{notif.createdAt}</span>
                    </div>
                    <p className="notif-title">{notif.content}</p>
                  </div>
                </Link>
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
        src={currentUser?.avatarUrl}
        alt="User profile"
        className="header-avatar"
      />
    </>
  );
}