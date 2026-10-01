/**
 * PostImage — Ảnh minh họa của bài đăng (mọi loại bài giao dịch).
 *
 * Ảnh được phục vụ qua endpoint CÔNG KHAI `GET /api/trade-post/{id}/image`:
 *  - nhúng được bằng thẻ <img> (trình duyệt không gửi header Authorization);
 *  - KHÔNG tính vào hạn mức "download/tháng" của gói như endpoint /download.
 *
 * Cách dùng: <PostImage tradePost={post} />  (tự ẩn nếu bài không có ảnh)
 */
export default function PostImage({ tradePost, height = 170, radius = 12, style }) {
  const imageId = tradePost?.imageId;
  if (!imageId) return null;

  return (
    <div
      style={{
        marginBottom: '12px',
        borderRadius: radius,
        overflow: 'hidden',
        border: '1px solid var(--border-subtle)',
        background: 'rgba(255,255,255,0.02)',
        ...(style || {}),
      }}
    >
      {/* dùng thẻ img thường: ảnh do backend proxy, không cần next/image */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/api/trade-post/${tradePost.id}/image`}
        alt={tradePost.imageName || tradePost.title || 'Ảnh minh họa bài đăng'}
        loading="lazy"
        style={{ width: '100%', height, objectFit: 'cover', display: 'block' }}
      />
    </div>
  );
}
