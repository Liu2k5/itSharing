'use client';

export default function TradePostSkills({ skills }) {
  const skillNames = (skills || []).filter(Boolean);

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
      {skillNames.length > 0 ? skillNames.map((skill, index) => (
        <span
          key={`${skill}-${index}`}
          className="badge badge-secondary"
          style={{ fontSize: '0.68rem' }}
        >
          {skill}
        </span>
      )) : (
        <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
          Chưa chọn kỹ năng
        </span>
      )}
    </div>
  );
}
