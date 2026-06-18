import React, { useState } from 'react';

function ConsultingView({ db, updateDb, addNotification }) {
  const { consultingRequests, consultingProvisions, currentUser } = db;
  const [activeSubTab, setActiveSubTab] = useState('provisions'); // provisions, requests
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showProvisionForm, setShowProvisionForm] = useState(false);

  // New Request Form States
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [reward, setReward] = useState(300);

  // New Provision Form States
  const [provRole, setProvRole] = useState('Senior Advisor');
  const [provSkills, setProvSkills] = useState('');
  const [provBio, setProvBio] = useState('');
  const [provCost, setProvCost] = useState(500);

  const handlePostRequest = (e) => {
    e.preventDefault();
    const cost = parseInt(reward);

    if (currentUser.bucket < cost) {
      alert(`Số dư điểm không đủ! Bạn cần ${cost} điểm để cam kết phần thưởng tư vấn nhưng chỉ có ${currentUser.bucket} điểm.`);
      return;
    }

    const newRequest = {
      id: Date.now(),
      title,
      description,
      pointsReward: cost,
      author: currentUser.username,
      status: "Open",
      applicants: 0
    };

    const updatedRequests = [newRequest, ...consultingRequests];
    const updatedUser = {
      ...currentUser,
      bucket: currentUser.bucket - cost
    };

    updateDb({
      ...db,
      consultingRequests: updatedRequests,
      currentUser: updatedUser
    });

    addNotification({
      title: "Đăng yêu cầu tư vấn thành công",
      text: `Yêu cầu tư vấn "${title}" đã được đăng. Ký quỹ: -${cost} Pts.`,
      time: "Vừa xong",
      read: false
    });

    setTitle('');
    setDescription('');
    setReward(300);
    setShowRequestForm(false);
  };

  const handlePostProvision = (e) => {
    e.preventDefault();
    const skillsArray = provSkills.split(',').map(s => s.trim()).filter(s => s !== '');

    const newProvision = {
      id: Date.now(),
      name: currentUser.fullName,
      role: provRole,
      skills: skillsArray.length > 0 ? skillsArray : ["System Design", "React Lead"],
      bio: provBio,
      avatar: currentUser.avatarUrl,
      rating: 5.0,
      pointsCost: parseInt(provCost),
      gigsCompleted: 0
    };

    const updatedProvisions = [newProvision, ...consultingProvisions];

    updateDb({
      ...db,
      consultingProvisions: updatedProvisions
    });

    addNotification({
      title: "Đăng tin cung cấp tư vấn",
      text: `Gói tư vấn chuyên gia "${provRole}" của bạn đã được đăng với giá ${provCost} Pts.`,
      time: "Vừa xong",
      read: false
    });

    setProvRole('Senior Advisor');
    setProvSkills('');
    setProvBio('');
    setProvCost(500);
    setShowProvisionForm(false);
  };

  const handleApplyRequest = (req) => {
    const confirmApply = window.confirm(`Bạn muốn ứng cử cung cấp tư vấn cho yêu cầu "${req.title}"?`);
    if (!confirmApply) return;

    const updatedRequests = consultingRequests.map(r => {
      if (r.id === req.id) {
        return {
          ...r,
          applicants: r.applicants + 1
        };
      }
      return r;
    });

    updateDb({
      ...db,
      consultingRequests: updatedRequests
    });

    addNotification({
      title: "Đã ứng cử tư vấn",
      text: `Bạn đã ứng cử giải quyết yêu cầu tư vấn "${req.title}".`,
      time: "Vừa xong",
      read: false
    });

    alert("Ứng cử thành công! Tác giả sẽ xem xét profile và liên hệ với bạn để lên lịch tư vấn.");
  };

  const handleHireConsultant = (prov) => {
    if (prov.name === currentUser.fullName) {
      alert("Bạn không thể tự thuê chính mình!");
      return;
    }

    const confirmHire = window.confirm(`Bạn muốn đặt lịch tư vấn với chuyên gia ${prov.name} với chi phí ${prov.pointsCost} Pts?`);
    if (!confirmHire) return;

    if (currentUser.bucket < prov.pointsCost) {
      alert(`Số dư điểm không đủ! Bạn cần ${prov.pointsCost} điểm để đặt lịch nhưng chỉ có ${currentUser.bucket} điểm.`);
      return;
    }

    const updatedUser = {
      ...currentUser,
      bucket: currentUser.bucket - prov.pointsCost
    };

    updateDb({
      ...db,
      currentUser: updatedUser
    });

    addNotification({
      title: "Đã đặt lịch tư vấn chuyên gia",
      text: `Bạn đã đặt lịch tư vấn với ${prov.name}. Tạm giữ: -${prov.pointsCost} Pts.`,
      time: "Vừa xong",
      read: false
    });

    alert(`Đặt lịch thành công! Hệ thống tạm khóa ${prov.pointsCost} Pts. Chuyên gia sẽ liên hệ lên lịch họp online.`);
  };

  return (
    <div className="consulting-view fade-in" style={{ padding: '30px' }}>
      
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>Tư Vấn Công Nghệ (CONSULTING)</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Nhận giải pháp thiết kế hệ thống, review code từ chuyên gia hoặc cung cấp dịch vụ tư vấn 1-1 tích lũy điểm thưởng.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          {activeSubTab === 'requests' ? (
            <button className="btn btn-primary" onClick={() => setShowRequestForm(!showRequestForm)}>
              {showRequestForm ? 'Đóng Form' : 'Đăng yêu cầu Tư vấn'}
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

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline" onClick={() => setShowProvisionForm(false)}>Hủy</button>
              <button type="submit" className="btn btn-secondary">Đăng ký Chuyên gia</button>
            </div>
          </form>
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border-subtle)', marginBottom: '30px', gap: '20px' }}>
        <button 
          onClick={() => setActiveSubTab('provisions')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeSubTab === 'provisions' ? '2px solid var(--primary)' : '2px solid transparent',
            color: activeSubTab === 'provisions' ? 'var(--primary)' : 'var(--text-secondary)',
            padding: '12px 6px',
            fontSize: '1.05rem',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'var(--transition-fast)'
          }}
        >
          Chuyên gia tư vấn có sẵn ({consultingProvisions.length})
        </button>
        <button 
          onClick={() => setActiveSubTab('requests')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeSubTab === 'requests' ? '2px solid var(--secondary)' : '2px solid transparent',
            color: activeSubTab === 'requests' ? 'var(--secondary)' : 'var(--text-secondary)',
            padding: '12px 6px',
            fontSize: '1.05rem',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'var(--transition-fast)'
          }}
        >
          Yêu cầu tư vấn từ cộng đồng ({consultingRequests.length})
        </button>
      </div>

      {/* Rendering contents */}
      {activeSubTab === 'requests' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {consultingRequests.map((req) => {
            const isOwner = req.author === currentUser.username;
            return (
              <div key={req.id} className="glass-panel" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.3rem', marginBottom: '8px' }}>{req.title}</h3>
                    <span className="badge badge-primary">Tình trạng: {req.status}</span>
                  </div>
                  
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ color: 'var(--primary)', fontWeight: 'bold', fontSize: '1.4rem' }}>+{req.pointsReward} Pts</div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Đăng bởi: @{req.author}</span>
                  </div>
                </div>

                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '20px', lineHeight: '1.5' }}>
                  {req.description}
                </p>

                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  borderTop: '1px solid var(--border-subtle)', 
                  paddingTop: '16px' 
                }}>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    <span>Số người ứng tuyển tư vấn: <strong>{req.applicants}</strong></span>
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
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid-3">
          {consultingProvisions.map((dev) => (
            <div key={dev.id} className="glass-panel" style={{
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: '340px'
            }}>
              <div>
                <div style={{ display: 'flex', gap: '14px', alignItems: 'center', marginBottom: '16px' }}>
                  <img 
                    src={dev.avatar} 
                    alt={dev.name} 
                    style={{ width: '50px', height: '50px', borderRadius: '50%', border: '2px solid var(--primary)', objectFit: 'cover' }} 
                  />
                  <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>{dev.name}</h3>
                    <span style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>{dev.role}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="none" style={{ color: 'var(--warning)' }}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                    {dev.rating}
                  </span>
                  <span>• {dev.gigsCompleted || 0} lần tư vấn</span>
                </div>

                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {dev.bio}
                </p>
              </div>

              <div>
                <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '16px' }}>
                  {dev.skills.map((skill, idx) => (
                    <span key={idx} className="badge badge-secondary" style={{ fontSize: '0.65rem' }}>{skill}</span>
                  ))}
                </div>

                <button className="btn btn-secondary btn-sm" style={{ width: '100%' }} onClick={() => handleHireConsultant(dev)}>
                  Đặt lịch tư vấn ({dev.pointsCost} Pts)
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}

export default ConsultingView;
