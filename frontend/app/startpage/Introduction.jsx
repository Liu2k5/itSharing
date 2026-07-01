'use client';

import React from 'react';
import { useRouter } from 'next/navigation';

function Introduction() {
  const router = useRouter();
    return (
        <div className="introduction-view fade-in" style={{ padding: '0', minHeight: '100vh' }}>

            {/* Hero Section */}
            <div style={{
                padding: '80px 30px',
                textAlign: 'center',
                background: 'linear-gradient(135deg, rgba(14, 19, 38, 0.95) 0%, rgba(22, 30, 56, 0.9) 100%)',
                borderBottom: '1px solid var(--border-subtle)',
                position: 'relative',
                overflow: 'hidden'
            }}>
                {/* Glow Effects */}
                <div style={{ position: 'absolute', top: '-100px', left: '-100px', width: '400px', height: '400px', background: 'var(--primary-glow)', borderRadius: '50%', filter: 'blur(100px)', zIndex: 0 }}></div>
                <div style={{ position: 'absolute', bottom: '-100px', right: '-100px', width: '300px', height: '300px', background: 'var(--secondary-glow)', borderRadius: '50%', filter: 'blur(80px)', zIndex: 0 }}></div>

                <div style={{ position: 'relative', zIndex: 1, maxWidth: '800px', margin: '0 auto' }}>
                    <span className="badge badge-primary" style={{ marginBottom: '20px', fontSize: '0.9rem' }}>🚀 Nền tảng chia sẻ tài nguyên IT số 1</span>
                    <h1 style={{ fontSize: '3.5rem', fontWeight: '800', marginBottom: '20px', lineHeight: '1.2' }}>
                        Kết nối. Chia sẻ. <span className="gradient-text">Kiến tạo tương lai.</span>
                    </h1>
                    <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', marginBottom: '40px', lineHeight: '1.6' }}>
                        ITSharing là cộng đồng kết nối các nhà phát triển, sinh viên và chuyên gia IT. Cùng nhau trao đổi dữ liệu, làm khảo sát nhận thưởng, và tìm kiếm cơ hội hợp tác dự án ngay hôm nay!
                    </p>
                    <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
                        <button className="btn btn-primary" style={{ padding: '12px 32px', fontSize: '1.1rem' }} onClick={() => router.push('/register')}>
                            Tham gia ngay
                        </button>
                        <button className="btn btn-outline" style={{ padding: '12px 32px', fontSize: '1.1rem' }} onClick={() => router.push('/login')}>
                            Đăng nhập
                        </button>
                    </div>
                </div>
            </div>

            {/* Features Section */}
            <div style={{ padding: '60px 30px', maxWidth: '1200px', margin: '0 auto' }}>
                <div style={{ textAlign: 'center', marginBottom: '50px' }}>
                    <h2 style={{ fontSize: '2.5rem', fontWeight: '700' }}>Khám phá nền tảng</h2>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '10px' }}>Mọi công cụ bạn cần để phát triển sự nghiệp và dự án IT.</p>
                </div>

                <div className="grid-4">
                    <FeatureCard
                        icon={<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>}
                        title="Khảo sát & Nghiên cứu"
                        desc="Tạo khảo sát để thu thập dữ liệu cho đồ án hoặc kiếm điểm thưởng bằng cách giúp đỡ người khác."
                        color="#06b6d4"
                    />
                    <FeatureCard
                        icon={
                            <>
                                <ellipse cx="12" cy="5" rx="9" ry="3"></ellipse>
                                <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path>
                                <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"></path>
                            </>
                        }
                        title="Kho Dữ liệu (Datasets)"
                        desc="Chia sẻ và tải xuống các tập dữ liệu sạch, API mocks, và tài liệu học tập từ cộng đồng."
                        color="#10b981"
                    />
                    <FeatureCard
                        icon={<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>}
                        title="Tìm Gigs / Dự án"
                        desc="Tìm kiếm freelancer hoặc apply vào các task nhỏ như code Frontend từ mockup."
                        color="#6366f1"
                    />
                    <FeatureCard
                        icon={<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>}
                        title="Forum Thảo luận"
                        desc="Hỏi đáp lỗi code, review công ty, và chia sẻ những kiến thức công nghệ mới nhất."
                        color="#a855f7"
                    />
                </div>
            </div>
        </div>
    );
}

function FeatureCard({ icon, title, desc, color }) {
    return (
        <div className="glass-panel" style={{ padding: '30px', textAlign: 'center', transition: 'transform 0.3s ease' }}>
            <div style={{
                width: '60px', height: '60px', borderRadius: '16px', background: `${color}20`, color: color,
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px'
            }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{icon}</svg>
            </div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '10px' }}>{title}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.5' }}>{desc}</p>
        </div>
    );
}

export default Introduction;