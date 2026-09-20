'use client';

import React, { useMemo, useState } from 'react';

/**
 * Phân trang dùng chung (client-side).
 *
 * `usePagination(items, pageSize)` trả về dữ liệu của TRANG HIỆN TẠI và mọi thông tin
 * cần để vẽ thanh phân trang. Trang luôn được "kẹp" (clamp) trong khoảng hợp lệ nên khi
 * bộ lọc/tìm kiếm làm danh sách ngắn lại thì không bao giờ rơi vào trang trống.
 *
 * LƯU Ý: hook KHÔNG tự reset trang khi `items` thay đổi (tránh setState trong useEffect).
 * Khi cần về trang 1 (ví dụ vừa gõ từ khoá tìm kiếm), gọi `setPage(1)` ngay trong handler.
 *
 * @param {Array} items    danh sách đầy đủ (đã lọc)
 * @param {number} pageSize số phần tử mỗi trang
 */
export function usePagination(items, pageSize = 10) {
  const [page, setPage] = useState(1);
  const list = Array.isArray(items) ? items : [];
  const total = list.length;
  const pageCount = Math.max(1, Math.ceil(total / Math.max(1, pageSize)));
  const safePage = Math.min(Math.max(1, page), pageCount);

  const pageItems = useMemo(
    () => list.slice((safePage - 1) * pageSize, safePage * pageSize),
    [list, safePage, pageSize],
  );

  return {
    page: safePage,
    setPage,
    pageSize,
    pageCount,
    total,
    pageItems,
    from: total === 0 ? 0 : (safePage - 1) * pageSize + 1,
    to: Math.min(safePage * pageSize, total),
  };
}

/** Danh sách số trang cần hiển thị, có dấu "…" khi quá nhiều trang. */
function buildPageList(current, pageCount) {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, i) => i + 1);
  }
  const pages = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(pageCount - 1, current + 1);
  if (start > 2) pages.push('…');
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < pageCount - 1) pages.push('…');
  pages.push(pageCount);
  return pages;
}

/**
 * Thanh phân trang: ‹ Trước · số trang · Sau ›, kèm dòng "Hiển thị a–b / N"
 * và bộ chọn số dòng mỗi trang (nếu truyền `onPageSizeChange`).
 */
export default function Pagination({
  page,
  pageCount,
  total,
  from,
  to,
  onChange,
  pageSize,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50],
  itemLabel = 'mục',
  style,
}) {
  const pages = buildPageList(page, pageCount);
  const btnBase = {
    minWidth: '34px',
    height: '34px',
    padding: '0 10px',
    borderRadius: '8px',
    border: '1px solid var(--border-subtle)',
    background: 'rgba(255,255,255,0.03)',
    color: 'var(--text-primary)',
    fontSize: '0.85rem',
    cursor: 'pointer',
  };

  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      gap: '12px', flexWrap: 'wrap', marginTop: '18px',
      ...(style || {}),
    }}>
      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
        {total === 0
          ? `Không có ${itemLabel} nào.`
          : `Hiển thị ${from}–${to} / ${total} ${itemLabel}`}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        {onPageSizeChange && (
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Số dòng
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              style={{ ...btnBase, padding: '0 6px', height: '30px' }}
            >
              {pageSizeOptions.map(size => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
          </label>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button
            type="button"
            style={{ ...btnBase, opacity: page <= 1 ? 0.45 : 1, cursor: page <= 1 ? 'not-allowed' : 'pointer' }}
            disabled={page <= 1}
            onClick={() => onChange(page - 1)}
            title="Trang trước"
          >
            ‹
          </button>

          {pages.map((p, index) => (
            p === '…' ? (
              <span key={`gap-${index}`} style={{ color: 'var(--text-muted)', padding: '0 2px' }}>…</span>
            ) : (
              <button
                key={p}
                type="button"
                onClick={() => onChange(p)}
                style={{
                  ...btnBase,
                  ...(p === page
                    ? { background: 'var(--primary)', borderColor: 'var(--primary)', color: '#fff', fontWeight: 700 }
                    : {}),
                }}
                aria-current={p === page ? 'page' : undefined}
              >
                {p}
              </button>
            )
          ))}

          <button
            type="button"
            style={{ ...btnBase, opacity: page >= pageCount ? 0.45 : 1, cursor: page >= pageCount ? 'not-allowed' : 'pointer' }}
            disabled={page >= pageCount}
            onClick={() => onChange(page + 1)}
            title="Trang sau"
          >
            ›
          </button>
        </div>
      </div>
    </div>
  );
}
