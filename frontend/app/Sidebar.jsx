import Link from "next/link";

export default function Sidebar(props) {
    const { activeTab, setActiveTab, roles, permissions, currentUser } = props;
    return (
        <>
            {/* Sidebar Navigation */}
            <aside className="sidebar-nav">
                {/* App Title Logo */}
                <Link href={"/"} onClick={() => setActiveTab(currentUser ? 'dashboard' : 'introduction')} style={{ cursor: 'pointer' }}>
                    <div className="logo-glow-dot"></div>
                    <span className="logo-text">IT<span className="gradient-text">Sharing</span></span>
                </Link>

                {/* Navigation list */}
                <nav className="nav-menu">
                    {!currentUser && (
                        <Link href={"/"} className={`nav-item ${activeTab === 'introduction' ? 'active' : ''}`}
                            onClick={() => setActiveTab('introduction')}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><line x1="3.27" y1="6.96" x2="12" y2="12.01"></line><line x1="20.73" y1="6.96" x2="12" y2="12.01"></line><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
                            <span>Giới thiệu</span>
                        </Link>
                    )}


                    {currentUser && (
                        <Link href={"/"} className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
                            onClick={() => setActiveTab('dashboard')}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1v22"></path><path d="M4.93 4.93l14.14 14.14"></path><path d="M4.93 19.07l14.14-14.14"></path></svg>
                            <span>Tổng quan</span>
                        </Link>
                    )}

                    {/* {currentUser && (
                        <Link to={"/profile"} className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
                            onClick={() => setActiveTab('profile')}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-3-3.87"></path><path d="M4 21v-2a4 4 0 0 1 3-3.87"></path><circle cx="12" cy="7" r="4"></circle></svg>
                            <span>Hồ sơ</span>
                        </Link>
                    )} */}


                    {/* <Link to={"/"} className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
                        onClick={() => setActiveTab('dashboard')}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="9"></rect><rect x="14" y="3" width="7" height="5"></rect><rect x="14" y="12" width="7" height="9"></rect><rect x="3" y="16" width="7" height="5"></rect></svg>
                        <span>Tổng quan</span>
                    </Link> */}

                    <Link href={"/survey"} className={`nav-item ${activeTab === 'survey' ? 'active' : ''}`}
                        onClick={() => setActiveTab('survey')}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                        <span>Khảo sát</span>
                    </Link>

                    <Link href={"/resource"} className={`nav-item ${activeTab === 'resource' ? 'active' : ''}`}
                        onClick={() => setActiveTab('resource')}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"></path></svg>
                        <span>Tài nguyên</span>
                    </Link>

                    <Link href={"/support"} className={`nav-item ${activeTab === 'support' ? 'active' : ''}`}
                        onClick={() => setActiveTab('support')}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>
                        <span>Hỗ trợ</span>
                    </Link>

                    <Link href={"/consultation"} className={`nav-item ${activeTab === 'consultation' ? 'active' : ''}`}
                        onClick={() => setActiveTab('consultation')}
                        >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                        <span>Tư vấn</span>
                    </Link>

                    <Link href={"/collaboration"} className={`nav-item ${activeTab === 'collaboration' ? 'active' : ''}`}
                        onClick={() => setActiveTab('collaboration')}
                        >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                        <span>Hợp tác</span>
                    </Link>

                    {/* Admin section separator */}
                    {currentUser && (roles.includes('ADMIN') || roles.includes('MODERATOR')) && (
                        <>
                            <div style={{ height: '1px', background: 'var(--border-subtle)', margin: '12px 8px' }}></div>
                            <div style={{ padding: '4px 16px 8px', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', fontWeight: '600' }}>
                                Quản trị
                            </div>
                            {permissions.includes('ROLE_PERMISSION') && (
                                <Link href={"/role-permission"} className={`nav-item ${activeTab === 'role-permission' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('role-permission')}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                                    <span>Phân quyền</span>
                                </Link>
                            )}
                            {permissions.includes('USER') && (
                                <Link href={"/user"} className={`nav-item ${activeTab === 'user' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('user')}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                                    <span>Người dùng</span>
                                </Link>
                            )}
                        </>
                    )}
                </nav>

                {/* Sidebar Footer Account */}
                <div className="sidebar-footer">
                    {currentUser ? (
                        <>
                            <img 
                                src={currentUser.avatarUrl} 
                                alt="User Avatar" 
                                className="user-profile-avatar"
                            />
                            <div className="user-profile-info">
                                <div className="user-name">{currentUser.fullName}</div>
                                <div className="user-username">@{currentUser.username}</div>
                            </div>
                        </>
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