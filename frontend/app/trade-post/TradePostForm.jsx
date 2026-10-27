'use client';

import React, { useEffect, useState } from 'react';
import { resourcesApi, tradePostsApi } from '../../src/api';
import TradePostFormOptions from './TradePostFormOptions';

/* Giới hạn độ dài — PHẢI khớp validation ở backend
 * (ValidationUtils.POST_TITLE_MAX_LENGTH / POST_CONTENT_MAX_LENGTH). */
const TITLE_MAX_LENGTH = 256;
const CONTENT_MAX_LENGTH = 10000;

/* ─────────────────────────────────────────────────────────────
 * Cấu hình form theo từng loại giao dịch (TRADE TYPE) + chiều
 * REQUEST / OFFER. Dùng chung cho cả 5 trang tạo và modal sửa bài.
 * ───────────────────────────────────────────────────────────── */
const FORM_CONFIG = {
  SURVEY: {
    request: {
      titleLabel: 'Tiêu đề khảo sát',
      titlePh: 'Ví dụ: Khảo sát thói quen nghe nhạc của sinh viên',
      contentLabel: 'Mô tả chi tiết',
      contentPh: 'Mô tả mục tiêu khảo sát, đối tượng cần khảo sát, thông tin chi tiết...',
      showUrl: true, urlLabel: 'Link khảo sát', urlPh: 'Nhập link khảo sát (ví dụ: Google Form, Typeform, SurveyMonkey...)',
      showResultUrl: true, resultUrlLabel: 'Link kết quả khảo sát', resultUrlPh: 'Nhập link kết quả khảo sát...',
      showMinutes: true, minutesLabel: 'Thời gian ước lượng (phút)', minutesMin: 1,
      priceLabel: 'Giá trả / mỗi phản hồi (đ)', priceMin: 1000, priceStep: 1000, priceDefault: 50000,
      showQty: true, qtyLabel: 'Số lượng phản hồi cần', qtyMin: 5, qtyDefault: 50,
      submitLabel: 'Xác nhận & Đăng yêu cầu',
    },
    offer: {
      titleLabel: 'Tên dịch vụ / Panel khảo sát',
      titlePh: 'Ví dụ: Nhận điền khảo sát target ngành Y tế, CNTT...',
      contentLabel: 'Mô tả chi tiết năng lực & tệp đối tượng có sẵn',
      contentPh: 'Mô tả kỹ network khảo sát bạn sở hữu, cách thức phân phối link và cam kết độ tin cậy của phản hồi...',
      priceLabel: 'Giá yêu cầu (đ)', priceMin: 50000, priceStep: 50000, priceDefault: 200000,
      showLimit: true, limitLabel: 'Giới hạn lượng phản hồi có thể cung cấp', limitMin: 10, limitDefault: 100,
      submitLabel: 'Đăng tin Cung cấp',
    },
  },
  SUPPORT: {
    request: {
      titleLabel: 'Tên công việc / Lỗi cần debug',
      titlePh: 'Ví dụ: Sửa lỗi crash component trong React Native, cấu hình SSL...',
      contentLabel: 'Chi tiết lỗi gặp phải hoặc mô tả task cần hỗ trợ',
      contentPh: 'Mô tả kỹ lỗi gặp phải, log lỗi (nếu có) và mong muốn sửa lỗi...',
      priceLabel: 'Giá chi trả (đ)', priceMin: 50000, priceStep: 50000, priceDefault: 300000,
      showDeadline: true, deadlineLabel: 'Hạn giải quyết',
      submitLabel: 'Xác nhận Đăng tuyển',
    },
    offer: {
      titleLabel: 'Vai trò / Chuyên môn hỗ trợ',
      titlePh: 'Ví dụ: Chuyên gia Debug React, Setup CI/CD...',
      contentLabel: 'Giới thiệu bản thân & Kinh nghiệm hỗ trợ',
      contentPh: 'Giới thiệu nhanh các công nghệ bạn rành, các lỗi bạn thường fix...',
      priceLabel: 'Giá phí hỗ trợ (đ / Task hoặc Giờ)', priceMin: 50000, priceStep: 50000, priceDefault: 300000,
      submitLabel: 'Đăng gói Hỗ trợ',
    },
  },
  CONSULTATION: {
    request: {
      titleLabel: 'Chủ đề cần tư vấn',
      titlePh: 'Ví dụ: Thiết kế hệ thống chat real-time, tư vấn định hướng công việc...',
      contentLabel: 'Chi tiết câu hỏi hoặc bối cảnh cần tư vấn',
      contentPh: 'Mô tả kỹ các vấn đề bạn đang gặp phải, stack công nghệ hiện tại và mong muốn chuyên gia tư vấn giải pháp gì...',
      priceLabel: 'Giá thưởng (đ)', priceMin: 100000, priceStep: 50000, priceDefault: 200000,
      submitLabel: 'Xác nhận Đăng yêu cầu',
    },
    offer: {
      titleLabel: 'Lĩnh vực / Chuyên môn tư vấn',
      titlePh: 'Ví dụ: Tư vấn thiết kế Microservices, Review Code Frontend...',
      contentLabel: 'Giới thiệu hồ sơ & Kinh nghiệm làm việc thực tế',
      contentPh: 'Mô tả kinh nghiệm thực chiến của bạn, các hệ thống lớn bạn từng làm để người thuê tin tưởng...',
      priceLabel: 'Giá phí tư vấn (đ / buổi 60p)', priceMin: 100000, priceStep: 50000, priceDefault: 200000,
      submitLabel: 'Đăng ký Chuyên gia',
    },
  },
  COLLABORATION: {
    request: {
      titleLabel: 'Tên dự án / Vị trí tuyển',
      titlePh: 'Ví dụ: Tìm Backend Developer làm Web AI, Tìm Designer làm UI app...',
      contentLabel: 'Mô tả chi tiết dự án, quyền lợi và hình thức cộng tác',
      contentPh: 'Nêu rõ mục tiêu dự án, tiến độ hiện tại, vai trò đối tác cần đảm nhận và cách thức phân chia lợi ích...',
      priceLabel: 'Giá cam kết cột mốc (đ)', priceMin: 100000, priceStep: 50000, priceDefault: 400000,
      submitLabel: 'Xác nhận tuyển đối tác',
    },
    offer: {
      titleLabel: 'Vai trò / Hồ sơ cộng tác',
      titlePh: 'Ví dụ: Fullstack Developer, Designer, PM...',
      contentLabel: 'Giới thiệu hồ sơ & kinh nghiệm',
      contentPh: 'Mô tả kỹ năng, kinh nghiệm và hình thức cộng tác bạn mong muốn...',
      priceLabel: 'Giá cam kết (đ)', priceMin: 50000, priceStep: 50000, priceDefault: 200000,
      submitLabel: 'Đăng hồ sơ cộng tác',
    },
  },
  RESOURCE: {
    request: {
      titleLabel: 'Tiêu đề Yêu cầu',
      titlePh: 'Ví dụ: Xin template dashboard Admin đẹp chạy React...',
      contentLabel: 'Mô tả chi tiết tài nguyên cần tìm',
      contentPh: 'Mô tả rõ loại dữ liệu / file cần, định dạng, mục đích sử dụng...',
      priceLabel: 'Giá thưởng (đ)', priceMin: 50000, priceStep: 50000, priceDefault: 150000,
      submitLabel: 'Xác nhận Đăng yêu cầu',
    },
    offer: {
      titleLabel: 'Tiêu đề Tài nguyên',
      titlePh: 'Ví dụ: Landing Page Tailwind CSS đẹp, Dataset CSV 2000 dev...',
      contentLabel: 'Mô tả tài nguyên',
      contentPh: 'Mô tả nội dung, chất lượng, hướng dẫn sử dụng tài nguyên...',
      priceLabel: 'Giá tải xuống (đ)', priceMin: 0, priceStep: 50000, priceDefault: 100000,
      showLimit: true, limitLabel: 'Giới hạn số lượt tải', limitMin: 1, limitDefault: 10,
      submitLabel: 'Chia sẻ Tài nguyên',
    },
  },
};

