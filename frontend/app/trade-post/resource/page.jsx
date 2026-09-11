'use client';

import React, { useState } from 'react';
import AppShell, { useAppShell } from '../../AppShell';
import { tradePostsApi } from '../../../src/api';
import TradePostForm from '../TradePostForm';
import MyPosts from '../MyPosts';
import SearchBox, { useDebounced } from '../../SearchBox';
import TradePostContactButton from '../TradePostContactButton';
import TradePostActions from '../TradePostActions';
import RelatedProject from '../RelatedProject';
import { TradePostLoadMore, useTradePostPagination } from '../TradePostPagination';
import TradePostSkills from '../TradePostSkills';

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
  const [keyword, setKeyword] = useState('');
  const searchQuery = useDebounced(keyword, 350);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const limitedContentLength = 100; // Limit content preview length


  const resourceRequestsState = useTradePostPagination('request', 'resource', { q: searchQuery });
  const resourceOffersState = useTradePostPagination('offer', 'resource', { q: searchQuery });
  const resourceRequests = resourceRequestsState.items;
  const resourceOffers = resourceOffersState.items;

  const handleFetchRequests = resourceRequestsState.refresh;
  const handleFetchOffers = resourceOffersState.refresh;

  const formatFileSize = (bytes) => {
    if (bytes === null || bytes === undefined) return '';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const handleDownloadResource = async (res) => {
    const isOwner = res.username === currentUser.username;

    const confirmDownload = window.confirm(
      isOwner
        ? `Bạn là tác giả. Tải xuống tài nguyên "${res.title}" miễn phí?`
        : `Tải xuống tài nguyên "${res.title}" sẽ tiêu tốn của bạn ${res.price}đ. Bạn có muốn tiếp tục?`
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
        window.__appPopup('Lỗi khi tải tệp: ' + (err.response?.data?.message || err.message));
      }

      if (!isOwner) {
        addNotification({
          title: "Tải xuống tài nguyên thành công",
          text: `Tải xuống "${res.title}" thành công. -${res.price}đ.`,
          time: "Vừa xong",
          read: false
        });
      }
      handleFetchOffers();
    } catch (err) {
      window.__appPopup("Lỗi khi tải tài nguyên: " + (err.response?.data?.message || err.message));
    };
  };

  const handleApplyRequest = (req) => {
    const fileSubmit = window.confirm(`Bạn muốn nộp tài nguyên để giải quyết yêu cầu "${req.title}"? Tài nguyên của bạn sẽ được tác giả đánh giá trước khi giải ngân ${req.price}đ.`);
    if (!fileSubmit) return;

    tradePostsApi.apply(req.id, {
      supporterUsername: currentUser.username,
      postId: req.id,
      message: "Cung cấp tài nguyên theo yêu cầu"
    })
    .then(() => {
      handleFetchRequests();
      window.__appPopup("Gửi tài nguyên thành công! Tác giả yêu cầu sẽ liên hệ lại với bạn sau khi kiểm tra.", 'success');
    })
    .catch(err => {
      window.__appPopup("Lỗi khi nộp tài nguyên: " + (err.response?.data?.message || err.message));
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
          activeSubTab !== 'mine' && currentUser?.permissions?.includes('TRADE_POST_CREATE') && (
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
          <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Yêu cầu tài nguyên cần mua / cấu trúc dữ liệu mới</h2>
          <TradePostForm
            tradeType="RESOURCE"
            postType="REQUEST"
            currentUser={currentUser}
            addNotification={addNotification}
            onDone={() => { setShowRequestForm(false); handleFetchRequests(); }}
            onCancel={() => setShowRequestForm(false)}
          />
        </div>
      )}

      {/* Form Chia sẻ (Cung cấp - OFFER) */}
      {showUploadForm && activeSubTab === 'Offers' && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '30px', animation: 'slideUp 0.3s ease' }}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Đăng tin chia sẻ tài nguyên có sẵn</h2>
          <TradePostForm
            tradeType="RESOURCE"
            postType="OFFER"
            currentUser={currentUser}
            addNotification={addNotification}
            onDone={() => { setShowUploadForm(false); handleFetchOffers(); }}
            onCancel={() => setShowUploadForm(false)}
          />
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
        <button 
          onClick={() => { setActiveSubTab('mine'); }}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeSubTab === 'mine' ? '2px solid var(--primary)' : '2px solid transparent',
            color: activeSubTab === 'mine' ? 'var(--primary)' : 'var(--text-secondary)',
            padding: '12px 6px',
            fontSize: '1.05rem',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'var(--transition-fast)'
          }}
        >
          Bài của tôi
        </button>
      </div>

      <div style={{ marginBottom: '18px', maxWidth: 560 }}>
        <SearchBox value={keyword} onChange={setKeyword} placeholder="Tìm tài nguyên..." />
      </div>

      {/* Grid rendering based on active sub tab */}
      {activeSubTab === 'mine' ? (
        <MyPosts tradeType="RESOURCE" currentUser={currentUser} />
      ) : activeSubTab === 'requests' ? (
        <>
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
                  <span style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--primary)' }}>+{req.price}đ</span>
                </div>
                <TradePostSkills skills={req.skillName} />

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
                    <TradePostActions tradePost={req} currentUser={currentUser} onActionDone={handleFetchRequests} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <TradePostLoadMore loading={resourceRequestsState.loading} hasMore={resourceRequestsState.hasMore} onLoadMore={resourceRequestsState.loadMore} />
        </>
      ) : (
        <>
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
                  <span style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--primary)' }}>{dataset.price}đ</span>
                  {dataset.resource?.name && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>📦 {dataset.resource.name}</span>}
                  {dataset.resource?.size != null && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>({formatFileSize(dataset.resource.size)})</span>}
                </div>
                <TradePostSkills skills={dataset.skillName} />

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
                        {isOwner ? (
                          <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => handleDownloadResource(dataset)}>
                            Tải xuống (Free)
                          </button>
                        ) : (
                          <a
                            className="btn btn-primary btn-sm"
                            style={{ flex: 1, textDecoration: 'none', textAlign: 'center' }}
                            href={`/trade-post/detail?id=${dataset.id}`}
                          >
                            Giao dịch tài nguyên
                          </a>
                        )}
                        <TradePostContactButton tradePost={dataset} currentUser={currentUser} onActionDone={handleFetchOffers} />
                      </div>
                      <div style={{ marginTop: '6px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {isOwner
                          ? 'Bạn là tác giả — tải trực tiếp để xem lại tệp.'
                          : 'Tệp được chuyển qua luồng giao dịch: ứng tuyển → chủ bài gửi bằng chứng → thanh toán (QR) → nhận tệp.'}
                      </div>
                      <TradePostActions tradePost={dataset} currentUser={currentUser} onActionDone={handleFetchOffers} />
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <TradePostLoadMore loading={resourceOffersState.loading} hasMore={resourceOffersState.hasMore} onLoadMore={resourceOffersState.loadMore} />
        </>
      )}

    </div>
  );
}

