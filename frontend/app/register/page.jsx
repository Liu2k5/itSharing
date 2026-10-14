'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import authApi from '@/src/api/auth';
import banksApi from '@/src/api/banks';
import Link from 'next/link';
import Logo from '../Logo';
import PasswordInput from '../PasswordInput';
import ThemeToggle from '../ThemeToggle';

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullname, setFullname] = useState('');
  const [email, setEmail] = useState('');
  const [banks, setBanks] = useState([]);
  const [loadingBanks, setLoadingBanks] = useState(true);
  const [bankBin, setBankBin] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);
  // Đếm ngược (giây) sau khi đăng ký thành công: chờ đọc thông báo rồi mới cho sang trang đăng nhập
  const [countdown, setCountdown] = useState(null);
  // Trạng thái tải logo ngân hàng (fallback sang chữ viết tắt nếu CDN lỗi)
  const [logoOk, setLogoOk] = useState(true);

  useEffect(() => {
    banksApi.getBanks()
      .then(res => setBanks(Array.isArray(res.data) ? res.data : []))
      .catch(() => setBanks([]))
      .finally(() => setLoadingBanks(false));
  }, []);

  // Đếm ngược từng giây; hết giờ thì mở khoá nút tới trang đăng nhập
  useEffect(() => {
    if (countdown == null || countdown <= 0) return;
    const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const selectedBank = banks.find(b => b.bin === bankBin);
  const bankInitials = (selectedBank?.shortName || selectedBank?.code || '?')
    .replace(/[^0-9A-Za-z]/g, '')
    .slice(0, 4)
    .toUpperCase();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!username.trim()) {
      setError('Tên đăng nhập không được để trống');
      return;
    }
    if (username.length < 3) {
      setError('Tên đăng nhập phải có ít nhất 3 ký tự');
      return;
    }
    if (!password) {
      setError('Mật khẩu không được để trống');
      return;
    }
    if (password.length < 8) {
      setError('Mật khẩu phải có ít nhất 8 ký tự');
      return;
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp');
      return;
    }
    if (!fullname.trim()) {
      setError('Họ tên không được để trống');
      return;
    }
    if (!email.trim()) {
      setError('Email không được để trống');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Email không hợp lệ');
      return;
    }
    if (!bankBin) {
      setError('Vui lòng chọn ngân hàng');
      return;
    }
    if (!accountNumber.trim()) {
      setError('Vui lòng nhập số tài khoản ngân hàng');
      return;
    }
    if (!/^[0-9A-Za-z]{8,20}$/.test(accountNumber.trim())) {
      setError('Số tài khoản phải gồm 8–20 ký tự (chỉ chữ số và chữ cái A-Z)');
      return;
    }

    setLoading(true);
    setError('');
    setSuccessMessage('');
    try {
      const response = await authApi.register(username, password, fullname, email, bankBin, accountNumber.trim().toUpperCase());
      setSuccessMessage(response?.data?.message || 'Đăng ký thành công. Vui lòng kiểm tra email để kích hoạt tài khoản.');
      setCountdown(5); // cho người dùng đọc thông báo trước khi được sang trang đăng nhập
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || 'Đăng ký thất bại';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '12px 16px', borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)',
    color: 'var(--text-primary)', fontSize: '0.95rem', outline: 'none',
  };
  const labelStyle = {
    display: 'block', fontSize: '0.85rem', fontWeight: 600,
    color: 'var(--text-secondary)', marginBottom: '8px',
  };
  // Dấu hoa thị đánh dấu trường bắt buộc
  const requiredMarkStyle = {
    color: '#f87171', fontWeight: 700, marginLeft: '4px',
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      {/* Nút đổi giao diện: trang này không có AppShell nên dùng biến thể nổi */}
      <ThemeToggle fixed />
      <div className="glass-panel fade-in" style={{ width: '100%', maxWidth: '520px', padding: '40px 36px' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <Logo width={200} height={58} style={{ margin: '0 auto 16px', display: 'flex' }} />
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Tham gia <span className="gradient-text">ITSharing</span></h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '6px' }}>Tạo tài khoản để kết nối và chia sẻ</p>
        </div>

        {error && <div style={{ background: 'rgba(244,63,94,0.12)', border: '1px solid rgba(244,63,94,0.3)', borderRadius: 'var(--radius-sm)', padding: '12px 16px', marginBottom: '20px', color: '#fca5a5', fontSize: '0.85rem', textAlign: 'center' }}>{error}</div>}
        {successMessage && (
          <div style={{ background: 'var(--success-glow)', border: '1px solid rgba(34,197,94,0.35)', borderRadius: 'var(--radius-sm)', padding: '12px 16px', marginBottom: '20px', color: '#86efac', fontSize: '0.85rem', textAlign: 'center' }}>
            {successMessage}
            {countdown != null && countdown > 0 && (
              <div style={{ marginTop: '6px', color: 'var(--text-secondary)' }}>
                Vui lòng đọc thông báo trên — nút tới trang đăng nhập sẽ mở sau {countdown}s…
              </div>
            )}
          </div>
        )}

        {!successMessage ? (
          <form onSubmit={handleRegister}>
            <div style={{ marginBottom: '18px' }}><label style={labelStyle} htmlFor="register-username">Tên đăng nhập <span style={requiredMarkStyle} aria-hidden="true">*</span></label><input id="register-username" type="text" value={username} onChange={(e) => setUsername(e.target.value)} style={inputStyle} placeholder="Nhập tên đăng nhập..." disabled={loading} /></div>
            <div style={{ marginBottom: '18px' }}><label style={labelStyle} htmlFor="register-fullname">Họ tên <span style={requiredMarkStyle} aria-hidden="true">*</span></label><input id="register-fullname" type="text" value={fullname} onChange={(e) => setFullname(e.target.value)} style={inputStyle} placeholder="Nhập họ tên đầy đủ..." disabled={loading} /></div>
            <div style={{ marginBottom: '18px' }}><label style={labelStyle} htmlFor="register-email">Email <span style={requiredMarkStyle} aria-hidden="true">*</span></label><input id="register-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} style={inputStyle} placeholder="example@example.com" disabled={loading} /></div>
            <div style={{ marginBottom: '18px' }}><label style={labelStyle} htmlFor="register-password">Mật khẩu <span style={requiredMarkStyle} aria-hidden="true">*</span></label><PasswordInput id="register-password" value={password} onChange={(e) => setPassword(e.target.value)} inputStyle={inputStyle} placeholder="Nhập mật khẩu..." autoComplete="new-password" disabled={loading} /><p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '6px' }}>Tối thiểu 8 ký tự</p></div>
            <div style={{ marginBottom: '18px' }}><label style={labelStyle} htmlFor="register-confirm-password">Xác nhận mật khẩu <span style={requiredMarkStyle} aria-hidden="true">*</span></label><PasswordInput id="register-confirm-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} inputStyle={inputStyle} placeholder="Nhập lại mật khẩu..." autoComplete="new-password" disabled={loading} /></div>
            <div style={{ marginBottom: '18px' }}>
              <label style={labelStyle} htmlFor="register-bank">Ngân hàng <span style={requiredMarkStyle} aria-hidden="true">*</span></label>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                {/* Logo ngân hàng: ảnh CDN VietQR, fallback chữ viết tắt khi không tải được */}
                <div style={{ width: '42px', height: '42px', flexShrink: 0, borderRadius: '8px', background: '#fff', padding: '4px', border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                  {selectedBank?.logo && logoOk ? (
                    <img
                      src={selectedBank.logo}
                      alt={selectedBank.shortName || bankBin}
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                      onError={() => setLogoOk(false)}
                    />
                  ) : (
                    <span style={{ fontWeight: 700, fontSize: '0.7rem', color: '#0f172a', textAlign: 'center', lineHeight: 1.1 }}>
                      {selectedBank ? bankInitials : '🏦'}
                    </span>
                  )}
                </div>
                <select id="register-bank" value={bankBin} onChange={(e) => { setBankBin(e.target.value); setLogoOk(true); }} style={{ ...inputStyle, flex: 1 }} disabled={loading || loadingBanks}>
                  <option value="">{loadingBanks ? 'Đang tải danh sách ngân hàng…' : '— Chọn ngân hàng —'}</option>
                  {banks.map(b => <option key={b.bin} value={b.bin}>{b.shortName} ({b.name})</option>)}
                </select>
              </div>
            </div>
            <div style={{ marginBottom: '18px' }}>
              <label style={labelStyle} htmlFor="register-account">Số tài khoản ngân hàng <span style={requiredMarkStyle} aria-hidden="true">*</span></label>
              <input id="register-account" type="text" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value.replace(/\s+/g, ''))} style={inputStyle} placeholder="Nhập số tài khoản (8–20 chữ số)" disabled={loading} />
              <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '6px' }}>Dùng để nhận thanh toán khi có giao dịch hoàn thành.</p>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', margin: '0 0 12px' }}>
              <span style={{ color: '#f87171', fontWeight: 700 }}>*</span> Trường bắt buộc
            </p>
            <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: '14px', fontSize: '1rem', fontWeight: 700 }}>{loading ? 'Đang đăng ký...' : 'Đăng ký'}</button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => router.push('/login')}
            disabled={countdown != null && countdown > 0}
            className="btn btn-primary"
            style={{
              width: '100%', padding: '14px', fontSize: '1rem',
              // Trong lúc đếm ngược: làm mờ nút để thấy rõ là chưa bấm được
              ...(countdown != null && countdown > 0 ? { opacity: 0.6, cursor: 'not-allowed' } : {}),
            }}
          >
            {countdown != null && countdown > 0 ? `Đợi ${countdown}s để đọc thông báo…` : 'Đến trang đăng nhập'}
          </button>
        )}

        {!successMessage && <div style={{ textAlign: 'center', marginTop: '24px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Đã có tài khoản? <Link href="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Đăng nhập ngay</Link></div>}
      </div>
    </div>
  );
}
