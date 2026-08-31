'use client';

import React, { useState, useEffect } from 'react';
import AppShell, { useAppShell } from '../../AppShell';
import { tradePostsApi } from '../../../src/api';
import TradePostFormOptions from '../TradePostFormOptions';
import TradePostContactButton from '../TradePostContactButton';
import TradePostActions from '../TradePostActions';
import RelatedProject from '../RelatedProject';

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
  const [activeSubTab, setActiveSubTab] = useState('requests'); // requests, Offers
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showOfferForm, setShowOfferForm] = useState(false);
  const limitedContentLength = 100; // Limit content preview length


  const [consultationRequests, setConsultationRequests] = useState([]);
  const [consultationOffers, setConsultationOffers] = useState([]);

  const handleFetchRequests = () => {
    tradePostsApi.getConsultationRequests()
      .then(res => setConsultationRequests(res.data))
      .catch(err => console.error('Lỗi khi tải yêu cầu tư vấn:', err));
  };

  const handleFetchOffers = () => {
    tradePostsApi.getConsultationOffers()
      .then(res => setConsultationOffers(res.data))
      .catch(err => console.error('Lỗi khi tải danh sách chuyên gia tư vấn:', err));
  };

  useEffect(() => {
    handleFetchRequests();
    handleFetchOffers();
  }, []);

  // New Request Form States
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [reward, setReward] = useState(300);
  const [reqSkillIds, setReqSkillIds] = useState([]);
  const [reqProjectId, setReqProjectId] = useState(null);
  const [reqProjectTaskId, setReqProjectTaskId] = useState(null);

  // New Offer Form States
  const [provRole, setProvRole] = useState('Senior Advisor');
  const [provBio, setProvBio] = useState('');
  const [provCost, setProvCost] = useState(500);
  const [offerSkillIds, setOfferSkillIds] = useState([]);
  const [offerProjectId, setOfferProjectId] = useState(null);
  const [offerProjectTaskId, setOfferProjectTaskId] = useState(null);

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
      projectTaskId: reqProjectTaskId
    })
    .then(() => {
      setReqSkillIds([]);
      setReqProjectId(null);
      setReqProjectTaskId(null);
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

  const handlePostOffer = (e) => {
    e.preventDefault();

    tradePostsApi.create({
      title: provRole,
      content: provBio,
      price: parseInt(provCost),
      applicationLimit: 1,
      postType: "OFFER",
      tradeType: "CONSULTATION",
      username: currentUser.username,
      skillId: offerSkillIds,
      projectTaskId: offerProjectTaskId
    })
    .then(() => {
      setOfferSkillIds([]);
      setOfferProjectId(null);
      setOfferProjectTaskId(null);
      addNotification({
        title: "Đăng tin cung cấp tư vấn",
        text: `Gói tư vấn chuyên gia "${provRole}" của bạn đã được đăng với giá ${provCost} Pts.`,
        time: "Vừa xong",
        read: false
      });
      handleFetchOffers();

      setProvRole('Senior Advisor');
      setProvBio('');
      setProvCost(500);
      setShowOfferForm(false);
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
      handleFetchOffers();
      alert(`Đặt lịch thành công! Hệ thống tạm khóa ${prov.price} Pts. Chuyên gia sẽ liên hệ lên lịch họp online.`);
    })
    .catch(err => {
      alert("Lỗi khi đặt lịch: " + (err.response?.data?.message || err.message));
    });
  };

  // (Đã bỏ hàm parse — hiển thị trực tiếp từ content và skillName)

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
              <button className="btn btn-secondary" onClick={() => setShowOfferForm(!showOfferForm)}>
              {showOfferForm ? 'Đóng Form' : 'Đăng tin Cung cấp'}
            </button>
          ))}
        </div>
      </div>

      {/* Form Đăng Yêu cầu */}
      {showRequestForm && activeSubTab === 'requests' && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '30px', animation: 'slideUp 0.3s ease' }}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Đăng yêu cầu cần chuyên gia tư vấn (Chi trả điểm)</h2>
          <form onSubmit={handlePostRequest} style={{ display: 'grid', gap: '18px' }}>
            <div style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '16px',
              padding: '18px'
            }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '14px' }}>
                Thông tin cần tư vấn
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(180px, 1fr)', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Chủ đề cần tư vấn</label>
                  <input 
                    type="text" 
                    placeholder="Ví dụ: Thiết kế hệ thống chat real-time, tư vấn định hướng công việc..." 
                    value={title} 
                    onChange={(e) => setTitle(e.target.value)} 
                    required 
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Điểm thưởng giải ngân (Pts)</label>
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
            </div>

            <div style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '16px',
              padding: '18px'
            }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '14px' }}>
                Bối cảnh và yêu cầu
              </div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Chi tiết câu hỏi hoặc bối cảnh cần tư vấn</label>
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
              selectedProjectTaskId={reqProjectTaskId}
              onProjectTaskChange={setReqProjectTaskId}
            />

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline" onClick={() => setShowRequestForm(false)}>Hủy</button>
              <button type="submit" className="btn btn-primary">Xác nhận Đăng yêu cầu</button>
            </div>
          </form>
        </div>
      )}

      {/* Form Đăng tin Cung cấp */}
      {showOfferForm && activeSubTab === 'Offers' && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '30px', animation: 'slideUp 0.3s ease' }}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Đăng tin cung cấp dịch vụ tư vấn chuyên nghiệp (Nhận điểm)</h2>
          <form onSubmit={handlePostOffer} style={{ display: 'grid', gap: '18px' }}>
            <div style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '16px',
              padding: '18px'
            }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '14px' }}>
                Chuyên môn tư vấn
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(180px, 1fr)', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Lĩnh vực / Chuyên môn tư vấn</label>
                  <input 
                    type="text" 
                    placeholder="Ví dụ: Tư vấn thiết kế Microservices, Review Code Frontend..." 
                    value={provRole} 
                    onChange={(e) => setProvRole(e.target.value)} 
                    required 
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Mức phí tư vấn (Pts / buổi 60p)</label>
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
            </div>

            <div style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '16px',
              padding: '18px'
            }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '14px' }}>
                Giới thiệu hồ sơ
              </div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Giới thiệu hồ sơ & Kinh nghiệm làm việc thực tế</label>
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
              selectedProjectTaskId={offerProjectTaskId}
              onProjectTaskChange={setOfferProjectTaskId}
            />

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline" onClick={() => setShowOfferForm(false)}>Hủy</button>
              <button type="submit" className="btn btn-secondary">Đăng ký Chuyên gia</button>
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
          Yêu cầu tư vấn từ cộng đồng ({consultationRequests.length})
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
          Chuyên gia tư vấn có sẵn ({consultationOffers.length})
        </button>
      </div>

      {/* Rendering contents */}
      {activeSubTab === 'requests' ? (
        <div className="trade-post-grid">
          {consultationRequests.map((req) => {
            const isOwner = req.username === currentUser.username;
            return (
              <div key={req.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', minHeight: '280px' }}>
                {/* 1. Badges */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                  <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>Yêu cầu</span>
                  <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>Tư vấn</span>
                </div>

                {/* 2. Price */}
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--primary)' }}>+{req.price} Pts</span>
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
                      <span>{req.applicationCount} / {req.applicationLimit}</span>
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
                        ) : (
                          <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => handleApplyRequest(req)}>Nhận tư vấn</button>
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
          {consultationOffers.map((dev) => {
            const devSkills = dev.skillName || [];
            return (
              <div key={dev.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', minHeight: '280px' }}>
                {/* 1. Badges */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                  <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>Cung cấp</span>
                  <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>Tư vấn</span>
                </div>

                {/* 2. Price + Skills */}
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--primary)' }}>{dev.price} Pts</span>
                  {devSkills.map((skill, idx) => (
                    <span key={idx} className="badge badge-secondary" style={{ fontSize: '0.65rem' }}>{skill}</span>
                  ))}
                </div>

                {/* 3. Title */}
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
                        <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => handleHireConsultant(dev)}>
                          Đặt lịch tư vấn ({dev.price} Pts)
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

