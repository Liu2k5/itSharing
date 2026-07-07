'use client';

import React, { useState, useEffect } from 'react';
import AppShell, { useAppShell } from '../../AppShell';
import { tradePostsApi } from '../../../src/api';
import TradePostFormOptions from '../TradePostFormOptions';
import TradePostActions from '../TradePostActions';

export default function CollaborationPage() {
  return (
    <AppShell>
      <CollaborationInner />
    </AppShell>
  );
}

function CollaborationInner() {
  const { currentUser, addNotification, loadingUser } = useAppShell();
  return <CollaborationView currentUser={currentUser} addNotification={addNotification} loadingUser={loadingUser} />;
}

function CollaborationView({ currentUser, addNotification, loadingUser }) {
  const [activeSubTab, setActiveSubTab] = useState('requests'); // requests, provisions
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showProvisionForm, setShowProvisionForm] = useState(false);
  const [hoveredProject, setHoveredProject] = useState(null); // Track hovered project

  const [collaborationRequests, setCollaborationRequests] = useState([]);
  const [collaborationProvisions, setCollaborationProvisions] = useState([]);

  const handleFetchRequests = () => {
    tradePostsApi.getCollaborationRequests()
      .then(res => setCollaborationRequests(res.data))
      .catch(err => console.error('Lỗi khi tải yêu cầu hợp tác:', err));
  };

  const handleFetchProvisions = () => {
    tradePostsApi.getCollaborationOffers()
      .then(res => setCollaborationProvisions(res.data))
      .catch(err => console.error('Lỗi khi tải danh sách nhân sự hợp tác:', err));
  };

  useEffect(() => {
    handleFetchRequests();
    handleFetchProvisions();
  }, []);

  // New Request Form States
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [pointsReward, setPointsReward] = useState(400);
  const [reqSkillIds, setReqSkillIds] = useState([]);
  const [reqProjectId, setReqProjectId] = useState(null);

  // New Provision Form States
  const [provRole, setProvRole] = useState('Fullstack Developer');
  const [provSkills, setProvSkills] = useState('');
  const [provBio, setProvBio] = useState('');
  const [provCost, setProvCost] = useState(200);
  const [offerSkillIds, setOfferSkillIds] = useState([]);
  const [offerProjectId, setOfferProjectId] = useState(null);

  const handlePostRequest = (e) => {
    e.preventDefault();
    const cost = parseInt(pointsReward);

    if (currentUser.bucket < cost) {
      alert(`Số dư điểm không đủ! Bạn cần ${cost} điểm để cam kết hợp tác nhưng chỉ có ${currentUser.bucket} điểm.`);
      return;
    }

    tradePostsApi.create({
      title,
      content: description,
      price: cost,
      applicationLimit: 1,
      postType: "REQUEST",
      tradeType: "COLLABORATION",
      username: currentUser.username,
      skillId: reqSkillIds,
      projectId: reqProjectId
    })
    .then(() => {
      setReqSkillIds([]);
      setReqProjectId(null);
      addNotification({
        title: "Đăng tin tuyển đối tác hợp tác",
        text: `Dự án tuyển đối tác "${title}" đã đăng tuyển. Ký quỹ: -${cost} Pts.`,
        time: "Vừa xong",
        read: false
      });
      handleFetchRequests();

      setTitle('');
      setDescription('');
      setPointsReward(400);
      setShowRequestForm(false);
    })
    .catch(err => {
      alert("Lỗi khi tạo yêu cầu hợp tác: " + (err.response?.data?.message || err.message));
    });
  };

  const handlePostProvision = (e) => {
    e.preventDefault();

    tradePostsApi.create({
      title: provRole,
      content: `Skills: ${provSkills} | Bio: ${provBio}`,
      price: parseInt(provCost),
      applicationLimit: 1,
      postType: "OFFER",
      tradeType: "COLLABORATION",
      username: currentUser.username,
      skillId: offerSkillIds,
      projectId: offerProjectId
    })
    .then(() => {
      setOfferSkillIds([]);
      setOfferProjectId(null);
      addNotification({
        title: "Đăng hồ sơ cộng tác thành công",
        text: `Hồ sơ cộng tác "${provRole}" đã được đăng thành công.`,
        time: "Vừa xong",
        read: false
      });
      handleFetchProvisions();

      setProvRole('Fullstack Developer');
      setProvSkills('');
      setProvBio('');
      setProvCost(200);
      setShowProvisionForm(false);
    })
    .catch(err => {
      alert("Lỗi khi đăng hồ sơ cộng tác: " + (err.response?.data?.message || err.message));
    });
  };

  const handleApplyRequest = (req) => {
    const confirmApply = window.confirm(`Bạn muốn nộp đơn xin cộng tác vào dự án "${req.title}"?`);
    if (!confirmApply) return;

    tradePostsApi.apply(req.id, {
      supporterUsername: currentUser.username,
      postId: req.id,
      message: "Nộp đơn xin cộng tác vào dự án"
    })
    .then(() => {
      addNotification({
        title: "Đã nộp đơn cộng tác",
        text: `Bạn đã ứng tuyển tham gia dự án "${req.title}".`,
        time: "Vừa xong",
        read: false
      });
      handleFetchRequests();
      alert("Ứng tuyển thành công! Tác giả dự án sẽ liên hệ lại với bạn.");
    })
    .catch(err => {
      alert("Lỗi khi nộp đơn cộng tác: " + (err.response?.data?.message || err.message));
    });
  };

  const handleHireProvider = (prov) => {
    if (prov.username === currentUser.username) {
      alert("Bạn không thể tự gửi yêu cầu cho chính mình!");
      return;
    }

    const confirmHire = window.confirm(`Bạn muốn gửi lời mời cộng tác tới @${prov.username}? Bạn sẽ ký quỹ cam kết ${prov.price} Pts.`);
    if (!confirmHire) return;

    if (currentUser.bucket < prov.price) {
      alert(`Số dư điểm không đủ! Bạn cần cam kết ký quỹ ${prov.price} điểm nhưng chỉ có ${currentUser.bucket} điểm.`);
      return;
    }

    tradePostsApi.apply(prov.id, {
      supporterUsername: currentUser.username,
      postId: prov.id,
      message: "Gửi lời mời cộng tác"
    })
    .then(() => {
      addNotification({
        title: "Gửi lời mời cộng tác",
        text: `Bạn đã đề xuất cộng tác với @${prov.username}. Ký quỹ: -${prov.price} Pts.`,
        time: "Vừa xong",
        read: false
      });
      handleFetchProvisions();
      alert(`Gửi lời đề nghị cộng tác thành công! Hệ thống tạm giữ ${prov.price} Pts cam kết.`);
    })
    .catch(err => {
      alert("Lỗi khi đề xuất cộng tác: " + (err.response?.data?.message || err.message));
    });
  };

  // Helper to parse support provisions (offers)
  const parseCollaborationProvision = (content) => {
    let parsedSkills = ["React", "Collaboration"];
    let bio = content || "";

    if (content && content.includes("Skills:") && content.includes("Bio:")) {
      try {
        const parts = content.split(" | ");
        for (const part of parts) {
          if (part.startsWith("Skills: ")) {
            const skillsStr = part.replace("Skills: ", "");
            parsedSkills = skillsStr.split(",").map(s => s.trim()).filter(s => s !== "");
          }
          else if (part.startsWith("Bio: ")) bio = part.replace("Bio: ", "");
        }
      } catch (e) {
        console.error(e);
      }
    }
    return { skills: parsedSkills, bio };
  };

  if (loadingUser) {
    return (
      <div className="collaboration-view fade-in" style={{ padding: '30px' }}>
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)' }}>
          <div className="gradient-text" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Đang tải thông tin người dùng...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="collaboration-view fade-in" style={{ padding: '30px' }}>
      
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>Hợp Tác Phát Triển (COLLABORATION)</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Tìm kiếm đối tác đồng hành phát triển dự án hoặc đăng hồ sơ cá nhân sẵn sàng bắt tay hợp tác xây dựng sản phẩm.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          {
          currentUser?.permissions?.includes('TRADE_POST_CREATE') && (
            activeSubTab === 'requests' ? (
              <button className="btn btn-primary" onClick={() => setShowRequestForm(!showRequestForm)}>
                {showRequestForm ? 'Đóng Form' : 'Tìm đối tác mới'}
              </button>
            ) : (
              <button className="btn btn-secondary" onClick={() => setShowProvisionForm(!showProvisionForm)}>
              {showProvisionForm ? 'Đóng Form' : 'Đăng tin Cung cấp'}
            </button>
          ))}
        </div>
      </div>

      {/* Form Đăng Yêu cầu */}
      {showRequestForm && activeSubTab === 'requests' && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '30px', animation: 'slideUp 0.3s ease' }}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Đăng tin tuyển đối tác làm chung dự án (Ký quỹ thưởng mốc)</h2>
          <form onSubmit={handlePostRequest}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label>Tên dự án / Vị trí tuyển</label>
                <input 
                  type="text" 
                  placeholder="Ví dụ: Tìm Backend Developer làm Web AI, Tìm Designer làm UI app..." 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  required 
                />
              </div>
              <div>
                <label>Điểm ký quỹ cột mốc (Pts)</label>
                <input 
                  type="number" 
                  min="100" 
                  step="50"
                  value={pointsReward} 
                  onChange={(e) => setPointsReward(e.target.value)} 
                  required 
                />
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label>Mô tả chi tiết dự án, quyền lợi và hình thức cộng tác</label>
              <textarea 
                rows="4" 
                placeholder="Nêu rõ mục tiêu dự án, tiến độ hiện tại, vai trò đối tác cần đảm nhận và cách thức phân chia lợi ích..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline" onClick={() => setShowRequestForm(false)}>Hủy</button>
              <button type="submit" className="btn btn-primary">Xác nhận tuyển đối tác</button>
            </div>
          </form>
        </div>
      )}

      {/* Form Đăng tin Cung cấp */}
      {showProvisionForm && activeSubTab === 'provisions' && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '30px', animation: 'slideUp 0.3s ease' }}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Đăng hồ sơ sẵn sàng cộng tác (Tìm team)</h2>
          <form onSubmit={handlePostProvision}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label>Vai trò muốn cộng tác</label>
                <input 
                  type="text" 
                  placeholder="Ví dụ: Frontend Developer, UI/UX Designer..." 
                  value={provRole} 
                  onChange={(e) => setProvRole(e.target.value)} 
                  required 
                />
              </div>
              <div>
                <label>Điểm cam kết trách nhiệm tối thiểu (Pts)</label>
                <input 
                  type="number" 
                  min="50" 
                  step="50"
                  value={provCost} 
                  onChange={(e) => setProvCost(e.target.value)} 
                  required 
                />
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label>Kỹ năng bạn sở hữu (phân cách bằng dấu phẩy)</label>
              <input 
                type="text" 
                placeholder="Figma, React Native, Python Node.js" 
                value={provSkills} 
                onChange={(e) => setProvSkills(e.target.value)} 
                required 
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label>Giới thiệu bản thân & Định hướng dự án muốn collab</label>
              <textarea 
                rows="4" 
                placeholder="Mô tả kỹ quỹ thời gian rảnh, thế mạnh của bạn và kiểu dự án (Web, AI, Mobile) bạn muốn tham gia..."
                value={provBio}
                onChange={(e) => setProvBio(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline" onClick={() => setShowProvisionForm(false)}>Hủy</button>
              <button type="submit" className="btn btn-secondary">Đăng hồ sơ</button>
            </div>
          </form>
        </div>
      )}

      {/* Navigation Sub-Tabs: Requests first, provisions second */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border-subtle)', marginBottom: '30px', gap: '20px' }}>
        <button 
          onClick={() => setActiveSubTab('requests')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeSubTab === 'requests' ? '2px solid var(--primary)' : '2px solid transparent',
            color: activeSubTab === 'requests' ? 'var(--primary)' : 'var(--text-secondary)',
            padding: '12px 6px',
            fontSize: '1.05rem',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'var(--transition-fast)'
          }}
        >
          Dự án tìm đối tác ({collaborationRequests.length})
        </button>
        <button 
          onClick={() => setActiveSubTab('provisions')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeSubTab === 'provisions' ? '2px solid var(--secondary)' : '2px solid transparent',
            color: activeSubTab === 'provisions' ? 'var(--secondary)' : 'var(--text-secondary)',
            padding: '12px 6px',
            fontSize: '1.05rem',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'var(--transition-fast)'
          }}
        >
          Nhân sự tìm Team ({collaborationProvisions.length})
        </button>
      </div>

      {/* Rendering contents */}
      {activeSubTab === 'requests' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {collaborationRequests.map((req) => {
            const isOwner = req.username === currentUser.username;
            const hasApplied = req.applicationCount > 0;

            return (
              <div key={req.id} className="glass-panel" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.3rem', marginBottom: '8px' }}>{req.title}</h3>
                    
                    {/* Project Info — Mở rộng khi di chuột */}
                    {req.projectName && (
                      <div
                        style={{
                          marginBottom: '8px',
                          background: 'rgba(99, 102, 241, 0.15)',
                          border: '1px solid rgba(99, 102, 241, 0.3)',
                          borderRadius: '8px',
                          padding: '8px 12px',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={() => setHoveredProject(`collaboration-req-${req.id}`)}
                        onMouseLeave={() => setHoveredProject(null)}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 500 }}>
                          📌 {req.projectName}
                          {req.projectType && (
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 400 }}>
                              ({req.projectType})
                            </span>
                          )}
                          <span style={{ marginLeft: 'auto', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                            {hoveredProject === `collaboration-req-${req.id}` ? '▲' : '▼'}
                          </span>
                        </div>

                        {/* Chi tiết mở rộng */}
                        {hoveredProject === `collaboration-req-${req.id}` && req.projectDescription && (
                          <div style={{
                            marginTop: '8px',
                            paddingTop: '8px',
                            borderTop: '1px solid rgba(99, 102, 241, 0.2)',
                            fontSize: '0.85rem',
                            color: 'var(--text-secondary)',
                            lineHeight: '1.5'
                          }}>
                            {req.projectDescription}
                          </div>
                        )}
                      </div>
                    )}
                    
                    <span className="badge badge-primary">Trạng thái: Open</span>
                  </div>
                  
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ color: 'var(--primary)', fontWeight: 'bold', fontSize: '1.4rem' }}>{req.price} Pts</div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Yêu cầu bởi: @{req.username}</span>
                  </div>
                </div>

                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '20px', lineHeight: '1.5' }}>
                  {req.content}
                </p>

                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  borderTop: '1px solid var(--border-subtle)', 
                  paddingTop: '16px' 
                }}>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    <span>Số người xin collab: <strong>{req.applicationCount}</strong></span>
                  </div>
                  
                  {isOwner ? (
                    <button className="btn btn-outline btn-sm" disabled>
                      Xem đơn xin collab
                    </button>
                  ) : hasApplied ? (
                    <button className="btn btn-outline btn-sm" disabled>
                      Đã nộp đơn collab
                    </button>
                  ) : (
                    <button className="btn btn-primary btn-sm" onClick={() => handleApplyRequest(req)}>
                      Đăng ký Collab
                    </button>
                  )}
                </div>
                <TradePostActions tradePost={req} currentUser={currentUser} onActionDone={handleFetchRequests} />
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid-3">
          {collaborationProvisions.map((dev) => {
            const { skills: sk, bio: b } = parseCollaborationProvision(dev.content);
            return (
              <div key={dev.id} className="glass-panel" style={{
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '340px'
              }}>
                <div>
                  <div style={{ display: 'flex', gap: '14px', alignItems: 'center', marginBottom: '16px' }}>
                    <div style={{ 
                      width: '50px', 
                      height: '50px', 
                      borderRadius: '50%', 
                      background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      fontWeight: 'bold', 
                      color: '#000' 
                    }}>
                      {dev.username.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>@{dev.username}</h3>
                      <span style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>{dev.title}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '12px', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="none" style={{ color: 'var(--warning)' }}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                      4.9
                    </span>
                    <span>• {dev.applicationCount || 0} lần collab</span>
                  </div>

                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {b}
                  </p>
                </div>

                <div>
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '16px', position: 'relative' }}>
                    {/* Project Info — Mở rộng khi di chuột */}
                    {dev.projectName && (
                      <div
                        style={{
                          background: 'rgba(99, 102, 241, 0.15)',
                          border: '1px solid rgba(99, 102, 241, 0.3)',
                          borderRadius: '6px',
                          padding: '6px 10px',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          fontSize: '0.75rem',
                          color: 'var(--primary)',
                          fontWeight: 500
                        }}
                        onMouseEnter={() => setHoveredProject(`collaboration-dev-${dev.id}`)}
                        onMouseLeave={() => setHoveredProject(null)}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          📌 {dev.projectName}
                          <span style={{ marginLeft: 'auto', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                            {hoveredProject === `collaboration-dev-${dev.id}` ? '▲' : '▼'}
                          </span>
                        </div>

                        {/* Chi tiết mở rộng */}
                        {hoveredProject === `collaboration-dev-${dev.id}` && dev.projectDescription && (
                          <div style={{
                            marginTop: '6px',
                            paddingTop: '6px',
                            borderTop: '1px solid rgba(99, 102, 241, 0.2)',
                            fontSize: '0.75rem',
                            color: 'var(--text-secondary)',
                            lineHeight: '1.4'
                          }}>
                            {dev.projectDescription}
                          </div>
                        )}
                      </div>
                    )}
                    {sk.map((skill, idx) => (
                      <span key={idx} className="badge badge-secondary" style={{ fontSize: '0.65rem' }}>{skill}</span>
                    ))}
                  </div>

                  <button className="btn btn-secondary btn-sm" style={{ width: '100%' }} onClick={() => handleHireProvider(dev)}>
                    Liên hệ hợp tác ({dev.price} Pts)
                  </button>
                  <TradePostActions tradePost={dev} currentUser={currentUser} onActionDone={handleFetchProvisions} />
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}

