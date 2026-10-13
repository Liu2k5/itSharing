'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { publicStatsApi } from '../../src/api';

/**
 * 4 ô số liệu ở ĐẦU trang giới thiệu (khách chưa đăng nhập vẫn xem được).
 * Dữ liệu lấy từ API công khai GET /api/public-stats; chưa tải xong thì hiển thị "—".
 */
const STAT_CARDS = [
    { key: 'members', icon: '👥', label: 'Thành viên', field: 'totalMembers', color: '#06b6d4' },
    { key: 'requests', icon: '📋', label: 'Bài yêu cầu', field: 'totalRequests', color: '#6366f1' },
    { key: 'offers', icon: '🤝', label: 'Bài cung cấp dịch vụ', field: 'totalOffers', color: '#10b981' },
    { key: 'completed', icon: '✅', label: 'Giao dịch hoàn thành', field: 'completedTrades', color: '#f59e0b' },
];

function Introduction() {
  const router = useRouter();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    publicStatsApi.get()
      .then(res => setStats(res.data))
      .catch(() => setStats(null));
  }, []);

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
                    <span className="badge badge-primary" style={{ marginBottom: '20px', fontSize: '0.9rem' }}>🚀 Nền tảng chia sẻ nguồn lực IT số hai</span>
                    <h1 style={{ fontSize: '3.5rem', fontWeight: '800', marginBottom: '20px', lineHeight: '1.2' }}>
                        Kết nối. Chia sẻ. <span className="gradient-text">Kiến tạo tương lai.</span>
                    </h1>
                    <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', marginBottom: '40px', lineHeight: '1.6' }}>
                        ITSharing là cộng đồng kết nối các nhà phát triển, sinh viên và chuyên gia IT. Cùng nhau trao đổi dữ liệu, làm khảo sát nhận thưởng, và tìm kiếm cơ hội hợp tác dự án ngay hôm nay!
                    </p>
                    <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button className="btn btn-primary" style={{ padding: '12px 32px', fontSize: '1.1rem' }} onClick={() => router.push('/register')}>
                            Tham gia ngay
                        </button>
                        <button className="btn btn-outline" style={{ padding: '12px 32px', fontSize: '1.1rem' }} onClick={() => router.push('/login')}>
                            Đăng nhập
                        </button>
                    </div>

                    {/* Số liệu thống kê công khai — hiển thị ngay đầu trang giới thiệu */}
                    <div className="grid-4" style={{ marginTop: '48px' }}>
                        {STAT_CARDS.map((card) => (
                            <div key={card.key} className="glass-panel" style={{ padding: '18px 14px' }}>
                                <div style={{ fontSize: '1.5rem', lineHeight: 1 }}>{card.icon}</div>
                                <div style={{ fontSize: '1.9rem', fontWeight: 800, lineHeight: 1.2, marginTop: '6px', color: card.color }}>
                                    {stats?.[card.field] == null ? '—' : Number(stats[card.field]).toLocaleString('vi-VN')}
                                </div>
                                <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px' }}>{card.label}</div>
                            </div>
                        ))}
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
                        desc="Tạo khảo sát để thu thập dữ liệu cho đồ án hoặc nhận thù lao bằng cách giúp đỡ người khác."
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

            {/* Chức năng chi tiết Section */}
            <div style={{ padding: '60px 30px', maxWidth: '1200px', margin: '0 auto' }}>
                <div style={{ textAlign: 'center', marginBottom: '50px' }}>
                    <h2 style={{ fontSize: '2.5rem', fontWeight: '700' }}>🧭 Các mục chức năng</h2>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '10px' }}>Tìm hiểu từng khu vực của nền tảng để sử dụng hiệu quả nhất.</p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '900px', margin: '0 auto' }}>
                    <FeatureRow
                        icon="📋"
                        title="Khảo sát"
                        desc="Tạo và tham gia các khảo sát nghiên cứu. Người tạo khảo sát thu thập dữ liệu phục vụ đồ án, luận văn; người tham gia được thanh toán qua chuyển khoản ngân hàng (QR) sau khi hoàn thành."
                        color="#06b6d4"
                    />
                    <FeatureRow
                        icon="🗃️"
                        title="Tài nguyên"
                        desc="Nơi chia sẻ, mua bán và trao đổi các tập dữ liệu, tài liệu học tập, bộ dataset, API mocks. Bạn có thể đăng tải tài nguyên của mình hoặc tải xuống tài nguyên của người khác."
                        color="#10b981"
                    />
                    <FeatureRow
                        icon="🛠️"
                        title="Hỗ trợ"
                        desc="Đăng bài cần sự trợ giúp kỹ thuật (sửa lỗi, cài đặt môi trường, review code...) hoặc nhận các công việc ngắn hạn được thanh toán qua chuyển khoản."
                        color="#6366f1"
                    />
                    <FeatureRow
                        icon="💬"
                        title="Tư vấn"
                        desc="Trao đổi kiến thức chuyên môn một-một. Đặt lịch tư vấn về định hướng nghề nghiệp, kiến trúc hệ thống, công nghệ mới... giữa người cần tư vấn và chuyên gia."
                        color="#a855f7"
                    />
                    <FeatureRow
                        icon="🤝"
                        title="Hợp tác"
                        desc="Tìm kiếm đối tác để cùng thực hiện dự án, phân chia công việc và cùng nhau phát triển. Phù hợp cho việc thành lập nhóm làm đồ án, startup hoặc sản phẩm mã nguồn mở."
                        color="#f59e0b"
                    />
                    <FeatureRow
                        icon="💭"
                        title="Diễn đàn"
                        desc="Không gian thảo luận mở cho toàn cộng đồng: hỏi đáp lỗi code, chia sẻ kinh nghiệm, review công ty, cập nhật công nghệ mới. Mỗi bài đăng có thể gắn nhiều lĩnh vực."
                        color="#ec4899"
                    />
                    <FeatureRow
                        icon="✉️"
                        title="Trò chuyện"
                        desc="Hộp thư riêng tư giữa các thành viên, dùng để trao đổi chi tiết khi ứng tuyển, thương lượng giá cả hoặc thảo luận về một giao dịch đang diễn ra."
                        color="#8b5cf6"
                    />
                    <FeatureRow
                        icon="📁"
                        title="Dự án"
                        desc="Quản lý các dự án bạn đang tham gia: danh sách thành viên, phân công nhiệm vụ, theo dõi tiến độ và lưu trữ tài liệu liên quan."
                        color="#3b82f6"
                    />
                </div>
            </div>

            {/* Loại bài đăng trao đổi dịch vụ Section */}
            <div style={{ padding: '60px 30px', background: 'linear-gradient(180deg, transparent 0%, rgba(22,30,56,0.4) 100%)' }}>
                <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                    <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                        <h2 style={{ fontSize: '2.5rem', fontWeight: '700' }}>🔄 Các loại bài đăng trao đổi dịch vụ</h2>
                        <p style={{ color: 'var(--text-secondary)', marginTop: '10px' }}>Hệ thống trao đổi dịch vụ vận hành theo quy trình rõ ràng, thanh toán qua chuyển khoản ngân hàng (VietQR).</p>
                    </div>

                    <div className="glass-panel" style={{ padding: '30px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                            <TradeTypeRow
                                icon="📊"
                                title="Khảo sát (Survey)"
                                desc="Đăng khảo sát hoặc tham gia trả lời. Người trả lời hoàn thành sẽ được thanh toán từ người đăng sau khi nghiệm thu."
                            />
                            <TradeTypeRow
                                icon="📦"
                                title="Trao đổi tài nguyên (Resource)"
                                desc="Đăng tải hoặc tải xuống tài nguyên số. Người tải xuống thanh toán cho người sở hữu tài nguyên qua chuyển khoản QR."
                            />
                            <TradeTypeRow
                                icon="🧩"
                                title="Hỗ trợ (Support)"
                                desc="Nhận hoặc cung cấp trợ giúp kỹ thuật. Công việc được chia thành các nhiệm vụ (task) nhỏ, hoàn thành và được duyệt mới được thanh toán."
                            />
                            <TradeTypeRow
                                icon="🎓"
                                title="Tư vấn (Consultation)"
                                desc="Mua bán thời gian tư vấn chuyên môn. Cuộc tư vấn diễn ra qua hội thoại, thanh toán sau khi hoàn tất buổi tư vấn."
                            />
                            <TradeTypeRow
                                icon="🚀"
                                title="Hợp tác (Collaboration)"
                                desc="Cùng nhau thực hiện dự án chung. Hai bên thống nhất phân chia công việc, kết quả được nghiệm thu theo nhiệm vụ đã thống nhất."
                            />
                        </div>
                    </div>

                    <div className="glass-panel" style={{ padding: '24px 30px', marginTop: '20px' }}>
                        <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                            <div style={{ fontSize: '2rem' }}>⚖️</div>
                            <div>
                                <div style={{ fontWeight: 700, fontSize: '1.05rem', marginBottom: '6px' }}>Quy trình giao dịch</div>
                                <div style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: '1.7' }}>
                                    Đăng bài → Người khác gửi ứng tuyển → Chủ bài duyệt và tạo giao dịch → Thực hiện công việc theo các bước
                                    (nộp nhiệm vụ / bằng chứng) → Chủ bài nghiệm thu → Hoàn tất và thanh toán.
                                    <br />Khi giao dịch hoàn tất, hệ thống sinh mã QR để bên trả tiền chuyển khoản trực tiếp tới tài khoản ngân hàng của người nhận; thanh toán được xác nhận khi có biến động số dư (callback VietQR).
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Nội quy Section */}
            <div style={{ padding: '60px 30px', maxWidth: '1000px', margin: '0 auto' }}>
                <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                    <h2 style={{ fontSize: '2.5rem', fontWeight: '700' }}>📜 Nội quy cộng đồng</h2>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '10px' }}>Hãy đọc kỹ và tuân thủ để xây dựng một cộng đồng lành mạnh, công bằng.</p>
                </div>

                <div className="glass-panel" style={{ padding: '30px 40px' }}>
                    <RuleItem
                        number="01"
                        title="Tôn trọng và lịch sự"
                        desc="Giữ thái độ tôn trọng, không xúc phạm, công kích cá nhân hoặc phân biệt đối xử dưới mọi hình thức trong bài đăng, bình luận và hội thoại."
                        danger={false}
                    />
                    <RuleItem
                        number="02"
                        title="Nghiêm cấm sao chép ý tưởng trái phép"
                        desc="Không được sao chép, sử dụng ý tưởng, giải pháp hoặc nội dung của bên kia trong giao dịch nếu chưa được sự cho phép bằng văn bản hoặc thỏa thuận rõ ràng. Vi phạm sẽ bị xử lý theo mức độ nghiêm trọng, bao gồm khóa tài khoản."
                        danger={true}
                    />
                    <RuleItem
                        number="03"
                        title="Trung thực trong giao dịch"
                        desc="Cung cấp thông tin chính xác về sản phẩm, dịch vụ và năng lực của mình. Không gian lận thanh toán, tạo tài khoản ảo hoặc lừa đảo người khác."
                        danger={false}
                    />
                    <RuleItem
                        number="04"
                        title="Bảo vệ quyền sở hữu trí tuệ"
                        desc="Chỉ đăng tải tài nguyên, mã nguồn và tài liệu mà bạn có quyền sử dụng. Tôn trọng bản quyền, giấy phép (license) và quyền tác giả của người khác."
                        danger={false}
                    />
                    <RuleItem
                        number="05"
                        title="Hoàn thành cam kết đúng hạn"
                        desc="Thực hiện đúng các nhiệm vụ đã cam kết trong giao dịch đúng thời hạn. Trường hợp bất khả kháng cần thông báo sớm và thống nhất với đối tác."
                        danger={false}
                    />
                    <RuleItem
                        number="06"
                        title="Không spam và quảng cáo trái phép"
                        desc="Không đăng nội dung trùng lặp, spam hoặc quảng cáo không liên quan. Nội dung vi phạm sẽ bị gỡ bỏ và tài khoản có thể bị cảnh cáo."
                        danger={false}
                    />
                    <RuleItem
                        number="07"
                        title="Bảo mật thông tin"
                        desc="Không chia sẻ thông tin cá nhân, mật khẩu hoặc dữ liệu nhạy cảm của người khác. Tuyệt đối không được tiết lộ dữ liệu khảo sát hoặc tài nguyên đã tải xuống ra ngoài."
                        danger={false}
                    />
                    <RuleItem
                        number="08"
                        title="Xử lý vi phạm"
                        desc="Các vi phạm nội quy sẽ được Ban quản trị xem xét và xử lý: cảnh cáo, gỡ bài, tạm khóa hoặc khóa vĩnh viễn tài khoản tùy theo mức độ."
                        danger={false}
                    />
                </div>
            </div>

            {/* CTA Footer */}
            <div style={{ padding: '70px 30px', textAlign: 'center', background: 'linear-gradient(135deg, rgba(14,19,38,0.95) 0%, rgba(22,30,56,0.9) 100%)', borderTop: '1px solid var(--border-subtle)' }}>
                <h2 style={{ fontSize: '2.2rem', fontWeight: '700', marginBottom: '16px' }}>
                    Sẵn sàng bắt đầu? <span className="gradient-text">Tham gia ITSharing.</span>
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '30px', fontSize: '1.05rem' }}>
                    Tạo tài khoản miễn phí và bắt đầu kết nối, chia sẻ và kiến tạo ngay hôm nay.
                </p>
                <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
                    <button className="btn btn-primary" style={{ padding: '12px 32px', fontSize: '1.05rem' }} onClick={() => router.push('/register')}>
                        Tạo tài khoản
                    </button>
                    <button className="btn btn-outline" style={{ padding: '12px 32px', fontSize: '1.05rem' }} onClick={() => router.push('/login')}>
                        Đăng nhập
                    </button>
                </div>
            </div>
        </div>
    );
}

