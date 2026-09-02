'use client';

import { useState } from 'react';
import Link from 'next/link';
import { authApi } from '../../src/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const response = await authApi.forgotPassword(email.trim());
      setMessage(response.data?.message || 'Vui lòng kiểm tra email để đặt lại mật khẩu.');
    } catch (err) {
      setError(err.response?.data?.error || 'Không thể gửi email đặt lại mật khẩu.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '12px 16px', borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)',
    color: 'var(--text-primary)', fontSize: '0.95rem', outline: 'none',
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div className="glass-panel fade-in" style={{ width: '100%', maxWidth: '420px', padding: '40px 36px' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--primary)', boxShadow: '0 0 20px var(--primary)', margin: '0 auto 16px' }} />
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Quên <span className="gradient-text">mật khẩu?</span></h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '6px', lineHeight: 1.5 }}>Nhập email đã đăng ký để nhận liên kết đặt lại mật khẩu.</p>
        </div>

        {error && <div role="alert" style={{ background: 'rgba(244,63,94,0.12)', border: '1px solid rgba(244,63,94,0.3)', borderRadius: 'var(--radius-sm)', padding: '12px 16px', marginBottom: '20px', color: '#fca5a5', fontSize: '0.85rem', textAlign: 'center' }}>{error}</div>}
        {message && <div role="status" style={{ background: 'var(--success-glow)', border: '1px solid rgba(34,197,94,0.35)', borderRadius: 'var(--radius-sm)', padding: '12px 16px', marginBottom: '20px', color: '#86efac', fontSize: '0.85rem', textAlign: 'center' }}>{message}</div>}

        {!message && (
          <form onSubmit={handleSubmit}>
            <label htmlFor="forgot-email" style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>Email</label>
            <input id="forgot-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="example@example.com" disabled={loading} style={inputStyle} />
            <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: '14px', marginTop: '24px', fontSize: '1rem', fontWeight: 700 }}>{loading ? 'Đang gửi...' : 'Gửi liên kết đặt lại'}</button>
          </form>
        )}

        <div style={{ textAlign: 'center', marginTop: '24px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          <Link href="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Quay lại đăng nhập</Link>
        </div>
      </div>
    </div>
  );
}
