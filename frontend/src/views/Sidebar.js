import { Link } from "react-router-dom";

export default function Sidebar(props) {
    const { activeTab, setActiveTab, roles, currentUser } = props;
    return (
        <>
            {/* Sidebar Navigation */}
            <aside className="sidebar-nav">
                {/* App Title Logo */}
                <Link to={"/"}>
                    <div className="sidebar-logo" onClick={() => setActiveTab('dashboard')} style={{ cursor: 'pointer' }}>
                        <div className="logo-glow-dot"></div>
                        <span className="logo-text">IT<span className="gradient-text">Sharing</span></span>
                    </div>
                </Link>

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