'use client';

import React from 'react';
import AppShell from './AppShell';
import Dashboard from './startpage/Dashboard';

export default function Home() {
  return (
    <AppShell>
      <Dashboard />
    </AppShell>
  );
}