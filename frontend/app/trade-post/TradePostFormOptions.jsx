'use client';

import React, { useState, useEffect } from 'react';
import { categorySkillsApi, projectsApi } from '../../src/api';

/**
 * Component hiển thị skill checkboxes + project dropdown + project task dropdown
 * Dùng trong form tạo trade post.
 */
export default function TradePostFormOptions({ selectedSkillIds, onSkillChange, selectedProjectId, onProjectChange, selectedProjectTaskId, onProjectTaskChange }) {
  const [skills, setSkills] = useState([]);
  const [projects, setProjects] = useState([]);
  const [projectTasks, setProjectTasks] = useState([]);

  useEffect(() => {
    categorySkillsApi.getSkills()
      .then(res => setSkills(res.data || []))
      .catch(err => console.error('Lỗi tải skills:', err));
    projectsApi.getAll()
      .then(res => setProjects(res.data || []))
      .catch(err => console.error('Lỗi tải projects:', err));
  }, []);

  // Load danh sách công việc của project khi đổi project
  useEffect(() => {
    let cancelled = false;
    if (!selectedProjectId) {
      // Reset lựa chọn task khi chưa chọn project (gọi bất đồng bộ để tránh setState đồng bộ trong effect)
      Promise.resolve().then(() => {
        if (!cancelled) {
          setProjectTasks([]);
          if (onProjectTaskChange) onProjectTaskChange(null);
        }
      });
      return () => { cancelled = true; };
    }
    projectsApi.getTasks(selectedProjectId)
      .then(res => { if (!cancelled) setProjectTasks(res.data || []); })
      .catch(err => {
        console.error('Lỗi tải project tasks:', err);
        if (!cancelled) setProjectTasks([]);
      });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProjectId]);

  const toggleSkill = (skillId) => {
    const current = selectedSkillIds || [];
    const updated = current.includes(skillId)
      ? current.filter(id => id !== skillId)
      : [...current, skillId];
    onSkillChange(updated);
  };

  return (
    <div style={{
      marginTop: '16px',
      padding: '18px',
      borderRadius: '16px',
      border: '1px solid var(--border-subtle)',
      background: 'rgba(255,255,255,0.02)',
      display: 'grid',
      gap: '18px'
    }}>
      <div>
        <div style={{
          fontSize: '0.72rem',
          fontWeight: 700,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--text-muted)',
          marginBottom: '10px'
        }}>
          Kỹ năng & liên kết
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {skills.map(skill => {
            const checked = (selectedSkillIds || []).includes(skill.id);
            return (
              <label key={skill.id} style={{
                display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '0.85rem',
                padding: '8px 12px', borderRadius: '999px',
                border: `1px solid ${checked ? 'var(--primary)' : 'var(--border-subtle)'}`,
                background: checked ? 'var(--primary-glow)' : 'rgba(255,255,255,0.02)',
                color: checked ? 'var(--primary)' : 'var(--text-secondary)',
                transition: 'all 0.2s', userSelect: 'none',
                boxShadow: checked ? '0 0 0 1px rgba(124, 92, 255, 0.2)' : 'none'
              }}>
                <input type="checkbox" checked={checked} onChange={() => toggleSkill(skill.id)}
                  style={{ display: 'none' }} />
                {skill.name}
              </label>
            );
          })}
          {skills.length === 0 && (
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Đang tải kỹ năng...</span>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: '600' }}>
            Dự án liên quan (không bắt buộc)
          </label>
          <select
            style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
            value={selectedProjectId || ''}
            onChange={e => onProjectChange(e.target.value ? parseInt(e.target.value) : null)}
          >
            <option value="">-- Chưa chọn dự án --</option>
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.name} ({p.type})</option>
            ))}
          </select>
        </div>

        {selectedProjectId && (
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: '600' }}>
              Công việc dự án
            </label>
            <select
              style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
              value={selectedProjectTaskId || ''}
              onChange={e => onProjectTaskChange(e.target.value ? parseInt(e.target.value) : null)}
            >
              <option value="">-- Chọn công việc --</option>
              {projectTasks.map(t => (
                <option key={t.id} value={t.id}>{t.title} ({t.statusString || t.status || 'Chưa có trạng thái'})</option>
              ))}
            </select>
            {projectTasks.length === 0 && (
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Dự án này chưa có công việc nào.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
