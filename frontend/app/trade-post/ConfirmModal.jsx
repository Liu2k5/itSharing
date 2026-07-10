'use client';

import React, { useState, useCallback, useRef } from 'react';

/**
 * useConfirm — Hook trả về { confirm, ConfirmModal }
 * 
 * Cách dùng:
 *   const { confirm, ConfirmModal } = useConfirm();
 *   const ok = await confirm('Bạn có chắc?');
 *   if (ok) { ... }
 * 
 * Render <ConfirmModal /> một lần trong component cha.
 */
export function useConfirm() {
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState('');
  const resolveRef = useRef(null);

  const confirm = useCallback((msg) => {
    setMessage(msg);
    setShow(true);
    return new Promise((resolve) => {
      resolveRef.current = resolve;
    });
  }, []);

  const handleConfirm = useCallback(() => {
    if (resolveRef.current) resolveRef.current(true);
    setShow(false);
    setMessage('');
    resolveRef.current = null;
  }, []);

  const handleCancel = useCallback(() => {
    if (resolveRef.current) resolveRef.current(false);
    setShow(false);
    setMessage('');
    resolveRef.current = null;
  }, []);

  function ConfirmModal() {
    if (!show) return null;

    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'rgba(0,0,0,0.5)',
          backdropFilter: 'blur(2px)',
        }}
        onClick={handleCancel}
      >
        <div
          className="glass-panel"
          style={{
            padding: '28px 32px',
            minWidth: '360px',
            maxWidth: '480px',
            borderRadius: '12px',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <p style={{ margin: '0 0 20px', fontSize: '1rem', lineHeight: '1.5', color: 'var(--text-primary)' }}>
            {message}
          </p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button
              className="btn btn-sm"
              style={{
                background: 'rgba(255,255,255,0.05)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
                padding: '8px 20px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '0.85rem',
              }}
              onClick={handleCancel}
            >
              Hủy
            </button>
            <button
              className="btn btn-sm btn-primary"
              style={{
                background: 'var(--primary)',
                color: '#000',
                border: 'none',
                padding: '8px 20px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '0.85rem',
                fontWeight: 600,
              }}
              onClick={handleConfirm}
            >
              Xác nhận
            </button>
          </div>
        </div>
      </div>
    );
  }

  return { confirm, ConfirmModal };
}

/**
 * ConfirmModal — Component props-based (dùng trực tiếp, không qua hook).
 * 
 * Props:
 *   show       - boolean
 *   message    - string
 *   onConfirm  - () => void
 *   onCancel   - () => void
 */
export default function ConfirmModal({ show, message, onConfirm, onCancel }) {
  if (!show) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0,0,0,0.5)',
        backdropFilter: 'blur(2px)',
      }}
      onClick={onCancel}
    >
      <div
        className="glass-panel"
        style={{
          padding: '28px 32px',
          minWidth: '360px',
          maxWidth: '480px',
          borderRadius: '12px',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <p style={{ margin: '0 0 20px', fontSize: '1rem', lineHeight: '1.5', color: 'var(--text-primary)' }}>
          {message}
        </p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <button
            className="btn btn-sm"
            style={{
              background: 'rgba(255,255,255,0.05)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
              padding: '8px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '0.85rem',
            }}
            onClick={onCancel}
          >
            Hủy
          </button>
          <button
            className="btn btn-sm btn-primary"
            style={{
              background: 'var(--primary)',
              color: '#000',
              border: 'none',
              padding: '8px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '0.85rem',
              fontWeight: 600,
            }}
            onClick={onConfirm}
          >
            Xác nhận
          </button>
        </div>
      </div>
    </div>
  );
}
