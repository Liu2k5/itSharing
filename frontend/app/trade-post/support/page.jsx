'use client';

import React, { useState, useEffect } from 'react';
import AppShell, { useAppShell } from '../../AppShell';
import { tradePostsApi } from '../../../src/api';
import TradePostFormOptions from '../TradePostFormOptions';
import TradePostActions from '../TradePostActions';

export default function SupportPage() {
  return (
    <AppShell>
      <SupportInner />
    </AppShell>
  );
}

function SupportInner() {
  const { currentUser, addNotification, loadingUser } = useAppShell();
  return <SupportView currentUser={currentUser} addNotification={addNotification} loadingUser={loadingUser} />;
}

function SupportView({ currentUser, addNotification, loadingUser }) {
  const [activeSubTab, setActiveSubTab] = useState('requests'); // requests, provisions
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showProvisionForm, setShowProvisionForm] = useState(false);
  const [hoveredProject, setHoveredProject] = useState(null); // Track hovered project

  const [supportRequests, setSupportRequests] = useState([]);
  const [supportProvisions, setSupportProvisions] = useState([]);

  const handleFetchRequests = () => {
    tradePostsApi.getSupportRequests()
      .then(res => setSupportRequests(res.data))
      .catch(err => console.error('Lỗi khi tải yêu cầu hỗ trợ:', err));
  };

  const handleFetchProvisions = () => {
    tradePostsApi.getSupportOffers()
      .then(res => setSupportProvisions(res.data))
      .catch(err => console.error('Lỗi khi tải dịch vụ hỗ trợ:', err));
  };

  useEffect(() => {
    handleFetchRequests();
    handleFetchProvisions();
  }, []);

  // New Request Form States
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState(300);
  const [duration, setDuration] = useState('1 ngày');
  const [techStack, setTechStack] = useState('');
  const [reqSkillIds, setReqSkillIds] = useState([]);
  const [reqProjectId, setReqProjectId] = useState(null);

  // New Provision Form States
  const [provRole, setProvRole] = useState('Frontend Engineer');
  const [provSkills, setProvSkills] = useState('');
  const [provBio, setProvBio] = useState('');
  const [provCost, setProvCost] = useState(300);
  const [offerSkillIds, setOfferSkillIds] = useState([]);
  const [offerProjectId, setOfferProjectId] = useState(null);

  const handlePostRequest = (e) => {
    e.preventDefault();
    const cost = parseInt(budget);

    if (currentUser.bucket < cost) {
      alert(`Số dư điểm không đủ! Bạn cần ${cost} điểm để đặt ngân sách nhưng chỉ có ${currentUser.bucket} điểm.`);
      return;
    }

    tradePostsApi.create({
      title,
      content: `Duration: ${duration} | TechStack: ${techStack} | Desc: ${description}`,
      price: cost,
      applicationLimit: 1,
      postType: "REQUEST",
      tradeType: "SUPPORT",
      username: currentUser.username,
      skillId: reqSkillIds,
      projectId: reqProjectId
    })
    .then(() => {
      setReqSkillIds([]);
      setReqProjectId(null);
      addNotification({
        title: "Đăng yêu cầu hỗ trợ thành công",
        text: `Yêu cầu "${title}" đã được đăng tuyển. Ký quỹ: -${cost} Pts.`,
        time: "Vừa xong",
        read: false
      });
      handleFetchRequests();

      setTitle('');
      setDescription('');
      setBudget(300);
      setDuration('1 ngày');
      setTechStack('');
      setShowRequestForm(false);
    })
    .catch(err => {
      alert("Lỗi khi tạo yêu cầu hỗ trợ: " + (err.response?.data?.message || err.message));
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
      tradeType: "SUPPORT",
      username: currentUser.username,
      skillId: offerSkillIds,
      projectId: offerProjectId
    })
    .then(() => {
      setOfferSkillIds([]);
      setOfferProjectId(null);
      addNotification({
        title: "Đăng tin cung cấp dịch vụ hỗ trợ",
        text: `Bạn đã đăng tin cung cấp dịch vụ "${provRole}" với mức phí ${provCost} Pts.`,
        time: "Vừa xong",
        read: false
      });
      handleFetchProvisions();

      setProvRole('Frontend Engineer');
      setProvSkills('');
      setProvBio('');
      setProvCost(300);
      setShowProvisionForm(false);
    })
    .catch(err => {
      alert("Lỗi khi đăng tin cung cấp: " + (err.response?.data?.message || err.message));
    });
  };

  const handleApplyRequest = (req) => {
    const confirmApply = window.confirm(`Bạn muốn nhận giải quyết yêu cầu hỗ trợ "${req.title}"?`);
    if (!confirmApply) return;

    tradePostsApi.apply(req.id, {
      supporterUsername: currentUser.username,
      postId: req.id,
      message: "Ứng tuyển hỗ trợ kỹ thuật"
    })
    .then(() => {
      addNotification({
        title: "Đã ứng tuyển hỗ trợ",
        text: `Bạn ứng tuyển giúp đỡ yêu cầu "${req.title}" thành công.`,
        time: "Vừa xong",
        read: false
      });
      handleFetchRequests();
      alert("Ứng tuyển thành công! Tác giả yêu cầu sẽ liên hệ trao đổi chi tiết qua inbox.");
    })
    .catch(err => {
      alert("Lỗi khi ứng tuyển: " + (err.response?.data?.message || err.message));
    });
  };

  const handleHireProvider = (prov) => {
    if (prov.username === currentUser.username) {
      alert("Bạn không thể tự thuê chính mình!");
      return;
    }

    const confirmHire = window.confirm(`Bạn muốn thuê @${prov.username} hỗ trợ kỹ thuật với chi phí đề xuất ${prov.price} Pts?`);
    if (!confirmHire) return;

    if (currentUser.bucket < prov.price) {
      alert(`Số dư điểm không đủ! Bạn cần ${prov.price} điểm để thuê nhưng chỉ có ${currentUser.bucket} điểm.`);
      return;
    }

    tradePostsApi.apply(prov.id, {
      supporterUsername: currentUser.username,
      postId: prov.id,
      message: "Thuê hỗ trợ kỹ thuật"
    })
    .then(() => {
      addNotification({
        title: "Gửi lời mời hỗ trợ kỹ thuật",
        text: `Bạn đã thuê ${prov.username} hỗ trợ kỹ thuật. Tạm giữ: -${prov.price} Pts.`,
        time: "Vừa xong",
        read: false
      });
      handleFetchProvisions();
      alert(`Đã gửi yêu cầu thuê ${prov.username} hỗ trợ thành công! Hệ thống tạm giữ ${prov.price} Pts ký quỹ.`);
    })
    .catch(err => {
      alert("Lỗi khi thuê: " + (err.response?.data?.message || err.message));
    });
  };

  // Helper to parse support requests
  const parseSupportRequest = (content) => {
    let parsedDuration = "1 ngày";
    let parsedTech = ["React"];
    let desc = content || "";

    if (content && content.includes("Duration:") && content.includes("TechStack:")) {
      try {
        const parts = content.split(" | ");
        for (const part of parts) {
          if (part.startsWith("Duration: ")) parsedDuration = part.replace("Duration: ", "");
          else if (part.startsWith("TechStack: ")) {
            const techStr = part.replace("TechStack: ", "");
            parsedTech = techStr.split(",").map(t => t.trim()).filter(t => t !== "");
          }
          else if (part.startsWith("Desc: ")) desc = part.replace("Desc: ", "");
        }
      } catch (e) {
        console.error(e);
      }
    }
    return { duration: parsedDuration, techStack: parsedTech, desc };
  };

  // Helper to parse support provisions (offers)
  const parseSupportProvision = (content) => {
    let parsedSkills = ["React", "CSS"];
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
      <div className="support-view fade-in" style={{ padding: '30px' }}>
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)' }}>
          <div className="gradient-text" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Đang tải thông tin người dùng...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="support-view fade-in" style={{ padding: '30px' }}>
      
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>Hỗ Trợ Kỹ Thuật (SUPPORT)</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Tìm người trợ giúp debug sửa lỗi gấp hoặc đăng tin cung cấp các gói sửa lỗi, setup server.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          {
          currentUser?.permissions?.includes('TRADE_POST_CREATE') && (
            activeSubTab === 'requests' ? (
              <button className="btn btn-primary" onClick={() => setShowRequestForm(!showRequestForm)}>
                {showRequestForm ? 'Đóng Form' : 'Yêu cầu Hỗ trợ'}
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
          <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Đăng yêu cầu cần hỗ trợ kỹ thuật (Chi trả điểm)</h2>
          <form onSubmit={handlePostRequest}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label>Tên công việc / Lỗi cần debug</label>
                <input 
                  type="text" 
                  placeholder="Ví dụ: Sửa lỗi crash component trong React Native, cấu hình SSL..." 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  required 
                />
              </div>
              <div>
                <label>Thời hạn giải quyết</label>
                <input 
                  type="text" 
                  placeholder="Ví dụ: 3 giờ, 1 ngày" 
                  value={duration} 
                  onChange={(e) => setDuration(e.target.value)} 
                  required 
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label>Ngân sách chi trả (Pts)</label>
                <input 
                  type="number" 
                  min="50" 
                  step="50"
                  value={budget} 
                  onChange={(e) => setBudget(e.target.value)} 
                  required 
                />
              </div>
              <div>
                <label>Tech Stack yêu cầu (phân cách bằng dấu phẩy)</label>
                <input 
                  type="text" 
                  placeholder="React, CSS, Nginx" 
                  value={techStack} 
                  onChange={(e) => setTechStack(e.target.value)} 
                  required 
                />
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label>Chi tiết lỗi gặp phải hoặc mô tả task cần hỗ trợ</label>
              <textarea 
                rows="4" 
                placeholder="Mô tả kỹ lỗi gặp phải, log lỗi (nếu có) và mong muốn sửa lỗi..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <TradePostFormOptions
              selectedSkillIds={reqSkillIds}
              onSkillChange={setReqSkillIds}
              selectedProjectId={reqProjectId}
              onProjectChange={setReqProjectId}
            />

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline" onClick={() => setShowRequestForm(false)}>Hủy</button>
              <button type="submit" className="btn btn-primary">Xác nhận Đăng tuyển</button>
            </div>
          </form>
        </div>
      )}

      {/* Form Đăng tin Cung cấp */}
      {showProvisionForm && activeSubTab === 'provisions' && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '30px', animation: 'slideUp 0.3s ease' }}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Đăng tin cung cấp dịch vụ hỗ trợ (Nhận điểm)</h2>
          <form onSubmit={handlePostProvision}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label>Vai trò / Chuyên môn hỗ trợ</label>
                <input 
                  type="text" 
                  placeholder="Ví dụ: Chuyên gia Debug React, Setup CI/CD..." 
                  value={provRole} 
                  onChange={(e) => setProvRole(e.target.value)} 
                  required 
                />
              </div>
              <div>
                <label>Điểm phí hỗ trợ (Pts / Task hoặc Giờ)</label>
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
              <label>Kỹ năng (phân cách bằng dấu phẩy)</label>
              <input 
                type="text" 
                placeholder="React, Docker, Node.js" 
                value={provSkills} 
                onChange={(e) => setProvSkills(e.target.value)} 
                required 
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label>Giới thiệu bản thân & Kinh nghiệm hỗ trợ</label>
              <textarea 
                rows="4" 
                placeholder="Giới thiệu nhanh các công nghệ bạn rành, các lỗi bạn thường fix..."
                value={provBio}
                onChange={(e) => setProvBio(e.target.value)}
                required
              />
            </div>
            <TradePostFormOptions
              selectedSkillIds={offerSkillIds}
              onSkillChange={setOfferSkillIds}
              selectedProjectId={offerProjectId}
              onProjectChange={setOfferProjectId}
            />
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline" onClick={() => setShowProvisionForm(false)}>Hủy</button>
              <button type="submit" className="btn btn-secondary">Đăng gói Hỗ trợ</button>
            </div>
          </form>
        </div>
      )}

      {/* Tab Selector */}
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
          Yêu cầu hỗ trợ kỹ thuật ({supportRequests.length})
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
          Cung cấp dịch vụ hỗ trợ ({supportProvisions.length})
        </button>
      </div>

      {/* Grid rendering */}
      {activeSubTab === 'requests' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {supportRequests.map((req) => {
            const isOwner = req.username === currentUser.username;
            const { duration: dur, techStack: tech, desc: d } = parseSupportRequest(req.content);
            const hasApplied = req.applicationCount > 0; // check if there is an application

            return (
              <div key={req.id} className="glass-panel" style={{ padding: '24px', position: 'relative' }}>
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
                        onMouseEnter={() => setHoveredProject(`support-req-${req.id}`)}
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
                            {hoveredProject === `support-req-${req.id}` ? '▲' : '▼'}
                          </span>
                        </div>

                        {/* Chi tiết mở rộng */}
                        {hoveredProject === `support-req-${req.id}` && req.projectDescription && (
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
                    
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <span className="badge badge-primary">Thời gian: {dur}</span>
                      {tech.map((t, i) => (
                        <span key={i} className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>{t}</span>
                      ))}
                    </div>
                  </div>
                  
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ color: 'var(--primary)', fontWeight: 'bold', fontSize: '1.4rem' }}>{req.price} Pts</div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Đăng bởi: @{req.username}</span>
                  </div>
                </div>

                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '20px', lineHeight: '1.5' }}>
                  {d}
                </p>

                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  borderTop: '1px solid var(--border-subtle)', 
                  paddingTop: '16px' 
                }}>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    <span>Số người ứng tuyển: <strong>{req.applicationCount}</strong></span>
                  </div>
                  
                  {isOwner ? (
                    <button className="btn btn-outline btn-sm" disabled>
                      Quản lý yêu cầu
                    </button>
                  ) : hasApplied ? (
                    <button className="btn btn-outline btn-sm" disabled>
                      Đã có ứng cử viên
                    </button>
                  ) : (
                    <button className="btn btn-primary btn-sm" onClick={() => handleApplyRequest(req)}>
                      Ứng tuyển hỗ trợ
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
          {supportProvisions.map((dev) => {
            const { skills: sk, bio: b } = parseSupportProvision(dev.content);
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
                    <span>• {dev.applicationCount || 0} task hoàn thành</span>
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
                        onMouseEnter={() => setHoveredProject(`support-dev-${dev.id}`)}
                        onMouseLeave={() => setHoveredProject(null)}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          📌 {dev.projectName}
                          <span style={{ marginLeft: 'auto', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                            {hoveredProject === `support-dev-${dev.id}` ? '▲' : '▼'}
                          </span>
                        </div>

                        {/* Chi tiết mở rộng */}
                        {hoveredProject === `support-dev-${dev.id}` && dev.projectDescription && (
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
                    Liên hệ sửa lỗi ({dev.price} Pts)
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

