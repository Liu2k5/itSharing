'use client';

import React, { useState, useEffect } from 'react';
import AppShell, { useAppShell } from '../../AppShell';
import { tradePostsApi } from '../../../src/api';
import TradePostFormOptions from '../TradePostFormOptions';
import TradePostContactButton from '../TradePostContactButton';
import TradePostActions from '../TradePostActions';
import RelatedProject from '../RelatedProject';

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
  const [activeSubTab, setActiveSubTab] = useState('requests'); // requests, Offers
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showOfferForm, setShowOfferForm] = useState(false);
  const limitedContentLength = 100; // Limit content preview length


  const [collaborationRequests, setCollaborationRequests] = useState([]);
  const [collaborationOffers, setCollaborationOffers] = useState([]);

  const handleFetchRequests = () => {
    tradePostsApi.getCollaborationRequests()
      .then(res => setCollaborationRequests(res.data))
      .catch(err => console.error('Lỗi khi tải yêu cầu hợp tác:', err));
  };

  const handleFetchOffers = () => {
    tradePostsApi.getCollaborationOffers()
      .then(res => setCollaborationOffers(res.data))
      .catch(err => console.error('Lỗi khi tải danh sách nhân sự hợp tác:', err));
  };

  useEffect(() => {
    handleFetchRequests();
    handleFetchOffers();
  }, []);

  // New Request Form States
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [pointsReward, setPointsReward] = useState(400);
  const [reqSkillIds, setReqSkillIds] = useState([]);
  const [reqProjectId, setReqProjectId] = useState(null);
  const [reqProjectTaskId, setReqProjectTaskId] = useState(null);

  // New Offer Form States
  const [provRole, setProvRole] = useState('Fullstack Developer');
  const [provBio, setProvBio] = useState('');
  const [provCost, setProvCost] = useState(200);
  const [offerSkillIds, setOfferSkillIds] = useState([]);
  const [offerProjectId, setOfferProjectId] = useState(null);
  const [offerProjectTaskId, setOfferProjectTaskId] = useState(null);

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
      projectTaskId: reqProjectTaskId
    })
    .then(() => {
      setReqSkillIds([]);
      setReqProjectId(null);
      setReqProjectTaskId(null);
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

  const handlePostOffer = (e) => {
    e.preventDefault();

    tradePostsApi.create({
      title: provRole,
      content: provBio,
      price: parseInt(provCost),
      applicationLimit: 1,
      postType: "OFFER",
      tradeType: "COLLABORATION",
      username: currentUser.username,
      skillId: offerSkillIds,
      projectTaskId: offerProjectTaskId
    })
    .then(() => {
      setOfferSkillIds([]);
      setOfferProjectId(null);
      setOfferProjectTaskId(null);
      addNotification({
        title: "Đăng hồ sơ cộng tác thành công",
        text: `Hồ sơ cộng tác "${provRole}" đã được đăng thành công.`,
        time: "Vừa xong",
        read: false
      });
      handleFetchOffers();

      setProvRole('Fullstack Developer');
      setProvBio('');
      setProvCost(200);
      setShowOfferForm(false);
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
      handleFetchOffers();
      alert(`Gửi lời đề nghị cộng tác thành công! Hệ thống tạm giữ ${prov.price} Pts cam kết.`);
    })
    .catch(err => {
      alert("Lỗi khi đề xuất cộng tác: " + (err.response?.data?.message || err.message));
    });
  };

  // (Đã bỏ hàm parse — hiển thị trực tiếp từ content và skillName)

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
              <button className="btn btn-secondary" onClick={() => setShowOfferForm(!showOfferForm)}>
              {showOfferForm ? 'Đóng Form' : 'Đăng tin Cung cấp'}
            </button>
          ))}
        </div>
      </div>

      {/* Form Đăng Yêu cầu */}
      {showRequestForm && activeSubTab === 'requests' && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '30px', animation: 'slideUp 0.3s ease' }}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Đăng tin tuyển đối tác làm chung dự án (Ký quỹ thưởng mốc)</h2>
          <form onSubmit={handlePostRequest} style={{ display: 'grid', gap: '18px' }}>
            <div style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '16px',
              padding: '18px'
            }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '14px' }}>
                Thông tin chính
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(180px, 1fr)', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Tên dự án / Vị trí tuyển</label>
                  <input 
                    type="text" 
                    placeholder="Ví dụ: Tìm Backend Developer làm Web AI, Tìm Designer làm UI app..." 
                    value={title} 
                    onChange={(e) => setTitle(e.target.value)} 
                    required 
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Điểm ký quỹ cột mốc (Pts)</label>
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
            </div>

            <div style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '16px',
              padding: '18px'
            }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '14px' }}>
                Mô tả chi tiết
              </div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Mô tả chi tiết dự án, quyền lợi và hình thức cộng tác</label>
              <textarea 
                rows="4" 
                placeholder="Nêu rõ mục tiêu dự án, tiến độ hiện tại, vai trò đối tác cần đảm nhận và cách thức phân chia lợi ích..."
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
              selectedProjectTaskId={reqProjectTaskId}
              onProjectTaskChange={setReqProjectTaskId}
            />

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline" onClick={() => setShowRequestForm(false)}>Hủy</button>
              <button type="submit" className="btn btn-primary">Xác nhận tuyển đối tác</button>
            </div>
          </form>
        </div>
      )}

      {/* Form Đăng tin Cung cấp */}
      {showOfferForm && activeSubTab === 'Offers' && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '30px', animation: 'slideUp 0.3s ease' }}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Đăng hồ sơ sẵn sàng cộng tác (Tìm team)</h2>
          <form onSubmit={handlePostOffer} style={{ display: 'grid', gap: '18px' }}>
            <div style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '16px',
              padding: '18px'
            }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '14px' }}>
                Hồ sơ cộng tác
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(180px, 1fr)', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Vai trò muốn cộng tác</label>
                  <input 
                    type="text" 
                    placeholder="Ví dụ: Frontend Developer, UI/UX Designer..." 
                    value={provRole} 
                    onChange={(e) => setProvRole(e.target.value)} 
                    required 
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Điểm cam kết trách nhiệm tối thiểu (Pts)</label>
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
            </div>

            <div style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '16px',
              padding: '18px'
            }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '14px' }}>
                Giới thiệu
              </div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Giới thiệu bản thân & Định hướng dự án muốn collab</label>
              <textarea 
                rows="4" 
                placeholder="Mô tả kỹ quỹ thời gian rảnh, thế mạnh của bạn và kiểu dự án (Web, AI, Mobile) bạn muốn tham gia..."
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
              selectedProjectTaskId={offerProjectTaskId}
              onProjectTaskChange={setOfferProjectTaskId}
            />

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline" onClick={() => setShowOfferForm(false)}>Hủy</button>
              <button type="submit" className="btn btn-secondary">Đăng hồ sơ</button>
            </div>
          </form>
        </div>
      )}

      {/* Navigation Sub-Tabs: Requests first, Offers second */}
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
          onClick={() => setActiveSubTab('Offers')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeSubTab === 'Offers' ? '2px solid var(--secondary)' : '2px solid transparent',
            color: activeSubTab === 'Offers' ? 'var(--secondary)' : 'var(--text-secondary)',
            padding: '12px 6px',
            fontSize: '1.05rem',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'var(--transition-fast)'
          }}
        >
          Nhân sự tìm Team ({collaborationOffers.length})
        </button>
      </div>

      {/* Rendering contents */}
      {activeSubTab === 'requests' ? (
        <div className="trade-post-grid">
          {collaborationRequests.map((req) => {
            const isOwner = req.username === currentUser.username;
            const hasApplied = req.applicationCount > 0;

            return (
              <div key={req.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', minHeight: '280px' }}>
                {/* 1. Badges */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                  <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>Yêu cầu</span>
                  <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>Cộng tác</span>
                </div>

                {/* 2. Price */}
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--primary)' }}>{req.price} Pts</span>
                </div>

                {/* 3. Owner */}
                <div style={{ marginBottom: '8px', fontSize: '0.8rem' }}>
                  <a href={`/member/${req.username}`} style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 500 }}>
                    👤 @{req.username}
                  </a>
                  {req.userFullName && <span style={{ color: 'var(--text-muted)', marginLeft: '6px' }}>({req.userFullName})</span>}
                </div>

                {/* 4. Title */}
                <h3 style={{ fontSize: '1.15rem', marginBottom: '8px', lineHeight: '1.3' }}>
                  {currentUser && !loadingUser ? (
                    <a href={`/trade-post/detail?id=${req.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>{req.title}</a>
                  ) : (
                    <span>{req.title}</span>
                  )}
                </h3>

                {/* 4. Project Info */}
                <RelatedProject tradePost={req} expandable />

                {/* 5. Content */}
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px', lineHeight: '1.5', flex: 1 }}>{req.content.slice(0, limitedContentLength)}...</div>

                {/* 6. Footer */}
                <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '12px', marginTop: 'auto' }}>
                  {/* Progress bar */}
                  <div style={{ marginBottom: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                      <span>Đã ứng tuyển</span>
                      <span>{(req.applicationCount || 0)} / {(req.applicationLimit || 1)}</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${Math.min(100, Math.round(((req.applicationCount || 0) / (req.applicationLimit || 1)) * 100))}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)', borderRadius: '3px' }}></div>
                    </div>
                  </div>

                  {/* Action buttons row */}
                  {currentUser && (
                    <>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {isOwner ? (
                          <button className="btn btn-outline btn-sm" style={{ flex: 1 }} disabled>Quản lý</button>
                        ) : hasApplied ? (
                          <button className="btn btn-outline btn-sm" style={{ flex: 1 }} disabled>Đã nộp đơn</button>
                        ) : (
                          <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => handleApplyRequest(req)}>Đăng ký Collab</button>
                        )}
                        <TradePostContactButton tradePost={req} currentUser={currentUser} onActionDone={handleFetchRequests} />
                      </div>
                      <TradePostActions tradePost={req} currentUser={currentUser} onActionDone={handleFetchRequests} />
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="trade-post-grid">
          {collaborationOffers.map((dev) => {
            const devSkills = dev.skillName || [];
            return (
              <div key={dev.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', minHeight: '280px' }}>
                {/* 1. Badges */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                  <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>Cung cấp</span>
                  <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>Cộng tác</span>
                </div>

                {/* 2. Price + Skills */}
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--primary)' }}>{dev.price} Pts</span>
                  {devSkills.map((skill, idx) => (
                    <span key={idx} className="badge badge-secondary" style={{ fontSize: '0.65rem' }}>{skill}</span>
                  ))}
                </div>

                {/* 3. Owner */}
                <div style={{ marginBottom: '8px', fontSize: '0.8rem' }}>
                  <a href={`/member/${dev.username}`} style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 500 }}>
                    👤 @{dev.username}
                  </a>
                  {dev.userFullName && <span style={{ color: 'var(--text-muted)', marginLeft: '6px' }}>({dev.userFullName})</span>}
                </div>

                {/* 4. Title */}
                <h3 style={{ fontSize: '1.15rem', marginBottom: '8px', lineHeight: '1.3' }}>
                  {currentUser && !loadingUser ? (
                    <a href={`/trade-post/detail?id=${dev.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>{dev.title}</a>
                  ) : (
                    <span>{dev.title}</span>
                  )}
                </h3>

                {/* 4. Project Info */}
                <RelatedProject tradePost={dev} expandable />

                {/* 5. Content */}
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px', lineHeight: '1.5', flex: 1 }}>{dev.content.slice(0, limitedContentLength)}...</div>

                {/* 6. Footer */}
                <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '12px', marginTop: 'auto' }}>
                  {/* Progress bar */}
                  <div style={{ marginBottom: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                      <span>Đã hợp tác</span>
                      <span>{dev.applicationCount || 0} / {dev.applicationLimit}</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${Math.min(100, Math.round(((dev.applicationCount || 0) / dev.applicationLimit) * 100))}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)', borderRadius: '3px' }}></div>
                    </div>
                  </div>

                  {/* Action buttons row */}
                  {currentUser && (
                    <>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => handleHireProvider(dev)}>
                          Hợp tác ({dev.price} Pts)
                        </button>
                        <TradePostContactButton tradePost={dev} currentUser={currentUser} onActionDone={handleFetchOffers} />
                      </div>
                      <TradePostActions tradePost={dev} currentUser={currentUser} onActionDone={handleFetchOffers} />
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}

