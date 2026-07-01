'use client';

import React from 'react';
import { loadDatabase } from '../src/mockData';
import AppShell from './AppShell';
import Dashboard from './startpage/Dashboard';

export default function Home() {
  const db = typeof window !== 'undefined' ? loadDatabase() : null;

  if (!db) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#060913', color: '#fff' }}>
        <div className="gradient-text" style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Đang tải ITSharing...</div>
      </div>
    );
  }

  return (
    <AppShell>
      <Dashboard db={db} />
    </AppShell>
  );
}