'use client';

import React, { useState } from 'react';
import AppShell, { useAppShell } from '../../AppShell';
import TradePostForm from '../TradePostForm';
import MyPosts from '../MyPosts';
import SearchBox, { useDebounced } from '../../SearchBox';
import TradePostActions from '../TradePostActions';
import SurveyResultButton from '../SurveyResultButton';
import RelatedProject from '../RelatedProject';
import { TradePostLoadMore, useTradePostPagination } from '../TradePostPagination';
import TradePostSkills from '../TradePostSkills';
import OwnerName from '../OwnerName';
import PostImage from '../PostImage';
import SkillPriorityHint from '../SkillPriorityHint';

function getSurveyUrl(value) {
  if (!value || typeof value !== 'string') return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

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
  const [keyword, setKeyword] = useState('');
  const searchQuery = useDebounced(keyword, 350);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showOfferForm, setShowOfferForm] = useState(false);
  const limitedContentLength = 100; // Limit content preview length

  const surveyRequestsState = useTradePostPagination('request', 'survey', { q: searchQuery });
  const surveyOffersState = useTradePostPagination('offer', 'survey', { q: searchQuery });
  const surveyRequests = surveyRequestsState.items;
  const surveyOffers = surveyOffersState.items;
  const [completedSurveyIds] = useState(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = window.localStorage.getItem('completed_surveys');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const handleFetchSurveyRequests = surveyRequestsState.refresh;
  const handleFetchOffers = surveyOffersState.refresh;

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
          <p style={{ color: 'var(--text-secondary)' }}>Thực hiện khảo sát để nhận thù lao hoặc thuê cộng đồng điền khảo sát của bạn.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          {activeSubTab !== 'mine' && currentUser?.permissions?.includes('TRADE_POST_CREATE') && (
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
          <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Yêu cầu cộng đồng điền khảo sát</h2>
          <TradePostForm
            tradeType="SURVEY"
            postType="REQUEST"
            currentUser={currentUser}
            addNotification={addNotification}
            onDone={() => { setShowRequestForm(false); handleFetchSurveyRequests(); }}
            onCancel={() => setShowRequestForm(false)}
          />
        </div>
      )}

      {/* Form Đăng tin Cung cấp */}
      {showOfferForm && activeSubTab === 'Offers' && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '30px', animation: 'slideUp 0.3s ease' }}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Đăng tin cung cấp dịch vụ / panel khảo sát</h2>
          <TradePostForm
            tradeType="SURVEY"
            postType="OFFER"
            currentUser={currentUser}
            addNotification={addNotification}
            onDone={() => { setShowOfferForm(false); handleFetchOffers(); }}
            onCancel={() => setShowOfferForm(false)}
          />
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
        <SearchBox value={keyword} onChange={setKeyword} placeholder="Tìm bài khảo sát..." />
      </div>

      <SkillPriorityHint currentUser={currentUser} show={activeSubTab !== 'mine'} />

      {/* Sub-tab view render */}
      {activeSubTab === 'mine' ? (
        <MyPosts tradeType="SURVEY" currentUser={currentUser} />
      ) : activeSubTab === 'requests' ? (
        <div>
          <div className="trade-post-grid">
            {surveyRequests.map((survey) => {
              const isOwner = survey.username === currentUser.username;
              const isFilled = completedSurveyIds.includes(survey.id);
              const progressPercent = Math.min(100, Math.round(((survey.applicationCount || 0) / (survey.applicationLimit || 1)) * 100));
              const parsedTime = survey.minutes || 5;
              const surveyUrl = getSurveyUrl(survey.url);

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
                    <span style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--primary)' }}>+{survey.price}đ</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>⏱ {parsedTime} phút</span>
                  </div>
                  <TradePostSkills skills={survey.skillName} />

                  {/* 3. Owner */}
                  <div style={{ marginBottom: '8px', fontSize: '0.8rem' }}>
                    <OwnerName username={survey.username} fullName={survey.userFullName}
                      currentUser={currentUser} loadingUser={loadingUser} />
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

                  {/* Ảnh minh họa (chỉ hiện khi bài đăng có ảnh) */}
                  <PostImage tradePost={survey} height={150} />

                  {/* 4. Project Info */}
                  <RelatedProject tradePost={survey} expandable />

                  {/* 5. Content */}
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px', lineHeight: '1.5', flex: 1 }}>{survey.content.slice(0, limitedContentLength)}...</div>

                  {surveyUrl && (
                    <a
                      href={surveyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary"
                      style={{ alignSelf: 'flex-start', marginBottom: '12px', textDecoration: 'none' }}
                    >
                      ↗ Mở khảo sát
                    </a>
                  )}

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
                      <TradePostActions tradePost={survey} tradeId={survey.myTradeId} currentUser={currentUser} onActionDone={handleFetchSurveyRequests} />
                    )}

                    {/* Nút tới trang kết quả khảo sát — CHỈ chủ bài khảo sát (SURVEY + REQUEST) thấy được */}
                    <SurveyResultButton
                      tradePost={survey}
                      currentUser={currentUser}
                      isOwner={isOwner}
                      style={{ marginTop: '10px' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <TradePostLoadMore loading={surveyRequestsState.loading} hasMore={surveyRequestsState.hasMore} onLoadMore={surveyRequestsState.loadMore} />
        </div>
      ) : (
        <>
        <div className="trade-post-grid">
          {surveyOffers.map((prov) => {
            return (
              <div key={prov.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', minHeight: '280px' }}>
                {/* 1. Badges */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                  <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>Cung cấp</span>
                  <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>Khảo sát</span>
                </div>

                {/* 2. Price + Deadline */}
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--primary)' }}>{prov.price}đ</span>
                </div>
                <TradePostSkills skills={prov.skillName} />

                {/* 3. Owner */}
                <div style={{ marginBottom: '8px', fontSize: '0.8rem' }}>
                  <OwnerName username={prov.username} fullName={prov.userFullName}
                    currentUser={currentUser} loadingUser={loadingUser} />
                </div>

                {/* 4. Title */}
                <h3 style={{ fontSize: '1.15rem', marginBottom: '8px', lineHeight: '1.3' }}>
                  {currentUser && !loadingUser ? (
                    <a href={`/trade-post/detail?id=${prov.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>{prov.title}</a>
                  ) : (
                    <span>{prov.title}</span>
                  )}
                </h3>

                {/* Ảnh minh họa (chỉ hiện khi bài đăng có ảnh) */}
                <PostImage tradePost={prov} height={150} />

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
                    <TradePostActions tradePost={prov} tradeId={prov.myTradeId} currentUser={currentUser} onActionDone={handleFetchOffers} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <TradePostLoadMore loading={surveyOffersState.loading} hasMore={surveyOffersState.hasMore} onLoadMore={surveyOffersState.loadMore} />
        </>
      )}

    </div>
  );
}

