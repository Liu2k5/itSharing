'use client';

import React, { useState, useEffect } from 'react';
import AppShell, { useAppShell } from '../../AppShell';
import { tradePostsApi, tradeResourcesApi } from '../../../src/api';
import TradePostFormOptions from '../TradePostFormOptions';
import TradePostActions from '../TradePostActions';

export default function ResourcePage() {
  return (
    <AppShell>
      <ResourceInner />
    </AppShell>
  );
}

function ResourceInner() {
  const { currentUser, addNotification, loadingUser } = useAppShell();
  return <ResourceView currentUser={currentUser} addNotification={addNotification} loadingUser={loadingUser} />;
}

function ResourceView({ currentUser, addNotification, loadingUser }) {
  const [activeSubTab, setActiveSubTab] = useState('requests'); // requests, provisions
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [hoveredProject, setHoveredProject] = useState(null); // Track hovered project

  const [resourceRequests, setResourceRequests] = useState([]);
  const [resourceProvisions, setResourceProvisions] = useState([]);

  const handleFetchRequests = () => {
    tradePostsApi.getResourceRequests()
      .then(res => setResourceRequests(res.data))
      .catch(err => console.error('Lỗi khi tải yêu cầu tài nguyên:', err));
  };

  const handleFetchProvisions = () => {
    tradePostsApi.getResourceOffers()
      .then(res => setResourceProvisions(res.data))
      .catch(err => console.error('Lỗi khi tải tài nguyên chia sẻ:', err));
  };

  useEffect(() => {
    handleFetchRequests();
    handleFetchProvisions();
  }, []);

  // Upload (Provision) Form States
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [format, setFormat] = useState('JSON');
  const [size, setSize] = useState('1.5 MB');
  const [pointsCost, setPointsCost] = useState(100);
  const [categories, setCategories] = useState('');
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [offerSkillIds, setOfferSkillIds] = useState([]);
  const [offerProjectId, setOfferProjectId] = useState(null);

  // Request Form States
  const [reqTitle, setReqTitle] = useState('');
  const [reqTarget, setReqTarget] = useState('');
  const [reqReward, setReqReward] = useState(150);
  const [reqDescription, setReqDescription] = useState('');
  const [reqSkillIds, setReqSkillIds] = useState([]);
  const [reqProjectId, setReqProjectId] = useState(null);

  const handleUploadResource = async (e) => {
    e.preventDefault();
    setUploading(true);

    try {
      // 1. Upload file → tạo TradeResource
      if (selectedFile) {
        await tradeResourcesApi.upload(selectedFile, 'PAID');
      }

      // 2. Tạo bài đăng OFFER + RESOURCE
      await tradePostsApi.create({
        title,
        content: `Format: ${format} | Size: ${size} | Desc: ${description}`,
        price: parseInt(pointsCost),
        applicationLimit: 1,
        postType: "OFFER",
        tradeType: "RESOURCE",
        username: currentUser.username,
        skillId: []
      });

      addNotification({
        title: "Đã đăng tải tài nguyên",
        text: `Bạn đã chia sẻ tài nguyên "${title}" thành công.`,
        time: "Vừa xong",
        read: false
      });
      handleFetchProvisions();

      setTitle('');
      setDescription('');
      setPointsCost(100);
      setCategories('');
      setSelectedFile(null);
      setShowUploadForm(false);
    } catch (err) {
      alert("Lỗi khi đăng tài nguyên: " + (err.response?.data?.message || err.message));
    } finally {
      setUploading(false);
    }
  };

  const handleCreateRequest = (e) => {
    e.preventDefault();
    const cost = parseInt(reqReward);

    if (currentUser.bucket < cost) {
      alert(`Số dư điểm không đủ! Bạn cần ${cost} điểm để đặt phần thưởng nhưng chỉ có ${currentUser.bucket} điểm.`);
      return;
    }

    tradePostsApi.create({
      title: reqTitle,
      content: `Target: ${reqTarget} | Desc: ${reqDescription}`,
      price: cost,
      applicationLimit: 1,
      postType: "REQUEST",
      tradeType: "RESOURCE",
      username: currentUser.username,
      skillId: offerSkillIds,
      projectId: offerProjectId
    })
    .then(() => {
      setOfferSkillIds([]);
      setOfferProjectId(null);
      addNotification({
        title: "Đã đăng yêu cầu tài nguyên",
        text: `Bạn đã đăng yêu cầu "${reqTitle}" và đóng băng ${cost} Pts.`,
        time: "Vừa xong",
        read: false
      });
      handleFetchRequests();

      setReqTitle('');
      setReqTarget('');
      setReqReward(150);
      setReqDescription('');
      setShowRequestForm(false);
    })
    .catch(err => {
      alert("Lỗi khi tạo yêu cầu tài nguyên: " + (err.response?.data?.message || err.message));
    });
  };

  const handleDownloadResource = async (res) => {
    const isOwner = res.username === currentUser.username;

    if (!isOwner && currentUser.bucket < res.price) {
      alert(`Không đủ điểm! Tải tài nguyên này cần ${res.price} điểm nhưng bạn chỉ có ${currentUser.bucket} điểm.`);
      return;
    }

    const confirmDownload = window.confirm(
      isOwner
        ? `Bạn là tác giả. Tải xuống tài nguyên "${res.title}" miễn phí?`
        : `Tải xuống tài nguyên "${res.title}" sẽ tiêu tốn của bạn ${res.price} điểm. Bạn có muốn tiếp tục?`
    );
    if (!confirmDownload) return;

    try {
      // Apply trước
      await tradePostsApi.apply(res.id, {
        supporterUsername: currentUser.username,
        postId: res.id,
        message: "Tải xuống tài nguyên"
      });

      // Tải file từ API nếu có tradeResource
      const firstResource = res.tradeResource?.[0];
      if (firstResource?.id) {
        const response = await tradeResourcesApi.download(firstResource.id);
        const blob = response.data;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = firstResource.name || `resource_${firstResource.id}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } else {
        alert('Tài nguyên chưa có tệp đính kèm.');
      }

      if (!isOwner) {
        addNotification({
          title: "Tải xuống tài nguyên thành công",
          text: `Tải xuống "${res.title}" thành công. -${res.price} Pts.`,
          time: "Vừa xong",
          read: false
        });
      }
      handleFetchProvisions();
    } catch (err) {
      alert("Lỗi khi tải tài nguyên: " + (err.response?.data?.message || err.message));
    };
  };

  const handleApplyRequest = (req) => {
    const fileSubmit = window.confirm(`Bạn muốn nộp tài nguyên để giải quyết yêu cầu "${req.title}"? Tài nguyên của bạn sẽ được tác giả đánh giá trước khi giải ngân ${req.price} Pts.`);
    if (!fileSubmit) return;

    tradePostsApi.apply(req.id, {
      supporterUsername: currentUser.username,
      postId: req.id,
      message: "Cung cấp tài nguyên theo yêu cầu"
    })
    .then(() => {
      handleFetchRequests();
      alert("Gửi tài nguyên thành công! Tác giả yêu cầu sẽ liên hệ lại với bạn sau khi kiểm tra.");
    })
    .catch(err => {
      alert("Lỗi khi nộp tài nguyên: " + (err.response?.data?.message || err.message));
    });
  };

  // Helper to parse format, size and description from content
  const parseResourceContent = (content) => {
    let parsedFormat = "JSON";
    let parsedSize = "1.5 MB";
    let desc = content || "";

    if (content && content.includes("Format:") && content.includes("Size:")) {
      try {
        const parts = content.split(" | ");
        for (const part of parts) {
          if (part.startsWith("Format: ")) parsedFormat = part.replace("Format: ", "");
          else if (part.startsWith("Size: ")) parsedSize = part.replace("Size: ", "");
          else if (part.startsWith("Desc: ")) desc = part.replace("Desc: ", "");
        }
      } catch (e) {
        console.error(e);
      }
    }
    return { format: parsedFormat, size: parsedSize, desc };
  };

  // Helper to parse target and desc from request content
  const parseRequestContent = (content) => {
    let target = "Không giới hạn";
    let desc = content || "";

    if (content && content.includes("Target:") && content.includes("Desc:")) {
      try {
        const parts = content.split(" | ");
        for (const part of parts) {
          if (part.startsWith("Target: ")) target = part.replace("Target: ", "");
          else if (part.startsWith("Desc: ")) desc = part.replace("Desc: ", "");
        }
      } catch (e) {
        console.error(e);
      }
    }
    return { target, desc };
  };

  if (loadingUser) {
    return (
      <div className="datapool-view fade-in" style={{ padding: '30px' }}>
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)' }}>
          <div className="gradient-text" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Đang tải thông tin người dùng...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="datapool-view fade-in" style={{ padding: '30px' }}>
      
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>Chia Sẻ Tài Nguyên (RESOURCE)</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Chia sẻ các file mã nguồn, dataset đã sanitize hoặc đăng yêu cầu tài nguyên bạn đang cần tìm.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          {
          currentUser?.permissions?.includes('TRADE_POST_CREATE') && (
            activeSubTab === 'requests' ? (
              <button className="btn btn-primary" onClick={() => { setShowRequestForm(!showRequestForm); }}>
                {showRequestForm ? 'Đóng Form' : 'Yêu cầu Tài nguyên mới'}
              </button>
            ) : (
                <button className="btn btn-secondary" onClick={() => { setShowUploadForm(!showUploadForm); }}>
              {showUploadForm ? 'Đóng Form' : 'Chia sẻ Tài nguyên'}
            </button>
          ))}
        </div>
      </div>

      {/* Form Yêu cầu (REQUEST) */}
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

      {/* Form Chia sẻ (Cung cấp - OFFER) */}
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
                <label>Tệp tài nguyên *</label>
                <input type="file" onChange={e => setSelectedFile(e.target.files[0])}
                  style={{ width: '100%', padding: '8px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.85rem' }} 
                  required />
                {selectedFile && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    {(selectedFile.size / 1024).toFixed(1)} KB
                  </div>
                )}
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

      {/* Sub-tab menu: Yêu cầu first, Cung cấp second */}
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
          Yêu cầu Tài nguyên ({resourceRequests.length})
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
          Cung cấp Tài nguyên ({resourceProvisions.length})
        </button>
      </div>

      {/* Grid rendering based on active sub tab */}
      {activeSubTab === 'requests' ? (
        <div className="grid-2">
          {resourceRequests.map((req) => {
            const isOwner = req.username === currentUser.username;
            const { target: reqTargetParsed, desc: reqDescParsed } = parseRequestContent(req.content);

            return (
              <div key={req.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '260px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>Yêu cầu Tài nguyên</span>
                    <span style={{ color: 'var(--secondary)', fontWeight: 'bold', fontSize: '1.1rem' }}>+{req.price} Pts</span>
                  </div>
                  
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>{req.title}</h3>
                  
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
                      onMouseEnter={() => setHoveredProject(`resource-req-${req.id}`)}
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
                          {hoveredProject === `resource-req-${req.id}` ? '▲' : '▼'}
                        </span>
                      </div>

                      {/* Chi tiết mở rộng */}
                      {hoveredProject === `resource-req-${req.id}` && req.projectDescription && (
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
                  
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>{reqDescParsed}</p>
                  <div style={{ 
                    fontSize: '0.85rem', 
                    color: 'var(--text-muted)', 
                    background: 'rgba(255,255,255,0.02)', 
                    padding: '8px 12px', 
                    borderRadius: '6px', 
                    border: '1px solid var(--border-subtle)',
                    marginBottom: '16px'
                  }}>
                    <strong>Yêu cầu cấu trúc:</strong> {reqTargetParsed}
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
                    Yêu cầu bởi: <strong style={{ color: 'var(--text-primary)' }}>@{req.username}</strong> •{' '}
                    <span>{req.applicationCount} người ứng tuyển</span>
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
                <TradePostActions tradePost={req} currentUser={currentUser} onActionDone={handleFetchRequests} />
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid-2">
          {resourceProvisions.map((dataset) => {
            const isOwner = dataset.username === currentUser.username;
            const { format: f, size: s, desc: d } = parseResourceContent(dataset.content);

            return (
              <div key={dataset.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '260px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>Tech</span>
                      <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>{f}</span>
                    </div>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{s}</span>
                  </div>
                  
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>{dataset.title}</h3>
                  
                  {/* Project Info — Mở rộng khi di chuột */}
                  {dataset.projectName && (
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
                      onMouseEnter={() => setHoveredProject(`resource-dataset-${dataset.id}`)}
                      onMouseLeave={() => setHoveredProject(null)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 500 }}>
                        📌 {dataset.projectName}
                        {dataset.projectType && (
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 400 }}>
                            ({dataset.projectType})
                          </span>
                        )}
                        <span style={{ marginLeft: 'auto', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          {hoveredProject === `resource-dataset-${dataset.id}` ? '▲' : '▼'}
                        </span>
                      </div>

                      {/* Chi tiết mở rộng */}
                      {hoveredProject === `resource-dataset-${dataset.id}` && dataset.projectDescription && (
                        <div style={{
                          marginTop: '8px',
                          paddingTop: '8px',
                          borderTop: '1px solid rgba(99, 102, 241, 0.2)',
                          fontSize: '0.85rem',
                          color: 'var(--text-secondary)',
                          lineHeight: '1.5'
                        }}>
                          {dataset.projectDescription}
                        </div>
                      )}
                    </div>
                  )}
                  
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>{d}</p>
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
                    Đăng bởi: <strong style={{ color: 'var(--text-primary)' }}>@{dataset.username}</strong> •{' '}
                    <span>{dataset.applicationCount} tải về</span>
                  </div>
                  
                  <button 
                    className="btn btn-primary btn-sm"
                    onClick={() => handleDownloadResource(dataset)}
                  >
                    {isOwner ? 'Tải xuống (Free)' : `Tải xuống (${dataset.price} Pts)`}
                  </button>
                </div>
                <TradePostActions tradePost={dataset} currentUser={currentUser} onActionDone={handleFetchProvisions} />
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}

