import React, { useState, useEffect } from 'react';
import {
  Routes,
  Route,
  Link,
  useNavigate,
  Outlet
} from "react-router-dom";
import { loadDatabase, saveDatabase } from '../mockData';
import axios from 'axios';
import Sidebar from './Sidebar';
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

  const navigate = useNavigate();
  const [user, setUser] = useState([]);
  const [roles, setRoles] = useState([]);
  const handleFetchRoles = () => {
    axios.get("/api/auth/me").then((response) => {
      setUser(response.data);
      setRoles(response.data.authorities.map(auth => auth.authority));
      // window.alert(`Roles fetched: ${response.data.join(", ")}`);
    }).catch((error) => {
      console.error("Error fetching user roles:", error);
    });
  };
  useEffect(() => handleFetchRoles(), []);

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
            {
              (roles && roles.length > 0) ? (
                <Abcd 
                  currentUser={currentUser}
                  unreadCount={unreadCount}
                  notifications={notifications}
                  showNotifications={showNotifications}
                  setShowNotifications={setShowNotifications}
                  handleMarkAllNotificationsRead={handleMarkAllNotificationsRead}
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
          <Routes>
              <Route path="/" element={<Dashboard db={db} setTab={setActiveTab} />} />
              <Route path="/survey" element={<SurveyView db={db} updateDb={updateDb} addNotification={addNotification} />} />
              <Route path="/resource" element={<ResourceView db={db} updateDb={updateDb} addNotification={addNotification} />} />
              <Route path="/support" element={<SupportView db={db} updateDb={updateDb} addNotification={addNotification} />}/>
              <Route path="/consulting" element={<ConsultingView db={db} updateDb={updateDb} addNotification={addNotification} />} />
              <Route path="/collaboration" element={<CollaborationView db={db} updateDb={updateDb} addNotification={addNotification} />} />
              <Route path="/posts/:id" element={<Dashboard db={db} setTab={setActiveTab} />} />
          </Routes>
          {/* <Outlet /> */}
        </div>

      </main>

    </div>
    </>
  );
}

export default Home;

function Abcd(props) {
  const { currentUser, unreadCount, notifications, showNotifications, setShowNotifications, handleMarkAllNotificationsRead } = props;
  return (
    <>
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
    </>
  );
}