'use client';

import React, { useState, useEffect } from 'react';
import AppShell, { useAppShell } from '../AppShell';
import { budgetHistoryApi } from '../../src/api';

export default function BudgetPage() {
  return (
    <AppShell>
      <BudgetView />
    </AppShell>
  );
}

function BudgetView() {
  const { currentUser } = useAppShell();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

  const fetchHistory = (all) => {
    setLoading(true);
    const req = all ? budgetHistoryApi.getAll() : budgetHistoryApi.getMine();
    req
      .then(res => setEntries(res.data || []))
      .catch(err => console.error('Lỗi khi tải lịch sử điểm:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchHistory(showAll); }, [showAll]);

  const isAdmin = currentUser?.roles?.includes('ADMIN') || currentUser?.roles?.includes('MODERATOR');

  const income = entries.filter(e => (e.amount || 0) > 0).reduce((s, e) => s + e.amount, 0);
  const expense = entries.filter(e => (e.amount || 0) < 0).reduce((s, e) => s + Math.abs(e.amount), 0);

  const formatTime = (iso) => {
    if (!iso) return '';
    return new Date(iso).toLocaleString('vi-VN');
  };

  return (
    <div style={{ padding: '30px', maxWidth: '800px', margin: '0 auto' }}>
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <h1 style={{ fontSize: '1.5rem', margin: 0 }}>💰 Lịch sử điểm (BUDGET)</h1>
          {isAdmin && (
            <button className={`btn btn-sm ${showAll ? 'btn-primary' : 'btn-outline'}`} onClick={() => setShowAll(!showAll)}>
              {showAll ? 'Xem của tôi' : 'Xem tất cả'}
            </button>
          )}
        </div>
        <div style={{ display: 'flex', gap: '24px', marginTop: '16px', flexWrap: 'wrap' }}>
          <div style={{ fontSize: '0.9rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Số dư hiện tại: </span>
            <strong style={{ color: 'var(--primary)' }}>{currentUser?.budget ?? 0} Pts</strong>
          </div>
          <div style={{ fontSize: '0.9rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Tổng nhận: </span>
            <strong style={{ color: '#22c55e' }}>+{income} Pts</strong>
          </div>
          <div style={{ fontSize: '0.9rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Tổng chi: </span>
            <strong style={{ color: '#ef4444' }}>-{expense} Pts</strong>
          </div>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '24px' }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Đang tải...</div>
        ) : entries.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Chưa có giao dịch nào.</div>
        ) : (
          <div>
            {entries.map((e) => (
              <div key={e.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', padding: '12px 8px', borderBottom: '1px solid var(--border-subtle)', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>{e.reason || 'Giao dịch'}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {showAll && e.username ? `@${e.username} · ` : ''}{formatTime(e.createdAt)}
                  </div>
                </div>
                <span style={{ fontSize: '1rem', fontWeight: 'bold', color: (e.amount || 0) >= 0 ? '#22c55e' : '#ef4444' }}>
                  {(e.amount || 0) >= 0 ? `+${e.amount}` : e.amount} Pts
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
