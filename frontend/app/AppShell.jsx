'use client';

import React, { useState, useEffect, createContext, useContext } from 'react';
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { authApi, notificationsApi } from '../src/api';
import { avatarSrc, handleAvatarError } from '../src/imageUrls';
import Sidebar from './Sidebar';

/* ─── Context ─────────────────────────────────────────── */
const AppShellContext = createContext(null);
export const useAppShell = () => useContext(AppShellContext);

/* ─── Header sub-component (formerly Abcd) ────────────── */
function HeaderActions({ currentUser, setCurrentUser, loadingUser, setLoadingUser }) {
  const router = useRouter();
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!loadingUser && currentUser) {
      notificationsApi.getAll()
        .then(res => setNotifications(res.data))
        .catch(err => console.error("Error fetching notifications:", err));
    }
  }, [currentUser, loadingUser]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  // Tính đường dẫn mở từ url enum + relatedId của thông báo
  const notifHref = (notif) => {
    const url = notif.url || '';
    if (notif.relatedId) {
      if (url.includes('/forum')) return `/forum/${notif.relatedId}`;
      if (url.includes('/project-tracking')) return `/project-tracking?projectId=${notif.relatedId}`;
      if (url.includes('/project-task')) return `/project-task/${notif.relatedId}`;
      if (url.includes('/conversation')) return `/conversation?id=${notif.relatedId}`;
      if (url.includes('/trade-post')) return `/trade-post/detail?id=${notif.relatedId}`;
      return `/trade-post/detail?id=${notif.relatedId}`; // mặc định như cũ
    }
    return url || '/';
  };

  const handleMarkNotificationRead = (id) => {
    if (!currentUser || loadingUser) return;
    if (notifications.find(n => n.id === id)?.isRead) return;
    notificationsApi.markRead(id).catch(err =>
      console.error(`Error marking notification ${id} as read:`, err)
    );
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const handleMarkAllNotificationsRead = () => {
    if (!currentUser || loadingUser) return;
    notificationsApi.markAllRead().catch(err =>
      console.error("Error marking all notifications as read:", err)
    );
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const handleLogout = () => {
    authApi.logout().then(() => {
      setLoadingUser(true);
      setCurrentUser(undefined);
      window.location.href = '/';
    }).catch(err => console.error("Error logging out:", err));
  };

  if (!currentUser) return null;

  return (
    <>
      <button className="logout-btn" onClick={handleLogout}>
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
      </button>

      <div className="notification-bell-wrapper">
        <button
          className={`header-bell-btn ${unreadCount > 0 ? 'has-unread' : ''}`}
          onClick={() => setShowNotifications(!showNotifications)}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
          {unreadCount > 0 && <span className="unread-dot"></span>}
        </button>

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
                <Link href={notifHref(notif)} key={notif.id} className={`notif-item-link ${notif.isRead ? 'read' : 'unread'}`} onClick={() => handleMarkNotificationRead(notif.id)}>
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

      <img src={avatarSrc(currentUser?.username, !!currentUser?.avatar?.id)} alt="User profile" className="header-avatar"
        onError={handleAvatarError} />
    </>
  );
}

/* ─── Map path → tab name ─────────────────────────────── */
const pathToTab = {
  '/': 'dashboard',
  '/trade-post/survey': 'survey',
  '/trade-post/resource': 'resource',
  '/trade-post/support': 'support',
  '/trade-post/consultation': 'consultation',
  '/trade-post/collaboration': 'collaboration',
  '/trade-post/moderation': 'trade-post-moderation',
  '/user-management': 'user-management',
  '/role-permission': 'role-permission',
  '/category-skill': 'category-skill',
  '/user': 'user',
  '/conversation': 'conversation',
  '/project': 'project',
  '/project-tracking': 'project-tracking',
  '/file-storage': 'file-storage',
  '/my-files': 'my-files',
  '/membership': 'membership',
  '/forum': 'forum',
  '/admin-notification': 'admin-notification',
  '/report': 'report',
  '/sanction': 'sanction',
};

// Handle dynamic routes like /member/username
const getTabFromPath = (pathname) => {
  if (pathname.startsWith('/member/')) return 'member';
  if (pathname.startsWith('/project-task/')) return 'project-tracking';
  return pathToTab[pathname] || 'dashboard';
};

const tabTitles = {
  dashboard: 'Tổng quan',
  survey: 'Khảo sát cộng đồng (SURVEY)',
  resource: 'Chia sẻ & Yêu cầu tài nguyên (RESOURCE)',
  support: 'Hỗ trợ kỹ thuật & Sửa lỗi (SUPPORT)',
  consultation: 'Tư vấn chuyên môn & Review Code (CONSULTATION)',
  collaboration: 'Hợp tác xây dựng dự án (COLLABORATION)',
  'trade-post-moderation': 'Duyệt bài đăng (MODERATOR)',
  'user-management': 'Quản lý người dùng',
  'role-permission': 'Phân quyền hệ thống',
  'category-skill': 'Danh mục & Kỹ năng',
  'user': 'Cài đặt tài khoản',
  'member': 'Hồ sơ thành viên',
  'conversation': 'Trò chuyện',
  'project': 'Dự án',
  'project-tracking': 'Theo dõi tiến độ dự án',
  'file-storage': 'Quản lý tệp (FILE STORAGE)',
  'my-files': 'Nội dung đã tải lên',
  'membership': 'Gói thành viên',
  'forum': 'Diễn đàn (FORUM)',
  'admin-notification': 'Thông báo quản trị',
  'report': 'Xử lý báo cáo',
  'sanction': 'Quản lý xử phạt',
};

/* ─── AppShell ────────────────────────────────────────── */
export default function AppShell({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const activeTab = getTabFromPath(pathname);

  const [loadingUser, setLoadingUser] = useState(true);
  const [currentUser, setCurrentUser] = useState(undefined);
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [userError, setUserError] = useState(null);
  const [popup, setPopup] = useState(null);
  // Thu hẹp / mở rộng thanh điều hướng (ghi nhớ lựa chọn của người dùng)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    let saved = null;
    try {
      saved = window.localStorage.getItem('itsharing.sidebarCollapsed');
    } catch {
      saved = null;
    }
    if (saved !== null) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSidebarCollapsed(saved === '1');
    }
  }, []);

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('itsharing.sidebarCollapsed', next ? '1' : '0');
      } catch {
        // localStorage bị chặn (chế độ riêng tư) → bỏ qua, chỉ mất tính ghi nhớ
      }
      return next;
    });
  };

  useEffect(() => {
    window.__appPopup = (message, type = 'error') => {
      setPopup({ message, type });
      window.setTimeout(() => setPopup(null), 4000);
    };
    return () => {
      delete window.__appPopup;
    };
  }, []);

  const fetchCurrentUser = () => {
    setLoadingUser(true);
    setUserError(null);
    authApi.getCurrentUser()
      .then((res) => {
        setCurrentUser(res.data);
        setRoles(res.data?.roles || []);
        setPermissions(res.data?.permissions || []);
      })
      .catch((err) => {
        const message = err.response?.data?.message || err.message || "Không thể kết nối đến máy chủ";
        console.error("Error fetching current user:", err);
        setUserError(message);
      })
      .finally(() => setLoadingUser(false));
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const addNotification = (notif) => {
    // Lưu thông báo cá nhân qua backend để hiển thị trong chuông thông báo.
    const content = notif.title
      ? (notif.text ? `${notif.title}: ${notif.text}` : notif.title)
      : (notif.text || '');
    if (!content) return;
    notificationsApi.create({ content, url: notif.url || '/', relatedId: notif.relatedId || null })
      .catch(err => console.error("Error creating notification:", err));
  };

  return (
    <AppShellContext.Provider value={{ currentUser, addNotification, loadingUser, userError, retryFetchUser: fetchCurrentUser }}>
      <div className="app-container">
        {popup && (
          <div
            role="alert"
            style={{
              position: 'fixed', top: '24px', right: '24px', zIndex: 2000,
              maxWidth: 'min(420px, calc(100vw - 48px))', padding: '14px 18px',
              borderRadius: '10px', color: '#fff', background: popup.type === 'success' ? '#15803d' : '#b91c1c',
              boxShadow: '0 10px 30px rgba(0,0,0,0.25)', lineHeight: 1.4,
            }}
          >
            {popup.message}
          </div>
        )}
        <Sidebar activeTab={activeTab} roles={roles} permissions={permissions} currentUser={currentUser}
          collapsed={sidebarCollapsed} onToggleCollapse={toggleSidebar} />
        <main className="main-content">
          <header className="main-header glass-panel">
            <div className="header-title-wrapper">
              <h2 className="header-title">{tabTitles[activeTab] || 'ITSharing'}</h2>
            </div>
            <div className="header-actions">
              {currentUser ? (
                <HeaderActions
                  currentUser={currentUser}
                  setCurrentUser={setCurrentUser}
                  loadingUser={loadingUser}
                  setLoadingUser={setLoadingUser}
                />
              ) : (
                <>
                  <div className="login">
                    <button className="login-btn" onClick={() => router.push('/login')}>Đăng nhập</button>
                  </div>
                  <div className="register">
                    <button className="register-btn" onClick={() => router.push('/register')}>Đăng ký</button>
                  </div>
                </>
              )}
            </div>
          </header>
          <div className="view-content-wrapper">
            {children}
          </div>
        </main>
      </div>
    </AppShellContext.Provider>
  );
}
