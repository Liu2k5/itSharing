'use client';

import { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { authApi } from '../../src/api';
import Logo from '../Logo';
import PasswordInput from '../PasswordInput';

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>Đang tải…</div>}>
      <ResetPasswordInner />
    </Suspense>
  );
}

/** Đánh giá độ mạnh mật khẩu (0–4) để gợi ý cho người dùng. */
function passwordScore(pwd) {
  if (!pwd) return 0;
  let score = 0;
  if (pwd.length >= 8) score++;
  if (pwd.length >= 12) score++;
  if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) score++;
  if (/\d/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  return Math.min(4, score);
}

const SCORE_META = [
  { label: 'Rất yếu', color: '#ef4444' },
  { label: 'Yếu', color: '#f97316' },
  { label: 'Trung bình', color: '#f59e0b' },
  { label: 'Mạnh', color: '#22c55e' },
  { label: 'Rất mạnh', color: '#10b981' },
];

function ResetPasswordInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(null);

  // Sau khi đặt lại thành công: đếm ngược rồi chuyển sang trang đăng nhập.
  useEffect(() => {
    if (countdown == null) return;
    if (countdown <= 0) {
      router.push('/login');
      return;
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, router]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');

    if (!token) {
      setError('Liên kết đặt lại mật khẩu không hợp lệ (thiếu token).');
      return;
    }
    if (password.length < 8) {
      setError('Mật khẩu mới phải có ít nhất 8 ký tự.');
      return;
    }
    if (password.length > 100) {
      setError('Mật khẩu mới tối đa 100 ký tự.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.resetPassword(token, password);
      setMessage(res.data?.message || 'Đặt lại mật khẩu thành công. Bạn có thể đăng nhập lại.');
      setPassword('');
      setConfirmPassword('');
      setCountdown(5);
    } catch (err) {
      const msg = err.response?.data?.message
        || err.response?.data?.error
        || 'Không thể đặt lại mật khẩu. Liên kết có thể đã hết hạn.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '12px 16px', borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)',
    color: 'var(--text-primary)', fontSize: '0.95rem', outline: 'none',
  };

  const score = passwordScore(password);
  const scoreMeta = SCORE_META[score];
  const notFoundToken = !token;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div className="glass-panel fade-in" style={{ width: '100%', maxWidth: '440px', padding: '40px 36px' }}>
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <Logo width={200} height={58} style={{ margin: '0 auto 16px', display: 'flex' }} />
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>
            Đặt lại <span className="gradient-text">mật khẩu</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '6px', lineHeight: 1.5 }}>
            Nhập mật khẩu mới cho tài khoản của bạn.
          </p>
        </div>

        {error && (
          <div role="alert" style={{ background: 'rgba(244,63,94,0.12)', border: '1px solid rgba(244,63,94,0.3)', borderRadius: 'var(--radius-sm)', padding: '12px 16px', marginBottom: '20px', color: '#fca5a5', fontSize: '0.85rem', textAlign: 'center' }}>
            {error}
          </div>
        )}
        {message && (
          <div role="status" style={{ background: 'var(--success-glow)', border: '1px solid rgba(34,197,94,0.35)', borderRadius: 'var(--radius-sm)', padding: '12px 16px', marginBottom: '20px', color: '#86efac', fontSize: '0.85rem', textAlign: 'center' }}>
            {message}
            {countdown != null && countdown > 0 && (
              <div style={{ marginTop: '6px', color: 'var(--text-secondary)' }}>
                Đang chuyển tới trang đăng nhập sau {countdown}s…
              </div>
            )}
          </div>
        )}

        {notFoundToken && !message ? (
          <div style={{ textAlign: 'center' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
              Liên kết bạn mở không chứa token đặt lại mật khẩu. Hãy yêu cầu một liên kết mới.
            </p>
            <Link href="/forgot-password" className="btn btn-primary" style={{ display: 'inline-block', marginTop: '20px', padding: '12px 20px', textDecoration: 'none' }}>
              Yêu cầu liên kết mới
            </Link>
          </div>
        ) : (
          !message && (
            <form onSubmit={handleSubmit}>
              <label htmlFor="reset-password" style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
                Mật khẩu mới
              </label>
              <PasswordInput
                id="reset-password"
                required
                minLength={8}
                maxLength={100}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ít nhất 8 ký tự"
                disabled={loading}
                autoComplete="new-password"
                inputStyle={inputStyle}
              />

              {/* Thanh độ mạnh mật khẩu */}
              {password && (
                <div style={{ marginTop: '8px' }}>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    {[0, 1, 2, 3].map(i => (
                      <div key={i} style={{
                        flex: 1, height: '4px', borderRadius: '2px',
                        background: i < score ? scoreMeta.color : 'rgba(255,255,255,0.1)',
                        transition: 'background 0.2s',
                      }} />
                    ))}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: scoreMeta.color, marginTop: '4px' }}>
                    Độ mạnh: {scoreMeta.label}
                  </div>
                </div>
              )}

              <label htmlFor="reset-password-confirm" style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', margin: '18px 0 8px' }}>
                Xác nhận mật khẩu mới
              </label>
              <PasswordInput
                id="reset-password-confirm"
                required
                minLength={8}
                maxLength={100}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu mới"
                disabled={loading}
                autoComplete="new-password"
                inputStyle={{
                  ...inputStyle,
                  borderColor: confirmPassword && confirmPassword !== password ? 'rgba(244,63,94,0.6)' : 'var(--border-subtle)',
                }}
              />
              {confirmPassword && confirmPassword !== password && (
                <div style={{ fontSize: '0.75rem', color: '#fca5a5', marginTop: '6px' }}>
                  Mật khẩu xác nhận không khớp.
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !token}
                className="btn btn-primary"
                style={{ width: '100%', padding: '14px', marginTop: '22px', fontSize: '1rem', fontWeight: 700 }}
              >
                {loading ? 'Đang xử lý...' : 'Đặt lại mật khẩu'}
              </button>
            </form>
          )
        )}

        <div style={{ textAlign: 'center', marginTop: '24px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          <Link href="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Quay lại đăng nhập</Link>
          {' · '}
          <Link href="/forgot-password" style={{ color: 'var(--primary)', fontWeight: 600 }}>Quên mật khẩu?</Link>
        </div>
      </div>
    </div>
  );
}
