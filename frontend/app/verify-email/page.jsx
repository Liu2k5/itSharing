'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import authApi from '@/src/api/auth';
import Logo from '../Logo';

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>Đang tải…</div>}>
      <VerifyEmailInner />
    </Suspense>
  );
}

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('Đang xác thực tài khoản...');

  useEffect(() => {
    const token = searchParams.get('token');

    if (!token) {
      setStatus('error');
      setMessage('Liên kết xác thực không hợp lệ. Vui lòng kiểm tra lại email.');
      return;
    }

    authApi.verifyEmail(token)
      .then((res) => {
        setStatus('success');
        setMessage(res.data?.message || 'Xác thực email thành công.');
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.response?.data?.error || 'Xác thực email thất bại hoặc token đã hết hạn.');
      });
  }, [searchParams]);

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      background: 'linear-gradient(135deg, #0f172a, #111827)',
      color: '#fff',
    }}>
      <div style={{
        width: '100%',
        maxWidth: '540px',
        padding: '32px',
        borderRadius: '20px',
        background: 'rgba(15, 23, 42, 0.8)',
        border: '1px solid rgba(148, 163, 184, 0.2)',
        boxShadow: '0 20px 50px rgba(0,0,0,0.25)',
        textAlign: 'center',
      }}>
        <Logo width={200} height={58} style={{ margin: '0 auto 20px', display: 'flex' }} />
        <h1 style={{ fontSize: '2rem', marginBottom: '16px' }}>
          {status === 'success' ? 'Xác thực thành công' : status === 'error' ? 'Xác thực thất bại' : 'Đang xác thực'}
        </h1>        <p style={{ fontSize: '1rem', lineHeight: 1.7, color: '#cbd5e1' }}>{message}</p>

        <button
          onClick={() => router.push('/login')}
          style={{
            marginTop: '28px',
            padding: '12px 22px',
            borderRadius: '10px',
            border: 'none',
            background: '#3b82f6',
            color: '#fff',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Đến trang đăng nhập
        </button>
      </div>
    </div>
  );
}