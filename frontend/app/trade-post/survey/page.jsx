'use client';

import React, { useState, useEffect } from 'react';
import AppShell, { useAppShell } from '../../AppShell';
import { tradePostsApi } from '../../../src/api';
import TradePostFormOptions from '../TradePostFormOptions';
import TradePostContactButton from '../TradePostContactButton';
import TradePostActions from '../TradePostActions';
import RelatedProject from '../RelatedProject';

export default function SurveyPage() {
  return (
    <AppShell>
      <SurveyInner />
    </AppShell>
  );
}

function SurveyInner() {
  const { currentUser, addNotification, loadingUser } = useAppShell();
  return <SurveyView currentUser={currentUser} addNotification={addNotification} loadingUser={loadingUser} />;
}

function SurveyView({ currentUser, addNotification, loadingUser }) {
  const [activeSubTab, setActiveSubTab] = useState('requests'); // requests, Offers
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showOfferForm, setShowOfferForm] = useState(false);
  const [filter, setFilter] = useState('all'); // all, active, filled
  const limitedContentLength = 100; // Limit content preview length

  const [surveyRequests, setSurveyRequests] = useState([]);
  const [surveyOffers, setSurveyOffers] = useState([]);
  const [completedSurveyIds] = useState(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = window.localStorage.getItem('completed_surveys');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const handleFetchSurveyRequests = async () => {
    tradePostsApi.getSurveyRequests()
      .then(res => setSurveyRequests(res.data))
      .catch(err => console.error('Lỗi khi tải dữ liệu khảo sát:', err));
  };

  const handleFetchOffers = async () => {
    tradePostsApi.getSurveyOffers()
      .then(res => setSurveyOffers(res.data))
      .catch(err => console.error('Lỗi khi tải dữ liệu cung cấp khảo sát:', err));
  };

  useEffect(() => {
    handleFetchSurveyRequests();
    handleFetchOffers();
  }, []);

  // New Request Form State
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [time, setTime] = useState(5);
  const [reward, setReward] = useState(50);
  const [responsesNeeded, setResponsesNeeded] = useState(50);
  const [url, setUrl] = useState('');
  const [resultUrl, setResultUrl] = useState('');
  const [reqSkillIds, setReqSkillIds] = useState([]);
  const [reqProjectId, setReqProjectId] = useState(null);
  const [reqProjectTaskId, setReqProjectTaskId] = useState(null);

  // New Offer Form State
  const [provTitle, setProvTitle] = useState('');
  const [provDesc, setProvDesc] = useState('');
  const [provCost, setProvCost] = useState(200);
  const [provLimit, setProvLimit] = useState(100);
  const [offerSkillIds, setOfferSkillIds] = useState([]);
  const [offerProjectId, setOfferProjectId] = useState(null);
  const [offerProjectTaskId, setOfferProjectTaskId] = useState(null);

  const handleCreateRequest = (e) => {
    e.preventDefault();
    const cost = reward * responsesNeeded;

    if (currentUser.bucket < cost) {
      alert(`Số dư điểm không đủ! Bạn cần ${cost} điểm nhưng hiện tại chỉ có ${currentUser.bucket} điểm.`);
      return;
    }

    tradePostsApi.create({
      title,
      content: content,
      url: url,
      resultUrl: resultUrl,
      minutes: parseInt(time),
      price: parseInt(reward),
      applicationLimit: parseInt(responsesNeeded),
      postType: "REQUEST",
      tradeType: "SURVEY",
      username: currentUser.username,
      skillId: reqSkillIds,
      projectTaskId: reqProjectTaskId
    })
    .then(() => {
      setReqSkillIds([]);
      setReqProjectId(null);
      setReqProjectTaskId(null);
      addNotification({
        title: "Đã đăng yêu cầu khảo sát",
        text: `Bạn đã tạo thành công yêu cầu khảo sát "${title}" và chi ${cost} điểm thưởng.`,
        time: "Vừa xong",
        read: false
      });
      handleFetchSurveyRequests();
      
      // Reset form
      setTitle('');
      setContent('');
      setTime(5);
      setReward(50);
      setResponsesNeeded(50);
      setUrl('');
      setShowRequestForm(false);
    })
    .catch(err => {
      alert("Lỗi khi tạo yêu cầu khảo sát: " + (err.response?.data?.message || err.message));
    });
  };

  const handleCreateOffer = (e) => {
    e.preventDefault();

    tradePostsApi.create({
      title: provTitle,
      content: provDesc,
      price: parseInt(provCost),
      applicationLimit: parseInt(provLimit),
      postType: "OFFER",
      tradeType: "SURVEY",
      username: currentUser.username,
      skillId: offerSkillIds,
      projectTaskId: offerProjectTaskId
    })
    .then(() => {
      setOfferSkillIds([]);
      setOfferProjectId(null);
      setOfferProjectTaskId(null);
      addNotification({
        title: "Đăng tin cung cấp khảo sát",
        text: `Bạn đã đăng tin cung cấp dịch vụ khảo sát "${provTitle}" thành công.`,
        time: "Vừa xong",
        read: false
      });
      handleFetchOffers();

      setProvTitle('');
      setProvDesc('');
      setProvCost(200);
      setProvLimit(100);
      setShowOfferForm(false);
    })
    .catch(err => {
      alert("Lỗi khi đăng tin cung cấp: " + (err.response?.data?.message || err.message));
    });
  };

  const handleStartSurvey = (survey) => {
    window.open(survey.url, '_blank');
  };

  const handleSeeResult = (survey) => {
    window.open(survey.resultUrl, '_blank');
  };


  const handleHireProvider = (prov) => {
    if (prov.username === currentUser.username) {
      alert("Bạn không thể thuê dịch vụ của chính mình!");
      return;
    }

    const confirmHire = window.confirm(`Bạn muốn thuê dịch vụ "${prov.title}" của @${prov.username} với giá ${prov.price} Pts?`);
    if (!confirmHire) return;

    if (currentUser.bucket < prov.price) {
      alert(`Số dư điểm không đủ! Bạn cần ${prov.price} điểm để thuê nhưng chỉ có ${currentUser.bucket} điểm.`);
      return;
    }

    tradePostsApi.apply(prov.id, prov.tradeId ?? 0, {
      supporterUsername: currentUser.username,
      postId: prov.id,
      message: "Thuê dịch vụ khảo sát"
    })
    .then(() => {
      addNotification({
        title: "Đã thuê dịch vụ khảo sát",
        text: `Bạn đã gửi lời đề nghị thuê dịch vụ của @${prov.username} với chi phí ${prov.price} Pts.`,
        time: "Vừa xong",
        read: false
      });
      handleFetchOffers();
      alert("Thuê thành công! Nhà cung cấp sẽ liên hệ với bạn để thu thập thông tin khảo sát.");
    })
    .catch(err => {
      alert("Lỗi khi thuê dịch vụ: " + (err.response?.data?.message || err.message));
    });
  };

  // Filter requests
  const filteredRequests = surveyRequests.filter(s => {
    const isCompleted = s.applicationCount >= s.applicationLimit;
    const isFilled = completedSurveyIds.includes(s.id);
    if (filter === 'active') return !isFilled && !isCompleted;
    if (filter === 'filled') return isFilled;
    return true;
  });

  if (loadingUser) {
    return (
      <div className="surveys-view fade-in" style={{ padding: '30px' }}>
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)' }}>
          <div className="gradient-text" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Đang tải thông tin người dùng...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="surveys-view fade-in" style={{ padding: '30px' }}>
      
      {/* View Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>Khảo Sát Cộng Đồng (SURVEY)</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Thực hiện khảo sát tích lũy điểm thưởng hoặc trả điểm thuê cộng đồng điền khảo sát của bạn.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          {currentUser?.permissions?.includes('TRADE_POST_CREATE') && (
            activeSubTab === 'requests' ? (
              <button className="btn btn-primary" onClick={() => setShowRequestForm(!showRequestForm)}>
                {showRequestForm ? 'Đóng Form' : 'Yêu cầu Khảo sát mới'}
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
          <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Yêu cầu cộng đồng điền khảo sát (Chi trả điểm)</h2>
          <form onSubmit={handleCreateRequest} style={{ display: 'grid', gap: '18px' }}>
            <div style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '16px',
              padding: '18px'
            }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '14px' }}>
                Thông tin khảo sát
              </div>
              <div style={{ display: 'grid', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Tiêu đề khảo sát</label>
                  <input 
                    type="text" 
                    placeholder="Ví dụ: Khảo sát thói quen nghe nhạc của sinh viên" 
                    value={title} 
                    onChange={(e) => setTitle(e.target.value)} 
                    required 
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Mô tả chi tiết</label>
                  <textarea 
                    rows="3"
                    placeholder="Mô tả mục tiêu khảo sát, đối tượng cần khảo sát, thông tin chi tiết..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Link khảo sát</label>
                  <textarea 
                    rows="3"
                    placeholder="Nhập link khảo sát (ví dụ: Google Form, Typeform, SurveyMonkey...)"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Link kết quả khảo sát</label>
                  <textarea 
                    rows="3"
                    placeholder="Nhập link kết quả khảo sát (ví dụ: Google Form, Typeform, SurveyMonkey...)"
                    value={resultUrl}
                    onChange={(e) => setResultUrl(e.target.value)}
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
                Chi phí & vòng khảo sát
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Thời gian ước lượng (phút)</label>
                  <input 
                    type="number" 
                    min="1" 
                    value={time} 
                    onChange={(e) => setTime(e.target.value)} 
                    required 
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Điểm thưởng / mỗi phản hồi (Pts)</label>
                  <input 
                    type="number" 
                    min="10" 
                    step="10"
                    value={reward} 
                    onChange={(e) => setReward(e.target.value)} 
                    required 
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Số lượng phản hồi cần</label>
                  <input 
                    type="number" 
                    min="5" 
                    value={responsesNeeded} 
                    onChange={(e) => setResponsesNeeded(e.target.value)} 
                    required 
                  />
                </div>
              </div>
            </div>

            <TradePostFormOptions
              selectedSkillIds={reqSkillIds}
              onSkillChange={setReqSkillIds}
              selectedProjectId={reqProjectId}
              onProjectChange={setReqProjectId}
              selectedProjectTaskId={reqProjectTaskId}
              onProjectTaskChange={setReqProjectTaskId}
            />

            <div style={{ 
              background: 'rgba(255,255,255,0.02)', 
              padding: '16px', 
              borderRadius: '12px', 
              border: '1px dashed var(--border-light)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px',
              flexWrap: 'wrap'
            }}>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Tổng chi phí ký quỹ:</span>{' '}
                <strong style={{ fontSize: '1.2rem', color: 'var(--primary)' }}>{reward * responsesNeeded} Pts</strong>
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Số dư hiện tại của bạn: <span style={{ color: 'var(--text-primary)' }}>{currentUser.bucket} Pts</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline" onClick={() => setShowRequestForm(false)}>Hủy</button>
              <button type="submit" className="btn btn-primary">Xác nhận & Đăng yêu cầu</button>
            </div>
          </form>
        </div>
      )}

      {/* Form Đăng tin Cung cấp */}
      {showOfferForm && activeSubTab === 'Offers' && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '30px', animation: 'slideUp 0.3s ease' }}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Đăng tin cung cấp dịch vụ / panel khảo sát (Nhận điểm)</h2>
          <form onSubmit={handleCreateOffer} style={{ display: 'grid', gap: '18px' }}>
            <div style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '16px',
              padding: '18px'
            }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '14px' }}>
                Dịch vụ khảo sát
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(180px, 1fr)', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Tên dịch vụ / Panel khảo sát</label>
                  <input 
                    type="text" 
                    placeholder="Ví dụ: Nhận điền khảo sát target ngành Y tế, CNTT..." 
                    value={provTitle} 
                    onChange={(e) => setProvTitle(e.target.value)} 
                    required 
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Số điểm yêu cầu (Pts)</label>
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

              <div style={{ marginTop: '16px', maxWidth: '320px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Giới hạn lượng phản hồi có thể cung cấp</label>
                <input 
                  type="number" 
                  min="10" 
                  value={provLimit} 
                  onChange={(e) => setProvLimit(e.target.value)} 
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
                Mô tả năng lực
              </div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Mô tả chi tiết năng lực & tệp đối tượng có sẵn</label>
              <textarea 
                rows="4" 
                placeholder="Mô tả kỹ network khảo sát bạn sở hữu, cách thức phân phối link và cam kết độ tin cậy của phản hồi..."
                value={provDesc}
                onChange={(e) => setProvDesc(e.target.value)}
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
              <button type="submit" className="btn btn-secondary">Đăng tin Cung cấp</button>
            </div>
          </form>
        </div>
      )}

      {/* Tab select between Requests and Offers */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border-subtle)', marginBottom: '30px', gap: '20px' }}>
        <button 
          onClick={() => { setActiveSubTab('requests'); }}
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
          Yêu cầu Khảo sát ({surveyRequests.length})
        </button>
        <button 
          onClick={() => { setActiveSubTab('Offers'); }}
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
          Cung cấp Khảo sát ({surveyOffers.length})
        </button>
      </div>

      {/* Sub-tab view render */}
      {activeSubTab === 'requests' ? (
        <div>
          {/* Tab Filters */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
            <button 
              className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFilter('all')}
            >
              Tất cả ({surveyRequests.length})
            </button>
            <button 
              className={`btn btn-sm ${filter === 'active' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFilter('active')}
            >
              Cần thực hiện ({surveyRequests.filter(s => !completedSurveyIds.includes(s.id) && s.applicationCount < s.applicationLimit).length})
            </button>
            <button 
              className={`btn btn-sm ${filter === 'filled' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFilter('filled')}
            >
              Đã điền ({surveyRequests.filter(s => completedSurveyIds.includes(s.id)).length})
            </button>
          </div>

          <div className="trade-post-grid">
            {filteredRequests.map((survey) => {
              const isOwner = survey.username === currentUser.username;
              const isFilled = completedSurveyIds.includes(survey.id);
              const isCompleted = survey.applicationCount >= survey.applicationLimit;
              const progressPercent = Math.min(100, Math.round(((survey.applicationCount || 0) / (survey.applicationLimit || 1)) * 100));
              const parsedTime = survey.minutes || 5;

              return (
                <div key={survey.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', minHeight: '300px' }}>
                  {/* 1. Badges */}
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                    <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>Yêu cầu</span>
                    <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>Khảo sát</span>
                    {isFilled && <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>Đã điền</span>}
                    {isOwner && <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>Tác giả</span>}
                  </div>

                  {/* 2. Price + Duration + Deadline */}
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--primary)' }}>+{survey.price} Pts</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>⏱ {parsedTime} phút</span>
                  </div>

                  {/* 3. Owner */}
                  <div style={{ marginBottom: '8px', fontSize: '0.8rem' }}>
                    <a href={`/member/${survey.username}`} style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 500 }}>
                      👤 @{survey.username}
                    </a>
                    {survey.userFullName && <span style={{ color: 'var(--text-muted)', marginLeft: '6px' }}>({survey.userFullName})</span>}
                  </div>

                  {/* 4. Title */}
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '8px', lineHeight: '1.3' }}>
                    {currentUser && !loadingUser && (
                      <a href={`/trade-post/detail?id=${survey.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                        {survey.title}
                      </a>
                    )}
                    {!currentUser && (
                      <span>{survey.title}</span>
                    )}    
                  </h3>

                  {/* 4. Project Info */}
                  <RelatedProject tradePost={survey} expandable />

                  {/* 5. Content */}
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px', lineHeight: '1.5', flex: 1 }}>{survey.content.slice(0, limitedContentLength)}...</div>

                  {/* 6. Footer */}
                  <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '12px', marginTop: 'auto' }}>
                    {/* Progress bar */}
                    <div style={{ marginBottom: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                        <span>Đã thu thập</span>
                        <span>{(survey.applicationCount || 0)} / {(survey.applicationLimit || 1)}</span>
                      </div>
                      <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ width: `${progressPercent}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)', borderRadius: '3px' }}></div>
                      </div>
                    </div>

                    {/* Action buttons row */}
                    {currentUser && (
                      <>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          {isOwner ? (
                            <button className="btn btn-outline btn-sm" style={{ flex: 1 }} onClick={() => handleSeeResult(survey)}>
                              Xem kết quả
                            </button>
                          ) : isFilled ? (
                            <button className="btn btn-outline btn-sm" style={{ flex: 1 }} disabled>
                              Đã hoàn thành
                            </button>
                          ) : isCompleted ? (
                            <button className="btn btn-outline btn-sm" style={{ flex: 1 }} disabled>
                              Đã đủ
                            </button>
                          ) : (
                            <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => handleStartSurvey(survey)}>Làm khảo sát</button>
                          )}
                          <TradePostContactButton tradePost={survey} currentUser={currentUser} onActionDone={handleFetchSurveyRequests} />
                        </div>
                        <TradePostActions tradePost={survey} currentUser={currentUser} onActionDone={handleFetchSurveyRequests} />
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="trade-post-grid">
          {surveyOffers.map((prov) => {
            const isOwner = prov.username === currentUser.username;
            return (
              <div key={prov.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', minHeight: '280px' }}>
                {/* 1. Badges */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                  <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>Cung cấp</span>
                  <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>Khảo sát</span>
                </div>

                {/* 2. Price + Deadline */}
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--primary)' }}>{prov.price} Pts</span>
                </div>

                {/* 3. Owner */}
                <div style={{ marginBottom: '8px', fontSize: '0.8rem' }}>
                  <a href={`/member/${prov.username}`} style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 500 }}>
                    👤 @{prov.username}
                  </a>
                  {prov.userFullName && <span style={{ color: 'var(--text-muted)', marginLeft: '6px' }}>({prov.userFullName})</span>}
                </div>

                {/* 4. Title */}
                <h3 style={{ fontSize: '1.15rem', marginBottom: '8px', lineHeight: '1.3' }}>
                  {currentUser && !loadingUser ? (
                    <a href={`/trade-post/detail?id=${prov.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>{prov.title}</a>
                  ) : (
                    <span>{prov.title}</span>
                  )}
                </h3>

                {/* 4. Project Info */}
                <RelatedProject tradePost={prov} expandable />

                {/* 5. Content */}
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px', lineHeight: '1.5', flex: 1 }}>{prov.content.slice(0, limitedContentLength)}...</div>

                {/* 6. Footer */}
                <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '12px', marginTop: 'auto' }}>
                  {/* Progress bar */}
                  <div style={{ marginBottom: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                      <span>Đã thuê</span>
                      <span>{(prov.applicationCount || 0)} / {(prov.applicationLimit || 1)}</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${Math.min(100, Math.round(((prov.applicationCount || 0) / (prov.applicationLimit || 1)) * 100))}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)', borderRadius: '3px' }}></div>
                    </div>
                  </div>

                  {/* Action buttons row */}
                  {currentUser && (
                    <>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => handleHireProvider(prov)}>
                          {isOwner ? 'Quản lý' : 'Thuê dịch vụ'}
                        </button>
                        <TradePostContactButton tradePost={prov} currentUser={currentUser} onActionDone={handleFetchOffers} />
                      </div>
                      <TradePostActions tradePost={prov} currentUser={currentUser} onActionDone={handleFetchOffers} />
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

