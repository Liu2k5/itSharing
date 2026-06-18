import React, { useState } from 'react';

function SurveyView({ db, updateDb, addNotification }) {
  const { surveys, surveyProvisions, currentUser } = db;
  const [activeSubTab, setActiveSubTab] = useState('requests'); // requests, provisions
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showProvisionForm, setShowProvisionForm] = useState(false);
  const [filter, setFilter] = useState('all'); // all, active, filled

  // New Request Form State
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState('');
  const [time, setTime] = useState(5);
  const [reward, setReward] = useState(50);
  const [responsesNeeded, setResponsesNeeded] = useState(50);
  const [link, setLink] = useState('');

  // New Provision Form State
  const [provTitle, setProvTitle] = useState('');
  const [provDesc, setProvDesc] = useState('');
  const [provCost, setProvCost] = useState(200);
  const [provLimit, setProvLimit] = useState(100);

  // Active survey processing
  const [completingSurvey, setCompletingSurvey] = useState(null);

  const handleCreateRequest = (e) => {
    e.preventDefault();
    const cost = reward * responsesNeeded;

    if (currentUser.bucket < cost) {
      alert(`Số dư điểm không đủ! Bạn cần ${cost} điểm nhưng hiện tại chỉ có ${currentUser.bucket} điểm.`);
      return;
    }

    const newSurvey = {
      id: Date.now(),
      title,
      target,
      time: parseInt(time),
      reward: parseInt(reward),
      link,
      author: currentUser.username,
      responsesNeeded: parseInt(responsesNeeded),
      responsesCount: 0,
      createdAt: new Date().toISOString(),
      filledBy: []
    };

    const updatedSurveys = [newSurvey, ...surveys];
    const updatedUser = {
      ...currentUser,
      bucket: currentUser.bucket - cost
    };

    updateDb({
      ...db,
      surveys: updatedSurveys,
      currentUser: updatedUser
    });

    addNotification({
      title: "Đã đăng yêu cầu khảo sát",
      text: `Bạn đã tạo thành công yêu cầu khảo sát "${title}" và chi ${cost} điểm thưởng.`,
      time: "Vừa xong",
      read: false
    });

    // Reset form
    setTitle('');
    setTarget('');
    setTime(5);
    setReward(50);
    setResponsesNeeded(50);
    setLink('');
    setShowRequestForm(false);
  };

  const handleCreateProvision = (e) => {
    e.preventDefault();

    const newProvision = {
      id: Date.now(),
      title: provTitle,
      description: provDesc,
      pointsCost: parseInt(provCost),
      author: currentUser.username,
      rating: 5.0,
      responsesLimit: parseInt(provLimit),
      applicantsCount: 0
    };

    const updatedProvisions = [newProvision, ...surveyProvisions];

    updateDb({
      ...db,
      surveyProvisions: updatedProvisions
    });

    addNotification({
      title: "Đăng tin cung cấp khảo sát",
      text: `Bạn đã đăng tin cung cấp dịch vụ khảo sát "${provTitle}" thành công.`,
      time: "Vừa xong",
      read: false
    });

    setProvTitle('');
    setProvDesc('');
    setProvCost(200);
    setProvLimit(100);
    setShowProvisionForm(false);
  };

  const handleStartSurvey = (survey) => {
    window.open(survey.link, '_blank');
    setCompletingSurvey(survey);
  };

  const handleClaimReward = () => {
    if (!completingSurvey) return;

    const updatedSurveys = surveys.map(s => {
      if (s.id === completingSurvey.id) {
        return {
          ...s,
          responsesCount: s.responsesCount + 1,
          filledBy: [...s.filledBy, currentUser.username]
        };
      }
      return s;
    });

    const updatedUser = {
      ...currentUser,
      bucket: currentUser.bucket + completingSurvey.reward
    };

    updateDb({
      ...db,
      surveys: updatedSurveys,
      currentUser: updatedUser
    });

    addNotification({
      title: "Nhận điểm thưởng thành công",
      text: `Bạn nhận được +${completingSurvey.reward} điểm khi hoàn thành khảo sát "${completingSurvey.title}".`,
      time: "Vừa xong",
      read: false
    });

    setCompletingSurvey(null);
  };

  const handleHireProvider = (prov) => {
    if (prov.author === currentUser.username) {
      alert("Bạn không thể thuê dịch vụ của chính mình!");
      return;
    }

    const confirmHire = window.confirm(`Bạn muốn thuê dịch vụ "${prov.title}" của @${prov.author} với giá ${prov.pointsCost} Pts?`);
    if (!confirmHire) return;

    if (currentUser.bucket < prov.pointsCost) {
      alert(`Số dư điểm không đủ! Bạn cần ${prov.pointsCost} điểm để thuê nhưng chỉ có ${currentUser.bucket} điểm.`);
      return;
    }

    // Process hire
    const updatedUser = {
      ...currentUser,
      bucket: currentUser.bucket - prov.pointsCost
    };

    const updatedProvisions = surveyProvisions.map(p => {
      if (p.id === prov.id) {
        return { ...p, applicantsCount: p.applicantsCount + 1 };
      }
      return p;
    });

    updateDb({
      ...db,
      currentUser: updatedUser,
      surveyProvisions: updatedProvisions
    });

    addNotification({
      title: "Đã thuê dịch vụ khảo sát",
      text: `Bạn đã gửi lời đề nghị thuê dịch vụ của @${prov.author} với chi phí ${prov.pointsCost} Pts.`,
      time: "Vừa xong",
      read: false
    });

    alert("Thuê thành công! Nhà cung cấp sẽ liên hệ với bạn để thu thập thông tin khảo sát.");
  };

  const filteredSurveys = surveys.filter(s => {
    const isFilled = s.filledBy.includes(currentUser.username);
    if (filter === 'active') return !isFilled && s.responsesCount < s.responsesNeeded;
    if (filter === 'filled') return isFilled;
    return true;
  });

  return (
    <div className="surveys-view fade-in" style={{ padding: '30px' }}>
      
      {/* View Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>Khảo Sát Cộng Đồng (SURVEY)</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Thực hiện khảo sát tích lũy điểm thưởng hoặc trả điểm thuê cộng đồng điền khảo sát của bạn.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          {activeSubTab === 'requests' ? (
            <button className="btn btn-primary" onClick={() => setShowRequestForm(!showRequestForm)}>
              {showRequestForm ? 'Đóng Form' : 'Yêu cầu Khảo sát mới'}
            </button>
          ) : (
            <button className="btn btn-secondary" onClick={() => setShowProvisionForm(!showProvisionForm)}>
              {showProvisionForm ? 'Đóng Form' : 'Đăng tin Cung cấp'}
            </button>
          )}
        </div>
      </div>

      {/* Form Đăng Yêu cầu */}
      {showRequestForm && activeSubTab === 'requests' && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '30px', animation: 'slideUp 0.3s ease' }}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Yêu cầu cộng đồng điền khảo sát (Chi trả điểm)</h2>
          <form onSubmit={handleCreateRequest}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label>Tiêu đề khảo sát</label>
                <input 
                  type="text" 
                  placeholder="Ví dụ: Khảo sát thói quen nghe nhạc của sinh viên" 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  required 
                />
              </div>
              <div>
                <label>Đối tượng mục tiêu</label>
                <input 
                  type="text" 
                  placeholder="Ví dụ: Sinh viên, học sinh tại Hà Nội" 
                  value={target} 
                  onChange={(e) => setTarget(e.target.value)} 
                  required 
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label>Thời gian ước lượng (phút)</label>
                <input 
                  type="number" 
                  min="1" 
                  value={time} 
                  onChange={(e) => setTime(e.target.value)} 
                  required 
                />
              </div>
              <div>
                <label>Điểm thưởng / mỗi phản hồi (Pts)</label>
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
                <label>Số lượng phản hồi cần</label>
                <input 
                  type="number" 
                  min="5" 
                  value={responsesNeeded} 
                  onChange={(e) => setResponsesNeeded(e.target.value)} 
                  required 
                />
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label>Đường dẫn khảo sát (Google Form, Typeform,...)</label>
              <input 
                type="url" 
                placeholder="https://docs.google.com/forms/..." 
                value={link} 
                onChange={(e) => setLink(e.target.value)} 
                required 
              />
            </div>

            <div style={{ 
              background: 'rgba(255,255,255,0.02)', 
              padding: '16px', 
              borderRadius: '8px', 
              marginBottom: '20px', 
              border: '1px dashed var(--border-light)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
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
      {showProvisionForm && activeSubTab === 'provisions' && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '30px', animation: 'slideUp 0.3s ease' }}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Đăng tin cung cấp dịch vụ / panel khảo sát (Nhận điểm)</h2>
          <form onSubmit={handleCreateProvision}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label>Tên dịch vụ / Panel khảo sát</label>
                <input 
                  type="text" 
                  placeholder="Ví dụ: Nhận điền khảo sát target ngành Y tế, CNTT..." 
                  value={provTitle} 
                  onChange={(e) => setProvTitle(e.target.value)} 
                  required 
                />
              </div>
              <div>
                <label>Số điểm yêu cầu (Pts)</label>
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
              <label>Giới hạn lượng phản hồi có thể cung cấp</label>
              <input 
                type="number" 
                min="10" 
                value={provLimit} 
                onChange={(e) => setProvLimit(e.target.value)} 
                required 
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label>Mô tả chi tiết năng lực & tệp đối tượng có sẵn</label>
              <textarea 
                rows="4" 
                placeholder="Mô tả kỹ network khảo sát bạn sở hữu, cách thức phân phối link và cam kết độ tin cậy của phản hồi..."
                value={provDesc}
                onChange={(e) => setProvDesc(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline" onClick={() => setShowProvisionForm(false)}>Hủy</button>
              <button type="submit" className="btn btn-secondary">Đăng tin Cung cấp</button>
            </div>
          </form>
        </div>
      )}

      {/* Claim Reward Popup Modal */}
      {completingSurvey && (
        <div className="glass-panel" style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          width: '380px',
          padding: '20px',
          zIndex: 1000,
          border: '1px solid var(--primary)',
          boxShadow: '0 0 20px var(--primary-glow)',
          animation: 'slideUp 0.3s ease'
        }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="badge badge-primary">Đang điền</span> {completingSurvey.title}
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
            Vui lòng hoàn thành khảo sát trong tab mới mở. Nhấn nút dưới đây để nhận điểm thưởng sau khi hoàn tất.
          </p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button className="btn btn-ghost btn-sm" onClick={() => setCompletingSurvey(null)}>Đóng</button>
            <button className="btn btn-primary btn-sm" onClick={handleClaimReward}>
              Xác nhận & Nhận +{completingSurvey.reward} Pts
            </button>
          </div>
        </div>
      )}

      {/* Tab select between Requests and Provisions */}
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
          Yêu cầu Khảo sát ({surveys.length})
        </button>
        <button 
          onClick={() => { setActiveSubTab('provisions'); }}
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
          Cung cấp Khảo sát ({surveyProvisions.length})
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
              Tất cả ({surveys.length})
            </button>
            <button 
              className={`btn btn-sm ${filter === 'active' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFilter('active')}
            >
              Cần thực hiện ({surveys.filter(s => !s.filledBy.includes(currentUser.username) && s.responsesCount < s.responsesNeeded).length})
            </button>
            <button 
              className={`btn btn-sm ${filter === 'filled' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFilter('filled')}
            >
              Đã điền ({surveys.filter(s => s.filledBy.includes(currentUser.username)).length})
            </button>
          </div>

          <div className="grid-3">
            {filteredSurveys.map((survey) => {
              const isOwner = survey.author === currentUser.username;
              const isFilled = survey.filledBy.includes(currentUser.username);
              const isCompleted = survey.responsesCount >= survey.responsesNeeded;
              const progressPercent = Math.min(100, Math.round((survey.responsesCount / survey.responsesNeeded) * 100));

              return (
                <div key={survey.id} className="glass-panel" style={{
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: '280px',
                  position: 'relative'
                }}>
                  {isFilled && (
                    <div style={{ position: 'absolute', top: '16px', right: '16px' }}>
                      <span className="badge badge-success">Đã điền</span>
                    </div>
                  )}
                  {isOwner && (
                    <div style={{ position: 'absolute', top: '16px', right: '16px' }}>
                      <span className="badge badge-secondary">Tác giả</span>
                    </div>
                  )}

                  <div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '12px' }}>
                      <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                        +{survey.reward} Pts
                      </span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>• {survey.time} phút</span>
                    </div>

                    <h3 style={{ fontSize: '1.15rem', marginBottom: '8px', lineHeight: '1.3', paddingRight: '60px' }}>
                      {survey.title}
                    </h3>

                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                      <strong>Mục tiêu:</strong> {survey.target}
                    </div>
                  </div>

                  <div>
                    <div style={{ marginBottom: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                        <span>Đã thu thập</span>
                        <span>{survey.responsesCount} / {survey.responsesNeeded}</span>
                      </div>
                      <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{
                          width: `${progressPercent}%`,
                          height: '100%',
                          background: 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)',
                          borderRadius: '3px'
                        }}></div>
                      </div>
                    </div>

                    {isOwner ? (
                      <button className="btn btn-outline btn-sm" style={{ width: '100%' }} disabled>
                        Xem kết quả khảo sát
                      </button>
                    ) : isFilled ? (
                      <button className="btn btn-outline btn-sm" style={{ width: '100%' }} disabled>
                        Đã hoàn thành
                      </button>
                    ) : isCompleted ? (
                      <button className="btn btn-outline btn-sm" style={{ width: '100%' }} disabled>
                        Khảo sát đã đủ
                      </button>
                    ) : (
                      <button 
                        className="btn btn-primary btn-sm" 
                        style={{ width: '100%' }}
                        onClick={() => handleStartSurvey(survey)}
                      >
                        Làm khảo sát
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid-2">
          {surveyProvisions.map((prov) => {
            const isOwner = prov.author === currentUser.username;
            return (
              <div key={prov.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '250px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>Dịch vụ Khảo sát</span>
                    <span style={{ color: 'var(--secondary)', fontWeight: 'bold', fontSize: '1.2rem' }}>{prov.pointsCost} Pts</span>
                  </div>

                  <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>{prov.title}</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>{prov.description}</p>
                </div>

                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  borderTop: '1px solid var(--border-subtle)', 
                  paddingTop: '16px',
                  marginTop: '16px' 
                }}>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Cung cấp bởi: <strong style={{ color: 'var(--text-primary)' }}>@{prov.author}</strong> •{' '}
                    <span>Giới hạn: {prov.responsesLimit} phản hồi</span>
                  </div>

                  <button 
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleHireProvider(prov)}
                  >
                    {isOwner ? 'Quản lý dịch vụ' : 'Liên hệ thuê'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}

export default SurveyView;
