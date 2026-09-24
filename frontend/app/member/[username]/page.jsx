'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import AppShell, { useAppShell } from '../../AppShell';
import { userProfileApi } from '../../../src/api';
import { avatarSrc, bannerSrc, handleAvatarError } from '../../../src/imageUrls';
import { Stars } from '../../StarRating';
import MemberReviews from '../MemberReviews';

export default function MemberProfilePage() {
  return (
    <AppShell>
      <MemberProfileInner />
    </AppShell>
  );
}

function MemberProfileInner() {
  const { currentUser, loadingUser } = useAppShell();
  const params = useParams();
  const username = params.username;

  return <MemberProfileView username={username} currentUser={currentUser} loadingUser={loadingUser} />;
}

function MemberProfileView({ username, currentUser, loadingUser }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // Tăng lên mỗi khi có đánh giá mới → nạp lại hồ sơ để phần thống kê điểm khớp với danh sách
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!username) return;
    setLoading(true);
    setError(null);
    userProfileApi.getMemberProfile(username)
      .then(res => setProfile(res.data))
      .catch(err => {
        if (err.response?.status === 404) {
          setError('Không tìm thấy thành viên này.');
        } else {
          setError('Lỗi khi tải thông tin: ' + (err.response?.data?.message || err.message));
        }
      })
      .finally(() => setLoading(false));
  }, [username, reloadKey]);

  const levelLabel = (lv) => {
    const labels = ['', 'Cơ bản', 'Sơ cấp', 'Trung cấp', 'Cao cấp', 'Chuyên gia'];
    return labels[lv] || lv;
  };

  return (
    <div className="fade-in" style={{ padding: '30px', maxWidth: '800px', margin: '0 auto' }}>
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh', color: 'var(--text-secondary)' }}>
          <div className="gradient-text" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Đang tải thông tin...</div>
        </div>
      ) : error ? (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>😕</div>
          <h2 style={{ margin: '0 0 8px 0', color: 'var(--text-primary)' }}>Không tìm thấy</h2>
          <p style={{ color: 'var(--text-secondary)' }}>{error}</p>
        </div>
      ) : !profile ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)' }}>
          Không tìm thấy thành viên này.
        </div>
      ) : (
        <>
          {/* Profile Header */}
          <div className="glass-panel" 
          style={{ padding: '32px', textAlign: 'center', marginBottom: '24px',
              backgroundImage: `url(${bannerSrc(profile.username, !!profile.banner?.id)})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
           }}
          >
            <img
              src={avatarSrc(profile.username, !!profile.avatar?.id)}
              alt={profile.fullname}
              style={{
                width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover',
                border: '3px solid var(--primary)', boxShadow: '0 0 30px var(--primary-glow)',
                marginBottom: '16px',
              }}
              onError={handleAvatarError}
            />
            <h1 style={{ margin: '0', fontSize: '1.6rem' }}>{profile.fullname}</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', margin: '4px 0 0 0' }}>@{profile.username}</p>

            {/* Reputation Stats */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '32px', marginTop: '20px' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--primary)' }}>
                  {profile.totalRating != null ? profile.totalRating.toFixed(1) : '—'}
                </div>
                <div style={{ marginTop: '2px' }}>
                  <Stars value={profile.totalRating || 0} size={14} />
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Đánh giá{profile.reviewCount ? ` (${profile.reviewCount} lượt)` : ''}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--success)' }}>
                  {profile.completedTasks ?? '—'}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Việc hoàn thành</div>
              </div>
            </div>
          </div>

          {/* Skills */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>⚡</span> Kỹ năng
            </h3>

            {!profile.skills || profile.skills.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '20px' }}>
                Thành viên này chưa có kỹ năng nào.
              </p>
            ) : (
              <div style={{ display: 'grid', gap: '12px' }}>
                {profile.skills.map((skill, idx) => (
                  <div key={skill.skillId || idx} style={{
                    display: 'flex', alignItems: 'center', gap: '14px',
                    padding: '14px 16px', borderRadius: '12px',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--border-subtle)',
                  }}>
                    <div style={{
                      width: '42px', height: '42px', borderRadius: '10px',
                      background: 'linear-gradient(135deg, var(--primary), #7c3aed)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: '#fff', fontWeight: 'bold', fontSize: '1.1rem', flexShrink: 0,
                    }}>
                      {skill.skillName?.charAt(0) || '?'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: '600', fontSize: '0.95rem' }}>{skill.skillName}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          {levelLabel(skill.level)} (Cấp {skill.level}/5)
                        </span>
                        <span style={{
                          width: '80px', height: '6px', borderRadius: '3px',
                          background: 'rgba(255,255,255,0.08)', display: 'inline-block', overflow: 'hidden',
                        }}>
                          <span style={{
                            display: 'block', height: '100%',
                            width: `${(skill.level || 0) * 20}%`,
                            borderRadius: '3px',
                            background: 'linear-gradient(90deg, var(--primary), #7c3aed)',
                          }}></span>
                        </span>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          {skill.yearOfExperience} năm kinh nghiệm
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Đánh giá & nhận xét của thành viên này */}
          <MemberReviews
            username={profile.username}
            currentUser={currentUser}
            targetIsStaff={Array.isArray(profile.roles) && (profile.roles.includes('ADMIN') || profile.roles.includes('MODERATOR'))}
            onChanged={() => setReloadKey(key => key + 1)}
          />
        </>
      )}
    </div>
  );
}
