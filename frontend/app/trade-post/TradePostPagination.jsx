'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { tradePostsApi } from '../../src/api';

const PAGE_SIZE = 12;

export function useTradePostPagination(postType, tradeType, opts = {}) {
  const { q = '' } = opts;
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  const fetchPage = useCallback(async (pageNumber, replace = false) => {
    setLoading(true);
    try {
      const response = await tradePostsApi.getByType(postType, tradeType, pageNumber, PAGE_SIZE, q);
      const pageData = response.data || {};
      const nextItems = pageData.content || [];
      setItems(previous => replace ? nextItems : [...previous, ...nextItems]);
      setPage(pageNumber);
      setHasMore(!pageData.last);
    } finally {
      setLoading(false);
    }
  }, [postType, tradeType, q]);

  useEffect(() => {
    // Initial data is synchronized with the API when the category changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchPage(0, true).catch(() => {
      setItems([]);
      setHasMore(false);
    });
  }, [fetchPage]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      fetchPage(page + 1).catch(() => setHasMore(false));
    }
  }, [fetchPage, hasMore, loading, page]);

  const refresh = useCallback(() => fetchPage(0, true), [fetchPage]);

  return { items, loading, hasMore, loadMore, refresh };
}

export function TradePostLoadMore({ loading, hasMore, onLoadMore }) {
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
    <div ref={sentinelRef} style={{ minHeight: '32px', padding: '12px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
      {loading ? 'Đang tải thêm bài đăng...' : hasMore ? '' : 'Đã hiển thị tất cả bài đăng.'}
    </div>
  );
}
