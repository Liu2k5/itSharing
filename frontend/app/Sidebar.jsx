import Link from "next/link";
import { avatarSrc } from "../src/imageUrls";
import Logo from "./Logo";

export default function Sidebar(props) {
    const { activeTab, roles, permissions, currentUser } = props;
    return (
        <>
            {/* Sidebar Navigation */}
            <aside className="sidebar-nav">
                {/* App Title Logo — dùng ảnh logo chính thức app/logo.png */}
                <Link href={"/"} className="sidebar-logo" style={{ cursor: 'pointer' }}>
                    <Logo width={140} height={40} />
                </Link>

                {/* Navigation list */}
                <nav className="nav-menu">
                    <div style={{ height: '1px', background: 'var(--border-subtle)', margin: '12px 8px' }}></div>
                    <div style={{ padding: '4px 16px 8px', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', fontWeight: '600' }}>
                        Giao dịch
                    </div>
                    <Link href={"/trade-post/survey"} className={`nav-item ${activeTab === 'survey' ? 'active' : ''}`}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                        <span>Khảo sát</span>
                    </Link>

                    <Link href={"/trade-post/resource"} className={`nav-item ${activeTab === 'resource' ? 'active' : ''}`}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"></path></svg>
                        <span>Tài nguyên</span>
                    </Link>

                    <Link href={"/trade-post/support"} className={`nav-item ${activeTab === 'support' ? 'active' : ''}`}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>
                        <span>Hỗ trợ</span>
                    </Link>

                    <Link href={"/trade-post/consultation"} className={`nav-item ${activeTab === 'consultation' ? 'active' : ''}`}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                        <span>Tư vấn</span>
                    </Link>

                    <Link href={"/trade-post/collaboration"} className={`nav-item ${activeTab === 'collaboration' ? 'active' : ''}`}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                        <span>Hợp tác</span>
                    </Link>

                    {currentUser && roles.includes('MEMBER') && (
                        <>
                            <div style={{ height: '1px', background: 'var(--border-subtle)', margin: '12px 8px' }}></div>
                            <div style={{ padding: '4px 16px 8px', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', fontWeight: '600' }}>
                                Thảo luận
                            </div>
                            {/* Conversation link - for all logged-in users */}
                            <Link href={"/forum"} className={`nav-item ${activeTab === 'forum' ? 'active' : ''}`}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                                <span>Diễn đàn</span>
                            </Link>
                            <Link href={"/conversation"} className={`nav-item ${activeTab === 'conversation' ? 'active' : ''}`}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                                <span>Trò chuyện</span>
                            </Link>
                        </>
                    )}

                    {currentUser && roles.includes('MEMBER') && (
                        <>
                            <div style={{ height: '1px', background: 'var(--border-subtle)', margin: '12px 8px' }}></div>
                            <div style={{ padding: '4px 16px 8px', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', fontWeight: '600' }}>
                                Khác
                            </div>
                            <Link href={"/project"} className={`nav-item ${activeTab === 'project' ? 'active' : ''}`}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="9" y1="21" x2="9" y2="9"></line></svg>
                                <span>Dự án</span>
                            </Link>
                            <Link href={"/project-tracking"} className={`nav-item ${activeTab === 'project-tracking' ? 'active' : ''}`}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>
                                <span>Theo dõi tiến độ</span>
                            </Link>
                            <Link href={"/my-files"} className={`nav-item ${activeTab === 'my-files' ? 'active' : ''}`}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                                <span>Nội dung của tôi</span>
                            </Link>
                            <Link href={"/membership"} className={`nav-item ${activeTab === 'membership' ? 'active' : ''}`}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3h12l4 6-10 12L2 9z"></path><path d="M11 3 8 9l4 12 4-12-3-6"></path><path d="M2 9h20"></path></svg>
                                <span>Gói thành viên</span>
                            </Link>
                        </>
                    )}

                    {currentUser && (roles.includes('ADMIN') || roles.includes('MODERATOR')) && (
                        <>
                            <div style={{ height: '1px', background: 'var(--border-subtle)', margin: '12px 8px' }}></div>
                            <div style={{ padding: '4px 16px 8px', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', fontWeight: '600' }}>
                                Quản trị
                            </div>
                            <Link href={"/report"} className={`nav-item ${activeTab === 'report' ? 'active' : ''}`}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line></svg>
                                <span>Xử lý báo cáo</span>
                            </Link>
                            <Link href="/sanction" className={`nav-item ${activeTab === 'sanction' ? 'active' : ''}`}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 9v4"></path><path d="M12 17h.01"></path><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path></svg>
                                <span>Quản lý xử phạt</span>
                            </Link>
                            <Link href="/admin-notification" className={`nav-item ${activeTab === 'admin-notification' ? 'active' : ''}`}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
                                <span>Thông báo quản trị</span>
                            </Link>
                            {/* Xác nhận thanh toán đơn mua gói thành viên */}
                            <Link href={"/membership"} className={`nav-item ${activeTab === 'membership' ? 'active' : ''}`}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3h12l4 6-10 12L2 9z"></path><path d="M11 3 8 9l4 12 4-12-3-6"></path><path d="M2 9h20"></path></svg>
                                <span>Đơn mua gói</span>
                            </Link>
                            {permissions.includes('TRADE_POST_APPROVE') && (
                                <Link href="/trade-post/moderation" className={`nav-item ${activeTab === 'trade-post-moderation' ? 'active' : ''}`}>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 12l2 2 4-4"></path><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                                    <span>Duyệt bài đăng</span>
                                </Link>
                            )}
                            {permissions.includes('ROLE_PERMISSION') && (
                                <Link href={"/role-permission"} className={`nav-item ${activeTab === 'role-permission' ? 'active' : ''}`}>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                                    <span>Phân quyền</span>
                                </Link>
                            )}
                            {permissions.includes('CATEGORY_SKILL') && (
                                <Link href={"/category-skill"} className={`nav-item ${activeTab === 'category-skill' ? 'active' : ''}`}>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>
                                    <span>Danh mục</span>
                                </Link>
                            )}
                            {permissions.includes('USER_MANAGEMENT') && (
                                <Link href={"/user-management"} className={`nav-item ${activeTab === 'user-management' ? 'active' : ''}`}>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                                    <span>Người dùng</span>
                                </Link>
                            )}
                            {permissions.includes('FILE_STORAGE') && (
                                <Link href={"/file-storage"} className={`nav-item ${activeTab === 'file-storage' ? 'active' : ''}`}>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                                    <span>File Storage</span>
                                </Link>
                            )}
                        </>
                    )}
                </nav>

                {/* Sidebar Footer Account */}
                <div className="sidebar-footer">
                    {currentUser ? (
                        <Link href={"/user"} className="sidebar-footer-link">
                            <img 
                                src={avatarSrc(currentUser.username, !!currentUser.avatar?.id)}
                                alt="User Avatar" 
                                className="user-profile-avatar"
                                onError={e => { e.target.src = null; }}
                            />
                            <div className="user-profile-info">
                                <div className="user-name">{currentUser.fullName || currentUser.fullname}</div>
                                <div className="user-username">@{currentUser.username}</div>
                            </div>
                        </Link>
                    )
                    : (
                        <div className="user-profile-placeholder">
                            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-3-3.87"></path><path d="M4 21v-2a4 4 0 0 1 3-3.87"></path><circle cx="12" cy="7" r="4"></circle></svg>
                            <div className="user-name">Guest</div>
                        </div>
                    )}
                </div>
            </aside>

        </>
    );
}