function FeatureRow({ icon, title, desc, color }) {
    return (
        <div className="glass-panel" style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', padding: '18px 22px' }}>
            <div style={{
                width: '44px', height: '44px', borderRadius: '12px', background: `${color}20`, color: color,
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', flexShrink: 0,
            }}>{icon}</div>
            <div>
                <div style={{ fontWeight: 700, fontSize: '1.02rem', marginBottom: '4px' }}>{title}</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: '1.6' }}>{desc}</div>
            </div>
        </div>
    );
}

function TradeTypeRow({ icon, title, desc }) {
    return (
        <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', paddingBottom: '18px', borderBottom: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: '1.6rem', flexShrink: 0 }}>{icon}</div>
            <div>
                <div style={{ fontWeight: 700, marginBottom: '3px' }}>{title}</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: '1.6' }}>{desc}</div>
            </div>
        </div>
    );
}

function RuleItem({ number, title, desc, danger }) {
    return (
        <div style={{ display: 'flex', gap: '18px', alignItems: 'flex-start', padding: '16px 0', borderBottom: '1px solid var(--border-subtle)' }}>
            <div style={{
                width: '44px', height: '44px', borderRadius: '50%', flexShrink: 0,
                background: danger ? 'rgba(239,68,68,0.12)' : 'rgba(59,130,246,0.1)',
                color: danger ? '#ef4444' : 'var(--primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: '0.95rem',
            }}>{number}</div>
            <div>
                <div style={{ fontWeight: 700, marginBottom: '4px', color: danger ? '#ef4444' : 'var(--text-primary)' }}>
                    {danger && '🚫 '}{title}
                </div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: '1.6' }}>{desc}</div>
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