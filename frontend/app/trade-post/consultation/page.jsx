'use client';

import React, { useState, useEffect } from 'react';
import AppShell, { useAppShell } from '../../AppShell';
import { tradePostsApi } from '../../../src/api';
import TradePostFormOptions from '../TradePostFormOptions';
import TradePostActions from '../TradePostActions';

export default function ConsultationPage() {
  return (
    <AppShell>
      <ConsultationInner />
    </AppShell>
  );
}

function ConsultationInner() {
  const { currentUser, addNotification, loadingUser } = useAppShell();
  return <ConsultationView currentUser={currentUser} addNotification={addNotification} loadingUser={loadingUser} />;
}

function ConsultationView({ currentUser, addNotification, loadingUser }) {
  const [activeSubTab, setActiveSubTab] = useState('requests'); // requests, provisions
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showProvisionForm, setShowProvisionForm] = useState(false);
  const [hoveredProject, setHoveredProject] = useState(null); // Track hovered project

  const [consultationRequests, setConsultationRequests] = useState([]);
  const [consultationProvisions, setConsultationProvisions] = useState([]);

  const handleFetchRequests = () => {
    tradePostsApi.getConsultationRequests()
      .then(res => setConsultationRequests(res.data))
      .catch(err => console.error('Lỗi khi tải yêu cầu tư vấn:', err));
  };

  const handleFetchProvisions = () => {
    tradePostsApi.getConsultationOffers()
      .then(res => setConsultationProvisions(res.data))
      .catch(err => console.error('Lỗi khi tải danh sách chuyên gia tư vấn:', err));
  };

  useEffect(() => {
    handleFetchRequests();
    handleFetchProvisions();
  }, []);

  // New Request Form States
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [reward, setReward] = useState(300);
  const [reqSkillIds, setReqSkillIds] = useState([]);
  const [reqProjectId, setReqProjectId] = useState(null);

  // New Provision Form States
  const [provRole, setProvRole] = useState('Senior Advisor');
  const [provSkills, setProvSkills] = useState('');
  const [provBio, setProvBio] = useState('');
  const [provCost, setProvCost] = useState(500);
  const [offerSkillIds, setOfferSkillIds] = useState([]);
  const [offerProjectId, setOfferProjectId] = useState(null);

  const handlePostRequest = (e) => {
    e.preventDefault();
    const cost = parseInt(reward);

    if (currentUser.bucket < cost) {
      alert(`Số dư điểm không đủ! Bạn cần ${cost} điểm để cam kết phần thưởng tư vấn nhưng chỉ có ${currentUser.bucket} điểm.`);
      return;
    }

    tradePostsApi.create({
      title,
      content: description,
      price: cost,
      applicationLimit: 1,
      postType: "REQUEST",
      tradeType: "CONSULTATION",
      username: currentUser.username,
      skillId: reqSkillIds,
      projectId: reqProjectId
    })
    .then(() => {
      setReqSkillIds([]);
      setReqProjectId(null);
      addNotification({
        title: "Đăng yêu cầu tư vấn thành công",
        text: `Yêu cầu tư vấn "${title}" đã được đăng. Ký quỹ: -${cost} Pts.`,
        time: "Vừa xong",
        read: false
      });
      handleFetchRequests();

      setTitle('');
      setDescription('');
      setReward(300);
      setShowRequestForm(false);
    })
    .catch(err => {
      alert("Lỗi khi tạo yêu cầu tư vấn: " + (err.response?.data?.message || err.message));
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
      tradeType: "CONSULTATION",
      username: currentUser.username,
      skillId: offerSkillIds,
      projectId: offerProjectId
    })
    .then(() => {
      setOfferSkillIds([]);
      setOfferProjectId(null);
      addNotification({
        title: "Đăng tin cung cấp tư vấn",
        text: `Gói tư vấn chuyên gia "${provRole}" của bạn đã được đăng với giá ${provCost} Pts.`,
        time: "Vừa xong",
        read: false
      });
      handleFetchProvisions();

      setProvRole('Senior Advisor');
      setProvSkills('');
      setProvBio('');
      setProvCost(500);
      setShowProvisionForm(false);
    })
    .catch(err => {
      alert("Lỗi khi đăng tin cung cấp: " + (err.response?.data?.message || err.message));
    });
  };

  const handleApplyRequest = (req) => {
    const confirmApply = window.confirm(`Bạn muốn ứng cử cung cấp tư vấn cho yêu cầu "${req.title}"?`);
    if (!confirmApply) return;

    tradePostsApi.apply(req.id, {
      supporterUsername: currentUser.username,
      postId: req.id,
      message: "Ứng tuyển cung cấp tư vấn chuyên môn"
    })
    .then(() => {
      addNotification({
        title: "Đã ứng cử tư vấn",
        text: `Bạn đã ứng cử giải quyết yêu cầu tư vấn "${req.title}".`,
        time: "Vừa xong",
        read: false
      });
      handleFetchRequests();
      alert("Ứng cử thành công! Tác giả sẽ xem xét profile và liên hệ với bạn để lên lịch tư vấn.");
    })
    .catch(err => {
      alert("Lỗi khi ứng cử: " + (err.response?.data?.message || err.message));
    });
  };

  const handleHireConsultant = (prov) => {
    if (prov.username === currentUser.username) {
      alert("Bạn không thể tự thuê chính mình!");
      return;
    }

    const confirmHire = window.confirm(`Bạn muốn đặt lịch tư vấn với chuyên gia @${prov.username} với chi phí ${prov.price} Pts?`);
    if (!confirmHire) return;

    if (currentUser.bucket < prov.price) {
      alert(`Số dư điểm không đủ! Bạn cần ${prov.price} điểm để đặt lịch nhưng chỉ có ${currentUser.bucket} điểm.`);
      return;
    }

    tradePostsApi.apply(prov.id, {
      supporterUsername: currentUser.username,
      postId: prov.id,
      message: "Thuê chuyên gia tư vấn"
    })
    .then(() => {
      addNotification({
        title: "Đã đặt lịch tư vấn chuyên gia",
        text: `Bạn đã đặt lịch tư vấn với ${prov.username}. Tạm giữ: -${prov.price} Pts.`,
        time: "Vừa xong",
        read: false
      });
      handleFetchProvisions();
      alert(`Đặt lịch thành công! Hệ thống tạm khóa ${prov.price} Pts. Chuyên gia sẽ liên hệ lên lịch họp online.`);
    })
    .catch(err => {
      alert("Lỗi khi đặt lịch: " + (err.response?.data?.message || err.message));
    });
  };

  // Helper to parse support provisions (offers)
  const parseConsultantProvision = (content) => {
    let parsedSkills = ["System Design", "React Lead"];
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
      <div className="consultation-view fade-in" style={{ padding: '30px' }}>
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)' }}>
          <div className="gradient-text" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Đang tải thông tin người dùng...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="consultation-view fade-in" style={{ padding: '30px' }}>
      
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>Tư Vấn Công Nghệ (Consultation)</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Nhận giải pháp thiết kế hệ thống, review code từ chuyên gia hoặc cung cấp dịch vụ tư vấn 1-1 tích lũy điểm thưởng.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          {
          currentUser?.permissions?.includes('TRADE_POST_CREATE') && (
            activeSubTab === 'requests' ? (
              <button className="btn btn-primary" onClick={() => setShowRequestForm(!showRequestForm)}>
                {showRequestForm ? 'Đóng Form' : 'Đăng yêu cầu Tư vấn'}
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
          <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Đăng yêu cầu cần chuyên gia tư vấn (Chi trả điểm)</h2>
          <form onSubmit={handlePostRequest}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label>Chủ đề cần tư vấn</label>
                <input 
                  type="text" 
                  placeholder="Ví dụ: Thiết kế hệ thống chat real-time, tư vấn định hướng công việc..." 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  required 
                />
              </div>
              <div>
                <label>Điểm thưởng giải ngân (Pts)</label>
                <input 
                  type="number" 
                  min="100" 
                  step="50"
                  value={reward} 
                  onChange={(e) => setReward(e.target.value)} 
                  required 
                />
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label>Chi tiết câu hỏi hoặc bối cảnh cần tư vấn</label>
              <textarea 
                rows="4" 
                placeholder="Mô tả kỹ các vấn đề bạn đang gặp phải, stack công nghệ hiện tại và mong muốn chuyên gia tư vấn giải pháp gì..."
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
              <button type="submit" className="btn btn-primary">Xác nhận Đăng yêu cầu</button>
            </div>
          </form>
        </div>
      )}

      {/* Form Đăng tin Cung cấp */}
      {showProvisionForm && activeSubTab === 'provisions' && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '30px', animation: 'slideUp 0.3s ease' }}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Đăng tin cung cấp dịch vụ tư vấn chuyên nghiệp (Nhận điểm)</h2>
          <form onSubmit={handlePostProvision}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label>Lĩnh vực / Chuyên môn tư vấn</label>
                <input 
                  type="text" 
                  placeholder="Ví dụ: Tư vấn thiết kế Microservices, Review Code Frontend..." 
                  value={provRole} 
                  onChange={(e) => setProvRole(e.target.value)} 
                  required 
                />
              </div>
              <div>
                <label>Mức phí tư vấn (Pts / buổi 60p)</label>
                <input 
                  type="number" 
                  min="100" 
                  step="50"
                  value={provCost} 
                  onChange={(e) => setProvCost(e.target.value)} 
                  required 
                />
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label>Kỹ năng bổ trợ (phân cách bằng dấu phẩy)</label>
              <input 
                type="text" 
                placeholder="Kubernetes, System Design, React Performance" 
                value={provSkills} 
                onChange={(e) => setProvSkills(e.target.value)} 
                required 
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label>Giới thiệu hồ sơ & Kinh nghiệm làm việc thực tế</label>
              <textarea 
                rows="4" 
                placeholder="Mô tả kinh nghiệm thực chiến của bạn, các hệ thống lớn bạn từng làm để người thuê tin tưởng..."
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
              <button type="submit" className="btn btn-secondary">Đăng ký Chuyên gia</button>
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
          Yêu cầu tư vấn từ cộng đồng ({consultationRequests.length})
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
          Chuyên gia tư vấn có sẵn ({consultationProvisions.length})
        </button>
      </div>

      {/* Rendering contents */}
      {activeSubTab === 'requests' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {consultationRequests.map((req) => {
            const isOwner = req.username === currentUser.username;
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
                        onMouseEnter={() => setHoveredProject(`consultation-req-${req.id}`)}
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
                            {hoveredProject === `consultation-req-${req.id}` ? '▲' : '▼'}
                          </span>
                        </div>

                        {/* Chi tiết mở rộng */}
                        {hoveredProject === `consultation-req-${req.id}` && req.projectDescription && (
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
                    
                    <span className="badge badge-primary">Tình trạng: Open</span>
                  </div>
                  
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ color: 'var(--primary)', fontWeight: 'bold', fontSize: '1.4rem' }}>+{req.price} Pts</div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Đăng bởi: @{req.username}</span>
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
                    <span>Số người ứng tuyển tư vấn: <strong>{req.applicationCount}</strong></span>
                  </div>
                  
                  {isOwner ? (
                    <button className="btn btn-outline btn-sm" disabled>
                      Xem danh sách ứng cử
                    </button>
                  ) : (
                    <button className="btn btn-primary btn-sm" onClick={() => handleApplyRequest(req)}>
                      Nhận Tư vấn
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
          {consultationProvisions.map((dev) => {
            const { skills: sk, bio: b } = parseConsultantProvision(dev.content);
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
                    <span>• {dev.applicationCount || 0} lần tư vấn</span>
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
                        onMouseEnter={() => setHoveredProject(`consultation-dev-${dev.id}`)}
                        onMouseLeave={() => setHoveredProject(null)}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          📌 {dev.projectName}
                          <span style={{ marginLeft: 'auto', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                            {hoveredProject === `consultation-dev-${dev.id}` ? '▲' : '▼'}
                          </span>
                        </div>

                        {/* Chi tiết mở rộng */}
                        {hoveredProject === `consultation-dev-${dev.id}` && dev.projectDescription && (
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

                  <button className="btn btn-secondary btn-sm" style={{ width: '100%' }} onClick={() => handleHireConsultant(dev)}>
                    Đặt lịch tư vấn ({dev.price} Pts)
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

