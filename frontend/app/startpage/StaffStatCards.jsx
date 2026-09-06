'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { dashboardStatsApi } from '../../src/api';

/**
 * 4 thẻ số liệu thống kê thật cho trang chủ Moderator/Admin.
 * pendingReportHref: nếu truyền, thẻ "Báo cáo chờ xử lý" trở thành link tới đó.
 */
export default function StaffStatCards({ pendingReportHref }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    dashboardStatsApi.get()
      .then(res => setStats(res.data))
      .catch(() => setStats(null));
  }, []);

  const cards = [
    {
      key: 'users',
      label: 'Tổng Người Dùng',
      value: stats?.totalUsers,
      color: '#06b6d4',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
      ),
      glow: 'var(--primary-glow)',
    },
    {
      key: 'tradePosts',
      label: 'Bài Đăng Trao Đổi',
      value: stats?.totalTradePosts,
      color: '#10b981',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
      ),
      glow: 'var(--success-glow)',
    },
    {
      key: 'pendingReports',
      label: 'Báo Cáo Chờ Xử Lý',
      value: stats?.pendingReports,
      color: '#ef4444',
      alert: (stats?.pendingReports || 0) > 0,
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line></svg>
      ),
      glow: 'var(--error-glow)',
    },
    {
      key: 'activeSurveys',
      label: 'Khảo Sát Đang Chạy',
      value: stats?.activeSurveys,
      color: '#f59e0b',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
      ),
      glow: 'var(--warning-glow)',
    },
  ];

  return (
    <div className="grid-4" style={{ marginBottom: '30px' }}>
      {cards.map((card) => {
        const isPendingLink = card.key === 'pendingReports' && pendingReportHref;
        const inner = (
          <div
            className="glass-panel stat-card"
            style={{
              padding: '24px',
              transition: 'var(--transition-normal)',
              position: 'relative',
              overflow: 'hidden',
              border: card.alert ? `1px solid ${card.color}` : undefined,
              height: '100%',
              cursor: isPendingLink ? 'pointer' : 'default',
              ...(isPendingLink ? { color: 'inherit', textDecoration: 'none', display: 'block' } : {}),
            }}
          >
            {card.alert && (
              <div style={{
                position: 'absolute', top: '10px', right: '10px',
                width: '10px', height: '10px', borderRadius: '50%',
                background: card.color, boxShadow: `0 0 10px ${card.color}`,
              }}></div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <span style={{ color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.95rem' }}>{card.label}</span>
              <span style={{ color: card.color, background: card.glow || 'rgba(255,255,255,0.04)', padding: '6px', borderRadius: '8px', display: 'inline-flex' }}>
                {card.icon}
              </span>
            </div>
            <h2 style={{ fontSize: '2rem', fontWeight: '800', color: card.alert ? card.color : 'var(--text-primary)' }}>
              {card.value === undefined || card.value === null ? '—' : Number(card.value).toLocaleString('vi-VN')}
            </h2>
            {isPendingLink && (
              <div style={{ fontSize: '0.8rem', color: 'var(--primary)', marginTop: '6px' }}>→ Xử lý ngay</div>
            )}
          </div>
        );
        return isPendingLink ? (
          <Link key={card.key} href={pendingReportHref} style={{ textDecoration: 'none' }}>{inner}</Link>
        ) : (
          <div key={card.key} style={{ display: 'flex' }}>{inner}</div>
        );
      })}
    </div>
  );
}
