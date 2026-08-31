'use client';

import React, { useState, useEffect } from 'react';
import AppShell, { useAppShell } from '../../AppShell';
import { tradePostsApi } from '../../../src/api';
import TradePostFormOptions from '../TradePostFormOptions';
import TradePostContactButton from '../TradePostContactButton';
import TradePostActions from '../TradePostActions';
import RelatedProject from '../RelatedProject';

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
  const [activeSubTab, setActiveSubTab] = useState('requests'); // requests, Offers
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showOfferForm, setShowOfferForm] = useState(false);
  const limitedContentLength = 100; // Limit content preview length


  const [supportRequests, setSupportRequests] = useState([]);
  const [supportOffers, setSupportOffers] = useState([]);

  const handleFetchRequests = () => {
    tradePostsApi.getSupportRequests()
      .then(res => setSupportRequests(res.data))
      .catch(err => console.error('Lỗi khi tải yêu cầu hỗ trợ:', err));
  };

  const handleFetchOffers = () => {
    tradePostsApi.getSupportOffers()
      .then(res => setSupportOffers(res.data))
      .catch(err => console.error('Lỗi khi tải dịch vụ hỗ trợ:', err));
  };

  useEffect(() => {
    handleFetchRequests();
    handleFetchOffers();
  }, []);

  // New Request Form States
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState(300);
  const [deadline, setDeadline] = useState('');
  const [reqSkillIds, setReqSkillIds] = useState([]);
  const [reqProjectId, setReqProjectId] = useState(null);
  const [reqProjectTaskId, setReqProjectTaskId] = useState(null);

  // New Offer Form States
  const [provRole, setProvRole] = useState('Frontend Engineer');
  const [provBio, setProvBio] = useState('');
  const [provCost, setProvCost] = useState(300);
  const [offerSkillIds, setOfferSkillIds] = useState([]);
  const [offerProjectId, setOfferProjectId] = useState(null);
  const [offerProjectTaskId, setOfferProjectTaskId] = useState(null);

  const handlePostRequest = (e) => {
    e.preventDefault();
    const cost = parseInt(budget);

    if (currentUser.bucket < cost) {
      alert(`Số dư điểm không đủ! Bạn cần ${cost} điểm để đặt ngân sách nhưng chỉ có ${currentUser.bucket} điểm.`);
      return;
    }

    tradePostsApi.create({
      title,
      content: description,
      price: cost,
      applicationLimit: 1,
      deadline: deadline ? new Date(deadline).toISOString() : undefined,
      postType: "REQUEST",
      tradeType: "SUPPORT",
      username: currentUser.username,
      skillId: reqSkillIds,
      projectTaskId: reqProjectTaskId
    })
    .then(() => {
      setReqSkillIds([]);
      setReqProjectId(null);
      setReqProjectTaskId(null);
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
      setDeadline('');
      setShowRequestForm(false);
    })
    .catch(err => {
      alert("Lỗi khi tạo yêu cầu hỗ trợ: " + (err.response?.data?.message || err.message));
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
      tradeType: "SUPPORT",
      username: currentUser.username,
      skillId: offerSkillIds,
      projectTaskId: offerProjectTaskId
    })
    .then(() => {
      setOfferSkillIds([]);
      setOfferProjectId(null);
      setOfferProjectTaskId(null);
      addNotification({
        title: "Đăng tin cung cấp dịch vụ hỗ trợ",
        text: `Bạn đã đăng tin cung cấp dịch vụ "${provRole}" với mức phí ${provCost} Pts.`,
        time: "Vừa xong",
        read: false
      });
      handleFetchOffers();

      setProvRole('Frontend Engineer');
      setProvBio('');
      setProvCost(300);
      setShowOfferForm(false);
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
      handleFetchOffers();
      alert(`Đã gửi yêu cầu thuê ${prov.username} hỗ trợ thành công! Hệ thống tạm giữ ${prov.price} Pts ký quỹ.`);
    })
    .catch(err => {
      alert("Lỗi khi thuê: " + (err.response?.data?.message || err.message));
    });
  };

  // (Đã bỏ các hàm parse — hiển thị trực tiếp từ các trường backend: content, skillName, deadline)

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
              <button className="btn btn-secondary" onClick={() => setShowOfferForm(!showOfferForm)}>
              {showOfferForm ? 'Đóng Form' : 'Đăng tin Cung cấp'}
            </button>
          ))}
        </div>
      </div>

      {/* Form Đăng Yêu cầu */}
      {showRequestForm && activeSubTab === 'requests' && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '30px', animation: 'slideUp 0.3s ease' }}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Đăng yêu cầu cần hỗ trợ kỹ thuật (Chi trả điểm)</h2>
          <form onSubmit={handlePostRequest} style={{ display: 'grid', gap: '18px' }}>
            <div style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '16px',
              padding: '18px'
            }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '14px' }}>
                Thông tin hỗ trợ
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(220px, 1fr)', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Tên công việc / Lỗi cần debug</label>
                  <input 
                    type="text" 
                    placeholder="Ví dụ: Sửa lỗi crash component trong React Native, cấu hình SSL..." 
                    value={title} 
                    onChange={(e) => setTitle(e.target.value)} 
                    required 
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Hạn giải quyết</label>
                  <input 
                    type="datetime-local" 
                    value={deadline} 
                    onChange={(e) => setDeadline(e.target.value)} 
                    required 
                  />
                </div>
              </div>

              <div style={{ marginTop: '16px', maxWidth: '320px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Ngân sách chi trả (Pts)</label>
                <input 
                  type="number" 
                  min="50" 
                  step="50"
                  value={budget} 
                  onChange={(e) => setBudget(e.target.value)} 
                  required 
                />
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
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Chi tiết lỗi gặp phải hoặc mô tả task cần hỗ trợ</label>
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
              selectedProjectTaskId={reqProjectTaskId}
              onProjectTaskChange={setReqProjectTaskId}
            />

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline" onClick={() => setShowRequestForm(false)}>Hủy</button>
              <button type="submit" className="btn btn-primary">Xác nhận Đăng tuyển</button>
            </div>
          </form>
        </div>
      )}

      {/* Form Đăng tin Cung cấp */}
      {showOfferForm && activeSubTab === 'Offers' && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '30px', animation: 'slideUp 0.3s ease' }}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Đăng tin cung cấp dịch vụ hỗ trợ (Nhận điểm)</h2>
          <form onSubmit={handlePostOffer} style={{ display: 'grid', gap: '18px' }}>
            <div style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '16px',
              padding: '18px'
            }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '14px' }}>
                Thông tin gói hỗ trợ
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(180px, 1fr)', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Vai trò / Chuyên môn hỗ trợ</label>
                  <input 
                    type="text" 
                    placeholder="Ví dụ: Chuyên gia Debug React, Setup CI/CD..." 
                    value={provRole} 
                    onChange={(e) => setProvRole(e.target.value)} 
                    required 
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Điểm phí hỗ trợ (Pts / Task hoặc Giờ)</label>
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
                Kinh nghiệm & kỹ năng
              </div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Giới thiệu bản thân & Kinh nghiệm hỗ trợ</label>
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
              selectedProjectTaskId={offerProjectTaskId}
              onProjectTaskChange={setOfferProjectTaskId}
            />
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline" onClick={() => setShowOfferForm(false)}>Hủy</button>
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
          Cung cấp dịch vụ hỗ trợ ({supportOffers.length})
        </button>
      </div>

      {/* Grid rendering */}
      {activeSubTab === 'requests' ? (
        <div className="trade-post-grid">
          {supportRequests.map((req) => {
            const isOwner = req.username === currentUser.username;
            const hasApplied = req.applicationCount > 0;
            const reqDeadline = req.deadline ? new Date(req.deadline).toLocaleDateString('vi-VN') : null;
            const reqSkills = req.skillName || [];

            return (
              <div key={req.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', minHeight: '280px' }}>
                {/* 1. Badges */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                  <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>Yêu cầu</span>
                  <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>Hỗ trợ</span>
                </div>

                {/* 2. Price + Hạn + Kỹ năng */}
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--primary)' }}>{req.price} Pts</span>
                  {reqDeadline && <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>⏰ Hạn: {reqDeadline}</span>}
                  {reqSkills.map((t, i) => (
                    <span key={i} className="badge badge-secondary" style={{ fontSize: '0.65rem' }}>{t}</span>
                  ))}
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
                          <button className="btn btn-outline btn-sm" style={{ flex: 1 }} disabled>Đã ứng tuyển</button>
                        ) : (
                          <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => handleApplyRequest(req)}>Ứng tuyển hỗ trợ</button>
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
          {supportOffers.map((dev) => {
            const devSkills = dev.skillName || [];
            return (
              <div key={dev.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', minHeight: '280px' }}>
                {/* 1. Badges */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                  <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>Cung cấp</span>
                  <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>Hỗ trợ</span>
                </div>

                {/* 2. Price */}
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
                  @ {dev.username} — 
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
                      <span>Đã thuê</span>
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
                          Thuê hỗ trợ ({dev.price} Pts)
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

