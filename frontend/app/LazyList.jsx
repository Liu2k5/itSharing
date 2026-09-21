'use client';

import React, { useEffect, useRef, useState } from 'react';

/**
 * LazyList — tải dần danh sách (lazy loading / infinite scroll) ở phía client.
 *
 * `useLazyList(items, pageSize)` chỉ trả về `pageSize` phần tử đầu tiên và tăng dần
 * mỗi lần gọi `loadMore()`. Cách này giữ DOM nhẹ (không render hàng trăm thẻ cùng lúc)
 * và cho cảm giác "tải thêm khi cuộn" giống các trang danh sách bài đăng.
 *
 * LƯU Ý: hook KHÔNG tự reset khi `items` thay đổi (tránh setState trong useEffect).
 * Khi đổi bộ lọc / từ khoá tìm kiếm, gọi `reset()` ngay trong handler.
 *
 * @param {Array}  items    danh sách đầy đủ (đã lọc)
 * @param {number} pageSize số phần tử hiển thị mỗi lượt
 */
export function useLazyList(items, pageSize = 6) {
  const [count, setCount] = useState(pageSize);
  const list = Array.isArray(items) ? items : [];

  // Nếu danh sách ngắn hơn số đang hiển thị (vừa lọc/xoá) thì tự kẹp lại cho hợp lệ.
  const safeCount = Math.min(Math.max(count, pageSize), Math.max(list.length, pageSize));
  const visibleItems = list.slice(0, safeCount);
  const hasMore = safeCount < list.length;

  return {
    visibleItems,
    pageSize,
    total: list.length,
    shown: visibleItems.length,
    hasMore,
    loadMore: () => setCount(c => c + pageSize),
    reset: () => setCount(pageSize),
  };
}

/**
 * Sentinel cuối danh sách: tự gọi `onLoadMore` khi người dùng cuộn tới (IntersectionObserver).
 *
 * Props:
 *   loading    - bool   đang tải lượt tiếp theo
 *   hasMore    - bool   còn dữ liệu để tải
 *   onLoadMore - func   tải thêm
 *   itemLabel  - string danh từ số nhiều hiển thị ở dòng "Đã hiển thị tất cả ..."
 *   loadedLabel- string (tuỳ chọn) dòng thống kê "Đang hiển thị x/y ..."
 *   shown, total - số (tuỳ chọn) để hiển thị dòng thống kê
 */
export default function LazyLoadMore({
  loading,
  hasMore,
  onLoadMore,
  itemLabel = 'mục',
  shown,
  total,
}) {
  const sentinelRef = useRef(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore) return undefined;

    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) onLoadMore();
    }, { rootMargin: '240px' });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, onLoadMore]);

  return (
    <div style={{ marginTop: '16px', textAlign: 'center' }}>
      <div ref={sentinelRef} style={{ minHeight: '28px', padding: '8px', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
        {loading
          ? `Đang tải thêm ${itemLabel}...`
          : hasMore
            ? 'Cuộn xuống để tải thêm'
            : `Đã hiển thị tất cả ${total ?? ''} ${itemLabel}.`.replace('  ', ' ')}
      </div>
      {hasMore && (
        <button type="button" className="btn btn-sm btn-outline" onClick={onLoadMore} disabled={loading}>
          {loading ? '⏳ Đang tải...' : '⬇ Tải thêm'}
        </button>
      )}
      {typeof shown === 'number' && typeof total === 'number' && total > 0 && (
        <div style={{ marginTop: '8px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          Đang hiển thị {shown}/{total} {itemLabel}
        </div>
      )}
    </div>
  );
}
