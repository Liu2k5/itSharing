'use client';

import React, { useState, useEffect } from 'react';
import AppShell, { useAppShell } from '../../AppShell';
import { tradePostsApi, resourcesApi } from '../../../src/api';
import TradePostFormOptions from '../TradePostFormOptions';
import TradePostContactButton from '../TradePostContactButton';
import TradePostActions from '../TradePostActions';
import RelatedProject from '../RelatedProject';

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
  const [activeSubTab, setActiveSubTab] = useState('requests'); // requests, Offers
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const limitedContentLength = 100; // Limit content preview length


  const [resourceRequests, setResourceRequests] = useState([]);
  const [resourceOffers, setResourceOffers] = useState([]);

  const handleFetchRequests = () => {
    tradePostsApi.getResourceRequests()
      .then(res => setResourceRequests(res.data))
      .catch(err => console.error('Lỗi khi tải yêu cầu tài nguyên:', err));
  };

  const handleFetchOffers = () => {
    tradePostsApi.getResourceOffers()
      .then(res => setResourceOffers(res.data))
      .catch(err => console.error('Lỗi khi tải tài nguyên chia sẻ:', err));
  };

  useEffect(() => {
    handleFetchRequests();
    handleFetchOffers();
  }, []);

  // Upload (Offer) Form States
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [pointsCost, setPointsCost] = useState(100);
  const [maxDownloads, setMaxDownloads] = useState(10);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [offerSkillIds, setOfferSkillIds] = useState([]);
  const [offerProjectId, setOfferProjectId] = useState(null);
  const [offerProjectTaskId, setOfferProjectTaskId] = useState(null);

  const formatFileSize = (bytes) => {
    if (bytes === null || bytes === undefined) return '';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  // Request Form States
  const [reqTitle, setReqTitle] = useState('');
  const [reqTarget, setReqTarget] = useState('');
  const [reqReward, setReqReward] = useState(150);
  const [reqDescription, setReqDescription] = useState('');
  const [reqSkillIds, setReqSkillIds] = useState([]);
  const [reqProjectId, setReqProjectId] = useState(null);
  const [reqProjectTaskId, setReqProjectTaskId] = useState(null);

  const handleUploadResource = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      alert('Vui lòng chọn tệp tài nguyên để tải lên.');
      return;
    }
    setUploading(true);

    try {
      // 1. Upload file → tạo Resource
      const uploadRes = await resourcesApi.upload(selectedFile, 'OFFER');
      const uploadedResource = uploadRes.data;

      // 2. Tạo bài đăng OFFER + RESOURCE, liên kết với file đã upload
      const postData = {
        title,
        content: description,
        price: parseInt(pointsCost),
        applicationLimit: parseInt(maxDownloads) || 1,
        postType: "OFFER",
        tradeType: "RESOURCE",
        username: currentUser.username,
        skillId: offerSkillIds,
        projectTaskId: offerProjectTaskId,
        resource: { id: uploadedResource.id },
      };
      await tradePostsApi.create(postData);

      addNotification({
        title: "Đã đăng tải tài nguyên",
        text: `Bạn đã chia sẻ tài nguyên "${title}" thành công.`,
        time: "Vừa xong",
        read: false
      });
      handleFetchOffers();

      setTitle('');
      setDescription('');
      setPointsCost(100);
      setMaxDownloads(10);
      setSelectedFile(null);
      setOfferSkillIds([]);
      setOfferProjectId(null);
      setOfferProjectTaskId(null);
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
      content: reqTarget ? `${reqTarget}\n\n${reqDescription}` : reqDescription,
      price: cost,
      applicationLimit: 1,
      postType: "REQUEST",
      tradeType: "RESOURCE",
      username: currentUser.username,
      skillId: reqSkillIds,
      projectTaskId: reqProjectTaskId
    })
    .then(() => {
      setReqSkillIds([]);
      setReqProjectId(null);
      setReqProjectTaskId(null);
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
      // Tải file từ API (qua POST /api/trade-post/{id}/download)
      try {
        const response = await tradePostsApi.download(res.id);
        const blob = response.data;
        const url = URL.createObjectURL(blob);
        const fileName = res.resource?.[0]?.name || `resource_${res.id}`;
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (err) {
        alert('Lỗi khi tải tệp: ' + (err.response?.data?.message || err.message));
      }

      if (!isOwner) {
        addNotification({
          title: "Tải xuống tài nguyên thành công",
          text: `Tải xuống "${res.title}" thành công. -${res.price} Pts.`,
          time: "Vừa xong",
          read: false
        });
      }
      handleFetchOffers();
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

  // (Đã bỏ các hàm parse — hiển thị trực tiếp từ content và resource)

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
          <form onSubmit={handleCreateRequest} style={{ display: 'grid', gap: '18px' }}>
            <div style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '16px',
              padding: '18px'
            }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '14px' }}>
                Yêu cầu tài nguyên
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(180px, 1fr)', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Tiêu đề Yêu cầu</label>
                  <input 
                    type="text" 
                    placeholder="Ví dụ: Xin template dashboard Admin đẹp chạy React..." 
                    value={reqTitle} 
                    onChange={(e) => setReqTitle(e.target.value)} 
                    required 
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Điểm thưởng giải ngân (Pts)</label>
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
            </div>

            <div style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '16px',
              padding: '18px'
            }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '14px' }}>
                Chi tiết cần tìm
              </div>
              <div style={{ display: 'grid', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Các trường thông tin / Yêu cầu chi tiết đối tượng</label>
                  <input 
                    type="text" 
                    placeholder="Ví dụ: Giao diện Clean Code, Responsive tốt, có Dark Mode..." 
                    value={reqTarget} 
                    onChange={(e) => setReqTarget(e.target.value)} 
                    required 
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Mô tả chi tiết mục đích và định dạng mong muốn</label>
                  <textarea 
                    rows="4" 
                    placeholder="Nêu rõ lý do cần dữ liệu này, định dạng mong muốn (JSON/CSV/ZIP) và cách thức đánh giá tính hợp lệ..."
                    value={reqDescription}
                    onChange={(e) => setReqDescription(e.target.value)}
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
      {showUploadForm && activeSubTab === 'Offers' && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '30px', animation: 'slideUp 0.3s ease' }}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Đăng tin chia sẻ tài nguyên có sẵn (Thu điểm)</h2>
          <form onSubmit={handleUploadResource} style={{ display: 'grid', gap: '18px' }}>
            <div style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '16px',
              padding: '18px'
            }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '14px' }}>
                Tài nguyên & giá
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(180px, 1fr)', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Tiêu đề Tài nguyên</label>
                  <input 
                    type="text" 
                    placeholder="Ví dụ: Landing Page Tailwind CSS đẹp, Dataset CSV 2000 dev..." 
                    value={title} 
                    onChange={(e) => setTitle(e.target.value)} 
                    required 
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Số điểm tải xuống (Pts)</label>
                  <input 
                    type="number" 
                    min="0" 
                    step="50"
                    value={pointsCost} 
                    onChange={(e) => setPointsCost(e.target.value)} 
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
                File & giới hạn
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(180px, 1fr)', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Tệp tài nguyên *</label>
                  <input type="file" onChange={e => setSelectedFile(e.target.files[0])}
                    style={{ width: '100%', padding: '8px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.85rem' }} 
                    required />
                  {selectedFile && (
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                      📦 {formatFileSize(selectedFile.size)}
                    </div>
                  )}
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Giới hạn số lượt tải</label>
                  <input 
                    type="number" 
                    min="1" 
                    value={maxDownloads} 
                    onChange={(e) => setMaxDownloads(e.target.value)} 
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
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Mô tả chi tiết nội dung tài nguyên</label>
              <textarea 
                rows="4" 
                placeholder="Mô tả cấu trúc dữ liệu, các trường thông tin có trong tệp, nguồn gốc hoặc mục đích sử dụng thích hợp..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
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
              <button type="button" className="btn btn-outline" onClick={() => setShowUploadForm(false)}>Hủy</button>
              <button type="submit" className="btn btn-primary" disabled={uploading}>
                {uploading ? '⏳ Đang tải lên...' : 'Đăng tài nguyên'}
              </button>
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
          Cung cấp Tài nguyên ({resourceOffers.length})
        </button>
      </div>

      {/* Grid rendering based on active sub tab */}
      {activeSubTab === 'requests' ? (
        <div className="trade-post-grid">
          {resourceRequests.map((req) => {
            const isOwner = req.username === currentUser.username;

            return (
              <div key={req.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', minHeight: '280px' }}>
                {/* 1. Badges */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                  <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>Yêu cầu</span>
                  <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>Tài nguyên</span>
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
                      <span>Đã cung cấp</span>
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
                        ) : (
                          <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => handleApplyRequest(req)}>Cung cấp dữ liệu</button>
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
          {resourceOffers.map((dataset) => {
            const isOwner = dataset.username === currentUser.username;

            return (
              <div key={dataset.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', minHeight: '280px' }}>
                {/* 1. Badges */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                  <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>Cung cấp</span>
                  <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>Tài nguyên</span>
                </div>

                {/* 2. Price + File info */}
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--primary)' }}>{dataset.price} Pts</span>
                  {dataset.resource?.name && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>📦 {dataset.resource.name}</span>}
                  {dataset.resource?.size != null && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>({formatFileSize(dataset.resource.size)})</span>}
                </div>

                {/* 3. Owner */}
                <div style={{ marginBottom: '8px', fontSize: '0.8rem' }}>
                  <a href={`/member/${dataset.username}`} style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 500 }}>
                    👤 @{dataset.username}
                  </a>
                  {dataset.userFullName && <span style={{ color: 'var(--text-muted)', marginLeft: '6px' }}>({dataset.userFullName})</span>}
                </div>

                {/* 4. Title */}
                <h3 style={{ fontSize: '1.15rem', marginBottom: '8px', lineHeight: '1.3' }}>
                  {currentUser && !loadingUser ? (
                    <a href={`/trade-post/detail?id=${dataset.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>{dataset.title}</a>
                  ) : (
                    <span>{dataset.title}</span>
                  )}
                </h3>

                {/* 4. Project Info */}
                <RelatedProject tradePost={dataset} expandable />

                {/* 5. Content */}
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px', lineHeight: '1.5', flex: 1 }}>{dataset.content.slice(0, limitedContentLength)}...</div>

                {/* 6. Footer */}
                <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '12px', marginTop: 'auto' }}>
                  {/* Progress bar */}
                  <div style={{ marginBottom: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                      <span>Đã tải về</span>
                      <span>{(dataset.applicationCount || 0)} / {(dataset.applicationLimit || 1)}</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${Math.min(100, Math.round(((dataset.applicationCount || 0) / (dataset.applicationLimit || 1)) * 100))}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)', borderRadius: '3px' }}></div>
                    </div>
                  </div>

                  {/* Action buttons row */}
                  {currentUser && (
                    <>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => handleDownloadResource(dataset)}>
                          {isOwner ? 'Tải xuống (Free)' : `Tải xuống (${dataset.price} Pts)`}
                        </button>
                        <TradePostContactButton tradePost={dataset} currentUser={currentUser} onActionDone={handleFetchOffers} />
                      </div>
                      <TradePostActions tradePost={dataset} currentUser={currentUser} onActionDone={handleFetchOffers} />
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

