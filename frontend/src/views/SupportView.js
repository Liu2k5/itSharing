import React, { useState } from 'react';

function SupportView({ db, updateDb, addNotification }) {
  const { supportRequests, supportProvisions, currentUser } = db;
  const [activeSubTab, setActiveSubTab] = useState('requests'); // requests, provisions
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showProvisionForm, setShowProvisionForm] = useState(false);

  // New Request Form States
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState(300);
  const [duration, setDuration] = useState('1 ngày');
  const [techStack, setTechStack] = useState('');

  // New Provision Form States
  const [provRole, setProvRole] = useState('Frontend Engineer');
  const [provSkills, setProvSkills] = useState('');
  const [provBio, setProvBio] = useState('');
  const [provCost, setProvCost] = useState(300);

  const handlePostRequest = (e) => {
    e.preventDefault();
    const cost = parseInt(budget);

    if (currentUser.bucket < cost) {
      alert(`Số dư điểm không đủ! Bạn cần ${cost} điểm để đặt ngân sách nhưng chỉ có ${currentUser.bucket} điểm.`);
      return;
    }

    const techArray = techStack.split(',').map(t => t.trim()).filter(t => t !== '');

    const newRequest = {
      id: Date.now(),
      title,
      description,
      budget: cost,
      duration,
      techStack: techArray.length > 0 ? techArray : ["React"],
      author: currentUser.username,
      status: "Open",
      applicants: 0,
      appliedUsers: []
    };

    const updatedRequests = [newRequest, ...supportRequests];
    const updatedUser = {
      ...currentUser,
      bucket: currentUser.bucket - cost
    };

    updateDb({
      ...db,
      supportRequests: updatedRequests,
      currentUser: updatedUser
    });

    addNotification({
      title: "Đăng yêu cầu hỗ trợ thành công",
      text: `Yêu cầu "${title}" đã được đăng tuyển. Ký quỹ: -${cost} Pts.`,
      time: "Vừa xong",
      read: false
    });

    setTitle('');
    setDescription('');
    setBudget(300);
    setDuration('1 ngày');
    setTechStack('');
    setShowRequestForm(false);
  };

  const handlePostProvision = (e) => {
    e.preventDefault();
    const skillsArray = provSkills.split(',').map(s => s.trim()).filter(s => s !== '');

    const newProvision = {
      id: Date.now(),
      name: currentUser.fullName,
      role: provRole,
      skills: skillsArray.length > 0 ? skillsArray : ["React", "CSS"],
      bio: provBio,
      avatar: currentUser.avatarUrl,
      rating: 5.0,
      pointsCost: parseInt(provCost),
      gigsCompleted: 0
    };

    const updatedProvisions = [newProvision, ...supportProvisions];

    updateDb({
      ...db,
      supportProvisions: updatedProvisions
    });

    addNotification({
      title: "Đăng tin cung cấp dịch vụ hỗ trợ",
      text: `Bạn đã đăng tin cung cấp dịch vụ "${provRole}" với mức phí ${provCost} Pts.`,
      time: "Vừa xong",
      read: false
    });

    setProvRole('Frontend Engineer');
    setProvSkills('');
    setProvBio('');
    setProvCost(300);
    setShowProvisionForm(false);
  };

  const handleApplyRequest = (req) => {
    if (req.appliedUsers?.includes(currentUser.username)) {
      alert("Bạn đã ứng tuyển yêu cầu này rồi!");
      return;
    }

    const confirmApply = window.confirm(`Bạn muốn nhận giải quyết yêu cầu hỗ trợ "${req.title}"?`);
    if (!confirmApply) return;

    const updatedRequests = supportRequests.map(r => {
      if (r.id === req.id) {
        return {
          ...r,
          applicants: r.applicants + 1,
          appliedUsers: [...(r.appliedUsers || []), currentUser.username]
        };
      }
      return r;
    });

    updateDb({
      ...db,
      supportRequests: updatedRequests
    });

    addNotification({
      title: "Đã ứng tuyển hỗ trợ",
      text: `Bạn ứng tuyển giúp đỡ yêu cầu "${req.title}" thành công.`,
      time: "Vừa xong",
      read: false
    });

    alert("Ứng tuyển thành công! Tác giả yêu cầu sẽ liên hệ trao đổi chi tiết qua inbox.");
  };

  const handleHireProvider = (prov) => {
    if (prov.name === currentUser.fullName) {
      alert("Bạn không thể tự thuê chính mình!");
      return;
    }

    const confirmHire = window.confirm(`Bạn muốn thuê @${prov.name} hỗ trợ kỹ thuật với chi phí đề xuất ${prov.pointsCost} Pts?`);
    if (!confirmHire) return;

    if (currentUser.bucket < prov.pointsCost) {
      alert(`Số dư điểm không đủ! Bạn cần ${prov.pointsCost} điểm để thuê nhưng chỉ có ${currentUser.bucket} điểm.`);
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
      title: "Gửi lời mời hỗ trợ kỹ thuật",
      text: `Bạn đã thuê ${prov.name} hỗ trợ kỹ thuật. Tạm giữ: -${prov.pointsCost} Pts.`,
      time: "Vừa xong",
      read: false
    });

    alert(`Đã gửi yêu cầu thuê ${prov.name} hỗ trợ thành công! Hệ thống tạm giữ ${prov.pointsCost} Pts ký quỹ.`);
  };

  return (
    <div className="support-view fade-in" style={{ padding: '30px' }}>
      
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>Hỗ Trợ Kỹ Thuật (SUPPORT)</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Tìm người trợ giúp debug sửa lỗi gấp hoặc đăng tin cung cấp các gói sửa lỗi, setup server.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          {activeSubTab === 'requests' ? (
            <button className="btn btn-primary" onClick={() => setShowRequestForm(!showRequestForm)}>
              {showRequestForm ? 'Đóng Form' : 'Yêu cầu Hỗ trợ'}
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
            const isOwner = req.author === currentUser.username;
            const hasApplied = req.appliedUsers?.includes(currentUser.username);
            return (
              <div key={req.id} className="glass-panel" style={{ padding: '24px', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.3rem', marginBottom: '8px' }}>{req.title}</h3>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <span className="badge badge-primary">Thời gian: {req.duration}</span>
                      {req.techStack.map((tech, i) => (
                        <span key={i} className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>{tech}</span>
                      ))}
                    </div>
                  </div>
                  
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ color: 'var(--primary)', fontWeight: 'bold', fontSize: '1.4rem' }}>{req.budget} Pts</div>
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
                    <span>Số người ứng tuyển: <strong>{req.applicants}</strong></span>
                  </div>
                  
                  {isOwner ? (
                    <button className="btn btn-outline btn-sm" disabled>
                      Quản lý yêu cầu
                    </button>
                  ) : hasApplied ? (
                    <button className="btn btn-outline btn-sm" disabled>
                      Đã ứng tuyển
                    </button>
                  ) : (
                    <button className="btn btn-primary btn-sm" onClick={() => handleApplyRequest(req)}>
                      Ứng tuyển hỗ trợ
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid-3">
          {supportProvisions.map((dev) => (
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
                  <span>• {dev.gigsCompleted || 0} task hoàn thành</span>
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

                <button className="btn btn-secondary btn-sm" style={{ width: '100%' }} onClick={() => handleHireProvider(dev)}>
                  Liên hệ sửa lỗi ({dev.pointsCost} Pts)
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}

export default SupportView;
