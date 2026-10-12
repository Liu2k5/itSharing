'use client';

import React from 'react';

/**
 * SurveyResultButton — nút mở trang KẾT QUẢ KHẢO SÁT của bài đăng khảo sát.
 *
 * Đích đến là `tradePost.resultUrl` — link chủ bài nhập ở ô "Link kết quả khảo sát"
 * khi đăng bài (xem `TradePostForm`, cấu hình SURVEY.request.showResultUrl).
 *
 * CHỈ hiển thị khi thoả CẢ BA điều kiện:
 *   1. người đang xem là CHỦ bài đăng (prop `isOwner`, hoặc tự so `username`), và
 *   2. bài đăng là khảo sát do chính họ đăng: tradeType SURVEY + postType REQUEST, và
 *   3. bài đăng đã có `resultUrl`.
 * Mọi trường hợp khác component trả về `null` (không render gì, không ảnh hưởng layout).
 *
 * Props:
 *   tradePost   - TradePostDto (cần `username`, `tradeTypeString`, `postTypeString`, `resultUrl`)
 *   currentUser - user hiện tại (dùng để tự xác định chủ bài nếu không truyền `isOwner`)
 *   isOwner     - boolean (tuỳ chọn) — truyền sẵn từ nơi gọi nếu đã tính rồi
 *   className   - class của nút (mặc định 'btn btn-outline btn-sm')
 *   label       - nhãn nút
 *   style       - style bổ sung (tuỳ chọn)
 */
export default function SurveyResultButton({
  tradePost,
  currentUser,
  isOwner,
  className = 'btn btn-outline btn-sm',
  label = '📊 Xem kết quả khảo sát',
  style,
}) {
  if (!tradePost) return null;

  const owner = isOwner !== undefined
    ? isOwner
    : Boolean(currentUser && tradePost.username === currentUser.username);

  const resultUrl = tradePost.resultUrl;
  const isSurveyRequest = tradePost.tradeTypeString === 'SURVEY' && tradePost.postTypeString === 'REQUEST';

  if (!owner || !isSurveyRequest || !resultUrl) return null;

  // Backend cho phép nhập link thiếu scheme (vd "docs.google.com/...") → tự thêm https://
  // để trình duyệt không hiểu nhầm thành đường dẫn nội bộ của web.
  const href = /^https?:\/\//i.test(resultUrl) ? resultUrl : `https://${resultUrl}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      style={{ textDecoration: 'none', display: 'inline-block', ...style }}
      title="Mở trang kết quả khảo sát trong tab mới"
    >
      {label}
    </a>
  );
}
