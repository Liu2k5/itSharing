'use client';

import React, { useState } from 'react';
import AppShell, { useAppShell } from '../../AppShell';
import TradePostForm from '../TradePostForm';
import MyPosts from '../MyPosts';
import SearchBox, { useDebounced } from '../../SearchBox';
import TradePostActions from '../TradePostActions';
import RelatedProject from '../RelatedProject';
import { TradePostLoadMore, useTradePostPagination } from '../TradePostPagination';
import TradePostSkills from '../TradePostSkills';
import OwnerName from '../OwnerName';
import PostImage from '../PostImage';
import SkillPriorityHint from '../SkillPriorityHint';

export default function CollaborationPage() {
  return (
    <AppShell>
      <CollaborationInner />
    </AppShell>
  );
}

function CollaborationInner() {
  const { currentUser, addNotification, loadingUser } = useAppShell();
  return <CollaborationView currentUser={currentUser} addNotification={addNotification} loadingUser={loadingUser} />;
}

function CollaborationView({ currentUser, addNotification, loadingUser }) {
  const [activeSubTab, setActiveSubTab] = useState('requests'); // requests, Offers
  const [keyword, setKeyword] = useState('');
  const searchQuery = useDebounced(keyword, 350);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showOfferForm, setShowOfferForm] = useState(false);
  const limitedContentLength = 100; // Limit content preview length


  const collaborationRequestsState = useTradePostPagination('request', 'collaboration', { q: searchQuery });
  const collaborationOffersState = useTradePostPagination('offer', 'collaboration', { q: searchQuery });
  const collaborationRequests = collaborationRequestsState.items;
  const collaborationOffers = collaborationOffersState.items;
  const handleFetchRequests = collaborationRequestsState.refresh;
  const handleFetchOffers = collaborationOffersState.refresh;

  if (loadingUser) {
    return (
      <div className="collaboration-view fade-in" style={{ padding: '30px' }}>
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)' }}>
          <div className="gradient-text" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Đang tải thông tin người dùng...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="collaboration-view fade-in" style={{ padding: '30px' }}>
      
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>Hợp Tác Phát Triển (COLLABORATION)</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Tìm kiếm đối tác đồng hành phát triển dự án hoặc đăng hồ sơ cá nhân sẵn sàng bắt tay hợp tác xây dựng sản phẩm.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          {
          activeSubTab !== 'mine' && currentUser?.permissions?.includes('TRADE_POST_CREATE') && (
            activeSubTab === 'requests' ? (
              <button className="btn btn-primary" onClick={() => setShowRequestForm(!showRequestForm)}>
                {showRequestForm ? 'Đóng Form' : 'Tìm đối tác mới'}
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
          <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Đăng tin tuyển đối tác làm chung dự án (Ký quỹ thưởng mốc)</h2>
          <TradePostForm
            tradeType="COLLABORATION"
            postType="REQUEST"
            currentUser={currentUser}
            addNotification={addNotification}
            onDone={() => { setShowRequestForm(false); handleFetchRequests(); }}
            onCancel={() => setShowRequestForm(false)}
          />
        </div>
      )}

      {/* Form Đăng tin Cung cấp */}
      {showOfferForm && activeSubTab === 'Offers' && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '30px', animation: 'slideUp 0.3s ease' }}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Đăng hồ sơ sẵn sàng cộng tác (Tìm team)</h2>
          <TradePostForm
            tradeType="COLLABORATION"
            postType="OFFER"
            currentUser={currentUser}
            addNotification={addNotification}
            onDone={() => { setShowOfferForm(false); handleFetchOffers(); }}
            onCancel={() => setShowOfferForm(false)}
          />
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
          Dự án tìm đối tác ({collaborationRequests.length})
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
          Nhân sự tìm Team ({collaborationOffers.length})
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
        <SearchBox value={keyword} onChange={setKeyword} placeholder="Tìm bài hợp tác..." />
      </div>

      <SkillPriorityHint currentUser={currentUser} show={activeSubTab !== 'mine'} />

      {/* Rendering contents */}
      {activeSubTab === 'mine' ? (
        <MyPosts tradeType="COLLABORATION" currentUser={currentUser} />
      ) : activeSubTab === 'requests' ? (
        <>
        <div className="trade-post-grid">
          {collaborationRequests.map((req) => {
            return (
              <div key={req.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', minHeight: '280px' }}>
                {/* 1. Badges */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                  <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>Yêu cầu</span>
                  <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>Cộng tác</span>
                </div>

                {/* 2. Price */}
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--primary)' }}>{req.price}đ</span>
                </div>
                <TradePostSkills skills={req.skillName} />

                {/* 3. Owner */}
                <div style={{ marginBottom: '8px', fontSize: '0.8rem' }}>
                  <OwnerName username={req.username} fullName={req.userFullName}
                    currentUser={currentUser} loadingUser={loadingUser} />
                </div>

                {/* 4. Title */}
                <h3 style={{ fontSize: '1.15rem', marginBottom: '8px', lineHeight: '1.3' }}>
                  {currentUser && !loadingUser ? (
                    <a href={`/trade-post/detail?id=${req.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>{req.title}</a>
                  ) : (
                    <span>{req.title}</span>
                  )}
                </h3>

                {/* Ảnh minh họa (chỉ hiện khi bài đăng có ảnh) */}
                <PostImage tradePost={req} height={150} />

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
                  {currentUser && 
                  (currentUser.permissions.includes('APPLICATION') || 
                  currentUser.permissions.includes('TASK') || 
                  currentUser.permissions.includes('EVIDENCE')) && (
                    <TradePostActions tradePost={req} tradeId={req.myTradeId} currentUser={currentUser} onActionDone={handleFetchRequests} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <TradePostLoadMore loading={collaborationRequestsState.loading} hasMore={collaborationRequestsState.hasMore} onLoadMore={collaborationRequestsState.loadMore} />
        </>
      ) : (
        <>
        <div className="trade-post-grid">
          {collaborationOffers.map((dev) => {
            return (
              <div key={dev.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', minHeight: '280px' }}>
                {/* 1. Badges */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                  <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>Cung cấp</span>
                  <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>Cộng tác</span>
                </div>

                {/* 2. Price + Skills */}
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--primary)' }}>{dev.price}đ</span>
                </div>
                <TradePostSkills skills={dev.skillName} />

                {/* 3. Owner */}
                <div style={{ marginBottom: '8px', fontSize: '0.8rem' }}>
                  <OwnerName username={dev.username} fullName={dev.userFullName}
                    currentUser={currentUser} loadingUser={loadingUser} />
                </div>

                {/* 4. Title */}
                <h3 style={{ fontSize: '1.15rem', marginBottom: '8px', lineHeight: '1.3' }}>
                  {currentUser && !loadingUser ? (
                    <a href={`/trade-post/detail?id=${dev.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>{dev.title}</a>
                  ) : (
                    <span>{dev.title}</span>
                  )}
                </h3>

                {/* Ảnh minh họa (chỉ hiện khi bài đăng có ảnh) */}
                <PostImage tradePost={dev} height={150} />

                {/* 4. Project Info */}
                <RelatedProject tradePost={dev} expandable />

                {/* 5. Content */}
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px', lineHeight: '1.5', flex: 1 }}>{dev.content.slice(0, limitedContentLength)}...</div>

                {/* 6. Footer */}
                <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '12px', marginTop: 'auto' }}>
                  {/* Progress bar */}
                  <div style={{ marginBottom: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                      <span>Đã hợp tác</span>
                      <span>{dev.applicationCount || 0} / {dev.applicationLimit}</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${Math.min(100, Math.round(((dev.applicationCount || 0) / dev.applicationLimit) * 100))}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)', borderRadius: '3px' }}></div>
                    </div>
                  </div>

                  {/* Action buttons row */}
                  {currentUser && (
                    <TradePostActions tradePost={dev} tradeId={dev.myTradeId} currentUser={currentUser} onActionDone={handleFetchOffers} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <TradePostLoadMore loading={collaborationOffersState.loading} hasMore={collaborationOffersState.hasMore} onLoadMore={collaborationOffersState.loadMore} />
        </>
      )}

    </div>
  );
}

