import React, { useState } from 'react';

function ResourceView({ db, updateDb, addNotification }) {
  const { resourceProvisions, resourceRequests, currentUser } = db;
  const [activeSubTab, setActiveSubTab] = useState('provisions'); // provisions, requests
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [showRequestForm, setShowRequestForm] = useState(false);

  // Upload (Provision) Form States
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [format, setFormat] = useState('JSON');
  const [size, setSize] = useState('1.5 MB');
  const [pointsCost, setPointsCost] = useState(100);
  const [categories, setCategories] = useState('');

  // Request Form States
  const [reqTitle, setReqTitle] = useState('');
  const [reqTarget, setReqTarget] = useState('');
  const [reqReward, setReqReward] = useState(150);
  const [reqDescription, setReqDescription] = useState('');

  const handleUploadResource = (e) => {
    e.preventDefault();
    const categoryList = categories.split(',').map(c => c.trim()).filter(c => c !== '');

    const newProvision = {
      id: Date.now(),
      title,
      description,
      format,
      size,
      author: currentUser.username,
      downloads: 0,
      pointsCost: parseInt(pointsCost),
      categories: categoryList.length > 0 ? categoryList : ["Tech"]
    };

    const updatedProvisions = [newProvision, ...resourceProvisions];

    updateDb({
      ...db,
      resourceProvisions: updatedProvisions
    });

    addNotification({
      title: "Đã đăng tải tài nguyên",
      text: `Bạn đã chia sẻ tài nguyên "${title}" thành công.`,
      time: "Vừa xong",
      read: false
    });

    setTitle('');
    setDescription('');
    setPointsCost(100);
    setCategories('');
    setShowUploadForm(false);
  };

  const handleCreateRequest = (e) => {
    e.preventDefault();
    const cost = parseInt(reqReward);

    if (currentUser.bucket < cost) {
      alert(`Số dư điểm không đủ! Bạn cần ${cost} điểm để đặt phần thưởng nhưng chỉ có ${currentUser.bucket} điểm.`);
      return;
    }

    const newRequest = {
      id: Date.now(),
      title: reqTitle,
      target: reqTarget,
      pointsReward: cost,
      applicants: 0,
      status: "Open",
      author: currentUser.username,
      description: reqDescription
    };

    const updatedRequests = [newRequest, ...resourceRequests];
    const updatedUser = {
      ...currentUser,
      bucket: currentUser.bucket - cost
    };

    updateDb({
      ...db,
      resourceRequests: updatedRequests,
      currentUser: updatedUser
    });

    addNotification({
      title: "Đã đăng yêu cầu tài nguyên",
      text: `Bạn đã đăng yêu cầu "${reqTitle}" và đóng băng ${cost} Pts.`,
      time: "Vừa xong",
      read: false
    });

    setReqTitle('');
    setReqTarget('');
    setReqReward(150);
    setReqDescription('');
    setShowRequestForm(false);
  };

  const handleDownloadResource = (res) => {
    const isOwner = res.author === currentUser.username;
    
    if (!isOwner && currentUser.bucket < res.pointsCost) {
      alert(`Không đủ điểm! Tải tài nguyên này cần ${res.pointsCost} điểm nhưng bạn chỉ có ${currentUser.bucket} điểm.`);
      return;
    }

    const confirmDownload = window.confirm(
      isOwner 
        ? `Bạn là tác giả. Tải xuống tài nguyên "${res.title}" miễn phí?`
        : `Tải xuống tài nguyên "${res.title}" sẽ tiêu tốn của bạn ${res.pointsCost} điểm. Bạn có muốn tiếp tục?`
    );

    if (!confirmDownload) return;

    // Simulate file download
    const mockFileContent = JSON.stringify({
      resourceId: res.id,
      title: res.title,
      author: res.author,
      license: "MIT - Distributed via ITSharing platform",
      extractedAt: new Date().toISOString(),
      content: "This is mock data content representing sanitized resource downloaded from ITSharing."
    }, null, 2);

    const blob = new Blob([mockFileContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${res.title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.${res.format.toLowerCase()}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    // Update DB
    const updatedProvisions = resourceProvisions.map(r => {
      if (r.id === res.id) {
        return { ...r, downloads: r.downloads + 1 };
      }
      return r;
    });

    const updatedUser = isOwner ? currentUser : {
      ...currentUser,
      bucket: currentUser.bucket - res.pointsCost
    };

    updateDb({
      ...db,
      resourceProvisions: updatedProvisions,
      currentUser: updatedUser
    });

    if (!isOwner) {
      addNotification({
        title: "Tải xuống tài nguyên thành công",
        text: `Tải xuống "${res.title}" thành công. Số điểm bị trừ: -${res.pointsCost} Pts.`,
        time: "Vừa xong",
        read: false
      });
    }
  };

  const handleApplyRequest = (req) => {
    const fileSubmit = window.confirm(`Bạn muốn nộp tài nguyên để giải quyết yêu cầu "${req.title}"? Tài nguyên của bạn sẽ được tác giả đánh giá trước khi giải ngân ${req.pointsReward} Pts.`);
    if (!fileSubmit) return;

    const updatedRequests = resourceRequests.map(r => {
      if (r.id === req.id) {
        return { ...r, applicants: r.applicants + 1 };
      }
      return r;
    });

    updateDb({
      ...db,
      resourceRequests: updatedRequests
    });

    alert("Gửi tài nguyên thành công! Tác giả yêu cầu sẽ liên hệ lại với bạn sau khi kiểm tra.");
  };

  return (
    <div className="datapool-view fade-in" style={{ padding: '30px' }}>
      
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>Chia Sẻ Tài Nguyên (RESOURCE)</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Chia sẻ các file mã nguồn, dataset đã sanitize hoặc đăng yêu cầu tài nguyên bạn đang cần tìm.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          {activeSubTab === 'provisions' ? (
            <button className="btn btn-primary" onClick={() => { setShowUploadForm(!showUploadForm); }}>
              {showUploadForm ? 'Đóng Form' : 'Chia sẻ Tài nguyên'}
            </button>
          ) : (
            <button className="btn btn-secondary" onClick={() => { setShowRequestForm(!showRequestForm); }}>
              {showRequestForm ? 'Đóng Form' : 'Yêu cầu Tài nguyên mới'}
            </button>
          )}
        </div>
      </div>

      {/* Form Chia sẻ (Cung cấp) */}
      {showUploadForm && activeSubTab === 'provisions' && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '30px', animation: 'slideUp 0.3s ease' }}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Đăng tin chia sẻ tài nguyên có sẵn (Thu điểm)</h2>
          <form onSubmit={handleUploadResource}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label>Tiêu đề Tài nguyên</label>
                <input 
                  type="text" 
                  placeholder="Ví dụ: Landing Page Tailwind CSS đẹp, Dataset CSV 2000 dev..." 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  required 
                />
              </div>
              <div>
                <label>Định dạng file</label>
                <select value={format} onChange={(e) => setFormat(e.target.value)}>
                  <option value="JSON">JSON</option>
                  <option value="CSV">CSV</option>
                  <option value="ZIP">ZIP / Code</option>
                  <option value="TXT">TXT / Log</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label>Dung lượng file</label>
                <input 
                  type="text" 
                  placeholder="Ví dụ: 1.2 MB, 500 KB" 
                  value={size} 
                  onChange={(e) => setSize(e.target.value)} 
                  required 
                />
              </div>
              <div>
                <label>Số điểm tải xuống (Pts)</label>
                <input 
                  type="number" 
                  min="0" 
                  step="50"
                  value={pointsCost} 
                  onChange={(e) => setPointsCost(e.target.value)} 
                  required 
                />
              </div>
              <div>
                <label>Thể loại (phân cách bằng dấu phẩy)</label>
                <input 
                  type="text" 
                  placeholder="UX/UI, Mock Data, Web" 
                  value={categories} 
                  onChange={(e) => setCategories(e.target.value)} 
                />
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label>Mô tả chi tiết nội dung tài nguyên</label>
              <textarea 
                rows="4" 
                placeholder="Mô tả cấu trúc dữ liệu, các trường thông tin có trong tệp, nguồn gốc hoặc mục đích sử dụng thích hợp..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline" onClick={() => setShowUploadForm(false)}>Hủy</button>
              <button type="submit" className="btn btn-primary">Đăng tài nguyên</button>
            </div>
          </form>
        </div>
      )}

      {/* Form Yêu cầu */}
      {showRequestForm && activeSubTab === 'requests' && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '30px', animation: 'slideUp 0.3s ease' }}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Yêu cầu tài nguyên cần mua / cấu trúc dữ liệu mới (Trả điểm)</h2>
          <form onSubmit={handleCreateRequest}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label>Tiêu đề Yêu cầu</label>
                <input 
                  type="text" 
                  placeholder="Ví dụ: Xin template dashboard Admin đẹp chạy React..." 
                  value={reqTitle} 
                  onChange={(e) => setReqTitle(e.target.value)} 
                  required 
                />
              </div>
              <div>
                <label>Điểm thưởng giải ngân (Pts)</label>
                <input 
                  type="number" 
                  min="50" 
                  step="50"
                  value={reqReward} 
                  onChange={(e) => setReqReward(e.target.value)} 
                  required 
                />
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label>Các trường thông tin / Yêu cầu chi tiết đối tượng</label>
              <input 
                type="text" 
                placeholder="Ví dụ: Giao diện Clean Code, Responsive tốt, có Dark Mode..." 
                value={reqTarget} 
                onChange={(e) => setReqTarget(e.target.value)} 
                required 
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label>Mô tả chi tiết mục đích và định dạng mong muốn</label>
              <textarea 
                rows="4" 
                placeholder="Nêu rõ lý do cần dữ liệu này, định dạng mong muốn (JSON/CSV/ZIP) và cách thức đánh giá tính hợp lệ..."
                value={reqDescription}
                onChange={(e) => setReqDescription(e.target.value)}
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
                <span style={{ color: 'var(--text-secondary)' }}>Điểm ký quỹ tạm thời:</span>{' '}
                <strong style={{ fontSize: '1.2rem', color: 'var(--secondary)' }}>{reqReward} Pts</strong>
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Số dư hiện tại của bạn: <span style={{ color: 'var(--text-primary)' }}>{currentUser.bucket} Pts</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline" onClick={() => setShowRequestForm(false)}>Hủy</button>
              <button type="submit" className="btn btn-secondary">Đăng yêu cầu</button>
            </div>
          </form>
        </div>
      )}

      {/* Sub-tab menu */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border-subtle)', marginBottom: '30px', gap: '20px' }}>
        <button 
          onClick={() => { setActiveSubTab('provisions'); }}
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
          Cung cấp Tài nguyên ({resourceProvisions.length})
        </button>
        <button 
          onClick={() => { setActiveSubTab('requests'); }}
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
          Yêu cầu Tài nguyên ({resourceRequests.length})
        </button>
      </div>

      {/* Grid rendering based on active sub tab */}
      {activeSubTab === 'provisions' ? (
        <div className="grid-2">
          {resourceProvisions.map((dataset) => {
            const isOwner = dataset.author === currentUser.username;
            return (
              <div key={dataset.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '260px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {dataset.categories.map((cat, i) => (
                        <span key={i} className="badge badge-primary" style={{ fontSize: '0.7rem' }}>{cat}</span>
                      ))}
                      <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>{dataset.format}</span>
                    </div>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{dataset.size}</span>
                  </div>
                  
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>{dataset.title}</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>{dataset.description}</p>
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
                    Đăng bởi: <strong style={{ color: 'var(--text-primary)' }}>@{dataset.author}</strong> •{' '}
                    <span>{dataset.downloads} tải về</span>
                  </div>
                  
                  <button 
                    className="btn btn-primary btn-sm"
                    onClick={() => handleDownloadResource(dataset)}
                  >
                    {isOwner ? 'Tải xuống (Free)' : `Tải xuống (${dataset.pointsCost} Pts)`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid-2">
          {resourceRequests.map((req) => {
            const isOwner = req.author === currentUser.username;
            return (
              <div key={req.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '260px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>Yêu cầu Tài nguyên</span>
                    <span style={{ color: 'var(--secondary)', fontWeight: 'bold', fontSize: '1.1rem' }}>+{req.pointsReward} Pts</span>
                  </div>
                  
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>{req.title}</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>{req.description}</p>
                  <div style={{ 
                    fontSize: '0.85rem', 
                    color: 'var(--text-muted)', 
                    background: 'rgba(255,255,255,0.02)', 
                    padding: '8px 12px', 
                    borderRadius: '6px', 
                    border: '1px solid var(--border-subtle)',
                    marginBottom: '16px'
                  }}>
                    <strong>Yêu cầu cấu trúc:</strong> {req.target}
                  </div>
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
                    Yêu cầu bởi: <strong style={{ color: 'var(--text-primary)' }}>@{req.author}</strong> •{' '}
                    <span>{req.applicants} người ứng tuyển</span>
                  </div>
                  
                  {isOwner ? (
                    <button className="btn btn-outline btn-sm" disabled>
                      Xem ứng cử viên
                    </button>
                  ) : (
                    <button 
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleApplyRequest(req)}
                    >
                      Cung cấp dữ liệu
                    </button>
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

export default ResourceView;