const panelStyle = {
  background: 'rgba(255,255,255,0.02)',
  border: '1px solid var(--border-subtle)',
  borderRadius: '16px',
  padding: '18px',
};
const labelStyle = { display: 'block', marginBottom: '8px', fontWeight: 600 };
const inputStyle = {
  width: '100%', padding: '8px 10px', borderRadius: '10px',
  border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.03)',
  color: 'var(--text-primary)', fontSize: '0.85rem', boxSizing: 'border-box',
};

function Panel({ heading, children, style }) {
  return (
    <div style={{ ...panelStyle, ...style }}>
      <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '14px' }}>
        {heading}
      </div>
      {children}
    </div>
  );
}

/**
 * Form tạo/chỉnh sửa trade post dùng chung.
 *
 * Props:
 *  - tradeType  : 'SURVEY' | 'RESOURCE' | 'SUPPORT' | 'CONSULTATION' | 'COLLABORATION'
 *  - postType   : 'REQUEST' | 'OFFER'
 *  - mode       : 'create' | 'edit' (mặc định create)
 *  - initial    : dữ liệu bài đăng hiện có (chế độ edit)
 *  - currentUser: user đang đăng nhập
 *  - onDone (create) / onSaved (edit) / onCancel
 */
export default function TradePostForm({
  tradeType,
  postType,
  mode = 'create',
  initial = null,
  currentUser,
  onDone,
  onSaved,
  onCancel,
}) {
  const cfg = FORM_CONFIG[tradeType]?.[postType === 'OFFER' ? 'offer' : 'request'];
  const isOffer = postType === 'OFFER';
  const isEdit = mode === 'edit';

  // ── State (khởi tạo từ initial khi edit) ──
  const [title, setTitle] = useState(initial?.title || '');
  const [content, setContent] = useState(initial?.content || '');
  const [price, setPrice] = useState(initial?.price ?? cfg.priceDefault ?? '');
  const [limit, setLimit] = useState(initial?.applicationLimit ?? cfg.limitDefault ?? 1);
  const [deadline, setDeadline] = useState(() => {
    if (!isEdit || !initial?.deadline) return '';
    const d = new Date(initial.deadline);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  });
  const [url, setUrl] = useState(initial?.url || '');
  const [resultUrl, setResultUrl] = useState(initial?.resultUrl || '');
  const [minutes, setMinutes] = useState(initial?.minutes ?? (cfg.showMinutes ? 5 : ''));
  const [qty, setQty] = useState(initial?.applicationLimit ?? cfg.qtyDefault ?? 1);
  const [skillIds, setSkillIds] = useState(initial?.skillId || []);
  const [projectId, setProjectId] = useState(null);
  const [projectTaskId, setProjectTaskId] = useState(initial?.projectTaskId || null);
  // ẢNH MINH HỌA (thay cho tệp đính kèm cũ của RESOURCE OFFER) — áp dụng cho MỌI loại bài,
  // không bắt buộc. Có 2 cách chọn: tải ảnh mới (imageFile) HOẶC chọn lại ảnh đã tải lên
  // trước đó (pickedImageId). Một tệp có thể dùng cho nhiều bài đăng vì tệp nằm trong
  // kho Resource dùng chung, không bị sao chép.
  const [imageFile, setImageFile] = useState(null);
  const [pickedImageId, setPickedImageId] = useState(null);
  const [existingImages, setExistingImages] = useState([]);
  const [saving, setSaving] = useState(false);

  // Tải danh sách ảnh người dùng đã upload (mọi bucket) để đính kèm lại.
  useEffect(() => {
    if (!currentUser) return;
    let alive = true;
    resourcesApi.getMine()
      .then((res) => {
        if (!alive) return;
        const list = Array.isArray(res.data) ? res.data : [];
        setExistingImages(list.filter((r) => (r.mimeType || '').startsWith('image/')));
      })
      .catch(() => { /* không có ảnh cũ cũng không phải lỗi */ });
    return () => { alive = false; };
  }, [currentUser]);

  if (!cfg) {
    return <p style={{ color: '#ef4444' }}>Không hỗ trợ form cho {tradeType}/{postType}</p>;
  }

  const cost = isOffer
    ? Number(price) || 0
    : (Number(price) || 0) * (tradeType === 'SURVEY' ? Number(qty) || 0 : 1);

  const submitLabel = isEdit ? 'Lưu thay đổi' : cfg.submitLabel;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      window.__appPopup('Tiêu đề không được để trống.');
      return;
    }
    if (title.trim().length > TITLE_MAX_LENGTH) {
      window.__appPopup(`Tiêu đề không được vượt quá ${TITLE_MAX_LENGTH} ký tự.`);
      return;
    }
    if (!content.trim()) {
      window.__appPopup('Nội dung không được để trống.');
      return;
    }
    if (content.trim().length > CONTENT_MAX_LENGTH) {
      window.__appPopup(`Nội dung không được vượt quá ${CONTENT_MAX_LENGTH} ký tự.`);
      return;
    }

    if (isEdit) {
      // Chỉ gửi các trường người dùng chỉnh sửa — backend sẽ merge & đưa bài về chờ duyệt
      const payload = { title: title.trim(), content: content.trim(), price: Number(price) || 0, skillId: skillIds };
      const appLimit = tradeType === 'SURVEY' && !isOffer ? Number(qty) : Number(limit);
      if (appLimit > 0) payload.applicationLimit = appLimit;
      if (cfg.showMinutes || (minutes !== '' && minutes !== null && minutes !== undefined)) payload.minutes = Number(minutes) || undefined;
      if (url !== '') payload.url = url;
      if (resultUrl !== '') payload.resultUrl = resultUrl;
      if (cfg.showDeadline && deadline) payload.deadline = new Date(deadline).toISOString();
      setSaving(true);
      try {
        if (imageFile) {
          const up = await resourcesApi.upload(imageFile, 'TRADE_POST');
          payload.imageId = up.data.id;
        } else if (pickedImageId) {
          payload.imageId = pickedImageId;
        }
        await tradePostsApi.update(initial.id, payload);
        window.__appPopup('Đã lưu. Bài đăng đang chờ Moderator duyệt lại.', 'success');
        if (onSaved) onSaved();
      } catch (err) {
        window.__appPopup('Lỗi khi cập nhật: ' + (err.response?.data?.message || err.message));
      } finally {
        setSaving(false);
      }
      return;
    }

    // ── CREATE ──
    if (imageFile && !imageFile.type?.startsWith('image/')) {
      window.__appPopup('Ảnh minh họa phải là tệp hình ảnh.');
      return;
    }
    setSaving(true);
    try {
      // Ảnh minh họa (tùy chọn): dùng lại ảnh đã có (imageId gửi thẳng) hoặc upload ảnh mới
      // lên kho itsharing-tradepost trước rồi gửi kèm imageId khi tạo bài.
      let imageId = pickedImageId || undefined;
      if (imageFile) {
        const uploadRes = await resourcesApi.upload(imageFile, 'TRADE_POST');
        imageId = uploadRes.data.id;
      }
      const payload = {
        title: title.trim(),
        content: content.trim(),
        price: Number(price) || 0,
        applicationLimit: Number(limit) || 1,
        postType,
        tradeType,
        username: currentUser?.username,
        skillId: skillIds,
        projectTaskId: projectTaskId || null,
        ...(cfg.showUrl ? { url } : {}),
        ...(cfg.showResultUrl ? { resultUrl } : {}),
        ...(cfg.showMinutes ? { minutes: Number(minutes) || 0 } : {}),
        ...(tradeType === 'SURVEY' && !isOffer ? { applicationLimit: Number(qty) || 1 } : {}),
        ...(cfg.showDeadline && deadline ? { deadline: new Date(deadline).toISOString() } : {}),
        ...(imageId ? { imageId } : {}),
      };
      await tradePostsApi.create(payload);
      // Nội dung thông báo "đã đăng bài" do BACKEND tạo (xem TradePostService.buildCreatedNotificationContent)
      if (onDone) onDone();
    } catch (err) {
      window.__appPopup('Lỗi khi đăng: ' + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  const num = (v, setV, extra) => (
    <input
      type="number"
      value={v}
      onChange={(e) => setV(e.target.value)}
      style={inputStyle}
      required
      {...extra}
    />
  );

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '18px' }}>
      {/* Thông tin chính */}
      <Panel heading={isOffer ? 'Thông tin cung cấp' : 'Thông tin chính'}>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(180px, 1fr)', gap: '16px' }}>
          <div>
            <label style={labelStyle}>{cfg.titleLabel} *</label>
            <input type="text" placeholder={cfg.titlePh} value={title} onChange={(e) => setTitle(e.target.value)} style={inputStyle} maxLength={TITLE_MAX_LENGTH} required />
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px', textAlign: 'right' }}>
              {title.trim().length}/{TITLE_MAX_LENGTH}
            </div>
          </div>
          <div>
            <label style={labelStyle}>{cfg.priceLabel} *</label>
            {num(price, setPrice, { min: cfg.priceMin, step: cfg.priceStep })}
          </div>
        </div>

        {cfg.showDeadline && (
          <div style={{ marginTop: '16px', maxWidth: '320px' }}>
            <label style={labelStyle}>{cfg.deadlineLabel} *</label>
            <input type="datetime-local" value={deadline} onChange={(e) => setDeadline(e.target.value)} style={inputStyle} required={!isEdit} />
          </div>
        )}

        {cfg.showQty && (
          <div style={{ marginTop: '16px', maxWidth: '320px' }}>
            <label style={labelStyle}>{cfg.qtyLabel} *</label>
            {num(qty, setQty, { min: cfg.qtyMin })}
          </div>
        )}

        {cfg.showLimit && (
          <div style={{ marginTop: '16px', maxWidth: '320px' }}>
            <label style={labelStyle}>{cfg.limitLabel} *</label>
            {num(limit, setLimit, { min: cfg.limitMin })}
          </div>
        )}

        {/* ẢNH MINH HỌA — áp dụng cho MỌI loại bài đăng, không bắt buộc */}
        <div style={{ marginTop: '16px' }}>
          <label style={labelStyle}>Ảnh minh họa (không bắt buộc)</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => { setImageFile(e.target.files?.[0] || null); setPickedImageId(null); }}
            style={{ ...inputStyle, padding: '8px' }}
          />
          {imageFile && (
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '6px' }}>🖼️ Ảnh mới: {imageFile.name}</div>
          )}

          {existingImages.length > 0 && (
            <div style={{ marginTop: '12px', maxWidth: '420px' }}>
              <label style={labelStyle}>Hoặc chọn ảnh đã tải lên trước đó</label>
              <select
                value={pickedImageId || ''}
                onChange={(e) => { setPickedImageId(e.target.value ? Number(e.target.value) : null); setImageFile(null); }}
                style={inputStyle}
              >
                <option value="">— Không dùng ảnh có sẵn —</option>
                {existingImages.map((img) => (
                  <option key={img.id} value={img.id}>
                    #{img.id} · {img.name || '(chưa đặt tên)'}{img.size ? ` · ${Math.max(1, Math.round(img.size / 1024))} KB` : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          {isEdit && initial?.imageId && !imageFile && !pickedImageId && (
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '6px' }}>
              🖼️ Bài đăng đang có ảnh minh họa (chọn ảnh mới để thay).
            </div>
          )}
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '6px' }}>
            Ảnh sẽ hiển thị ngay trên bài đăng để người xem dễ hình dung. Một ảnh có thể dùng cho nhiều bài đăng — xoá ảnh trong “Nội dung của tôi” sẽ gỡ ảnh khỏi mọi bài đang dùng nó.
          </div>
        </div>
      </Panel>

      {/* Mô tả chi tiết */}
      <Panel heading={isOffer ? 'Giới thiệu & mô tả' : 'Mô tả chi tiết'}>
        <label style={labelStyle}>{cfg.contentLabel} *</label>
        <textarea
          rows="4"
          placeholder={cfg.contentPh}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          style={{ ...inputStyle, resize: 'vertical' }}
          maxLength={CONTENT_MAX_LENGTH}
          required
        />
        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px', textAlign: 'right' }}>
          {content.trim().length}/{CONTENT_MAX_LENGTH}
        </div>
        {cfg.showUrl && (
          <div style={{ marginTop: '16px' }}>
            <label style={labelStyle}>{cfg.urlLabel} *</label>
            <textarea rows="2" placeholder={cfg.urlPh} value={url} onChange={(e) => setUrl(e.target.value)} style={inputStyle} required />
          </div>
        )}
        {cfg.showResultUrl && (
          <div style={{ marginTop: '16px' }}>
            <label style={labelStyle}>{cfg.resultUrlLabel} *</label>
            <textarea rows="2" placeholder={cfg.resultUrlPh} value={resultUrl} onChange={(e) => setResultUrl(e.target.value)} style={inputStyle} required />
          </div>
        )}
        {cfg.showMinutes && (
          <div style={{ marginTop: '16px', maxWidth: '320px' }}>
            <label style={labelStyle}>{cfg.minutesLabel} *</label>
            {num(minutes, setMinutes, { min: cfg.minutesMin ?? 0 })}
          </div>
        )}
      </Panel>

      <TradePostFormOptions
        selectedSkillIds={skillIds}
        onSkillChange={setSkillIds}
        selectedProjectId={projectId}
        onProjectChange={setProjectId}
        selectedProjectTaskId={projectTaskId}
        onProjectTaskChange={setProjectTaskId}
      />

      {/* Tổng giá trị (chỉ REQUEST) */}
      {!isEdit && !isOffer && (
        <div style={{
          background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '12px',
          border: '1px dashed var(--border-light)', display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', gap: '12px', flexWrap: 'wrap',
        }}>
          <div>
            <span style={{ color: 'var(--text-secondary)' }}>Tổng giá trị cần thanh toán:</span>{' '}
            <strong style={{ fontSize: '1.2rem', color: 'var(--primary)' }}>{cost.toLocaleString('vi-VN')}đ</strong>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
        {onCancel && (
          <button type="button" className="btn btn-outline" onClick={onCancel}>Hủy</button>
        )}
        <button type="submit" className={`btn ${isOffer ? 'btn-secondary' : 'btn-primary'}`} disabled={saving}>
          {saving ? 'Đang xử lý…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
