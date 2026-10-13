package com.exe.itsharing.service.user;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Xóa một người dùng CÙNG mọi dữ liệu liên quan.
 *
 * <p>
 * <b>Vì sao cần class này?</b> Có 22 khoá ngoại trỏ tới bảng {@code users}
 * (notification, message, comment, forum_post, application, reports, sanctions,
 * project_member, project_task, user_skill, user_membership, resource_download,
 * conversation_participant...). Xóa thẳng dòng {@code users} sẽ lỗi kiểu
 * <i>"update or delete on table users violates foreign key constraint ... on table
 * notification"</i>.
 * </p>
 *
 * <p>
 * <b>QUY ƯỚC xử lý (đã thống nhất với người dùng):</b>
 * </p>
 * <ul>
 * <li><b>CHẶN xóa</b> nếu người dùng còn <b>bài đăng giao dịch</b> hoặc <b>giao dịch</b> —
 * đây là dữ liệu gắn với người khác (bên còn lại của giao dịch), không tự dọn. Thông báo
 * lỗi nêu rõ đang vướng bao nhiêu và gợi ý dùng chức năng "Vô hiệu hóa".</li>
 * <li><b>TỰ DỌN</b> mọi tham chiếu còn lại:
 * <ul>
 * <li>Dữ liệu CỦA người dùng (thông báo, kỹ năng, lịch sử tải, đơn ứng tuyển, tin nhắn,
 * bình luận, bài diễn đàn, đánh giá, xử phạt nhắm vào họ, báo cáo do họ gửi) → xóa hẳn.</li>
 * <li>Dữ liệu của NGƯỜI KHÁC có nhắc tới người dùng (báo cáo đã xử lý, xử phạt đã ban
 * hành, thông báo quản trị, công việc dự án đã giao, phản hồi bình luận) → chỉ GỠ LIÊN KẾT
 * (set NULL) để giữ nguyên bản ghi.</li>
 * </ul>
 * </li>
 * </ul>
 *
 * <p>
 * <b>Vì sao dùng SQL gốc?</b> Đây là thao tác dọn dẹp nhiều bảng theo đúng cột khoá ngoại;
 * SQL gốc cho phép kiểm toán toàn bộ danh sách trong một chỗ (thay vì rải ~20 method
 * repository), và xử lý dứt khoát các JOIN TABLE (comment_resources, forum_post_resources,
 * forum_post_categories, message_resource) — những bảng mà thao tác native không tự cascade.
 * Tên bảng/cột đã đối chiếu trực tiếp với {@code information_schema} của PostgreSQL.
 * </p>
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class UserDeletionService {

    private final EntityManager entityManager;

    /** Tên tham số dùng chung cho mọi câu lệnh (Hibernate cho phép lặp lại tham số tên). */
    private static final String PARAM = "username";

    /**
     * Dọn dẹp theo thứ tự: bảng liên kết (join table) trước → bảng con → bảng cha.
     * Mọi câu lệnh đều chỉ tác động tới dữ liệu liên quan tới một username.
     */
    private static final List<String> CLEANUP_STATEMENTS = List.of(
            // ── 1. Dữ liệu cá nhân của người dùng: xóa hẳn ──────────────────────────────
            "DELETE FROM notification WHERE username = :username",
            "DELETE FROM resource_download WHERE username = :username",
            "DELETE FROM user_skill WHERE username = :username",
            "DELETE FROM user_membership WHERE username = :username",
            "DELETE FROM application WHERE applicant_username = :username",
            "DELETE FROM conversation_participant WHERE username = :username",
            "DELETE FROM project_member WHERE username = :username",
            "DELETE FROM member_review WHERE reviewer_username = :username OR target_username = :username",
            "DELETE FROM sanctions WHERE username = :username",
            "DELETE FROM reports WHERE reporter_username = :username",

            // ── 2. Bình luận diễn đàn ──────────────────────────────────────────────────
            // Phản hồi của NGƯỜI KHÁC vào bình luận của user: gỡ liên kết để giữ nội dung của họ
            "UPDATE comment SET parent_id = NULL WHERE parent_id IN (SELECT id FROM comment WHERE username = :username)",
            "DELETE FROM comment_resources WHERE comment_id IN (SELECT id FROM comment WHERE username = :username)",
            "DELETE FROM comment WHERE username = :username",

            // ── 3. Bài diễn đàn của user: xóa cả bình luận + tệp đính kèm trong bài ────
            "DELETE FROM comment_resources WHERE comment_id IN (SELECT id FROM comment WHERE post_id IN (SELECT id FROM forum_post WHERE author_username = :username))",
            "DELETE FROM comment WHERE post_id IN (SELECT id FROM forum_post WHERE author_username = :username)",
            "DELETE FROM forum_post_resources WHERE forum_post_id IN (SELECT id FROM forum_post WHERE author_username = :username)",
            "DELETE FROM forum_post_categories WHERE post_id IN (SELECT id FROM forum_post WHERE author_username = :username)",
            "DELETE FROM forum_post WHERE author_username = :username",

            // ── 4. Tin nhắn của user (gỡ tệp đính kèm khỏi join table trước) ────────────
            "DELETE FROM message_resource WHERE message_id IN (SELECT id FROM message WHERE username = :username)",
            "DELETE FROM message WHERE username = :username",

            // ── 5. Bản ghi của người khác: chỉ gỡ liên kết tới user, KHÔNG xóa ──────────
            "UPDATE admin_notification SET created_by = NULL WHERE created_by = :username",
            "UPDATE project_task SET assignee_username = NULL WHERE assignee_username = :username",
            "UPDATE reports SET handled_by = NULL WHERE handled_by = :username",
            "UPDATE sanctions SET created_by = NULL WHERE created_by = :username",
            // Lịch sử tải tài nguyên CỦA user (do người khác tải) không còn ý nghĩa khi chủ tệp bị xóa
            "DELETE FROM resource_download WHERE resource_id IN (SELECT id FROM resource WHERE owner_username = :username)");

    /** Đếm dữ liệu KHÔNG tự dọn được: bài đăng giao dịch + giao dịch của người dùng. */
    private static final String COUNT_BLOCKERS = """
            SELECT
                (SELECT COUNT(*) FROM trade_post WHERE username = :username) AS posts,
                (SELECT COUNT(*) FROM trade WHERE from_username = :username
                    OR to_username = :username) AS trades
            """;

    private static final String DELETE_USER = "DELETE FROM users WHERE username = :username";

    /** Bảng `reputation_score` còn sót từ phiên bản cũ (không còn entity nào map tới). */
    private static final String LEGACY_TABLE_EXISTS =
            "SELECT to_regclass('public.reputation_score') IS NOT NULL";
    private static final String DELETE_LEGACY_REPUTATION =
            "DELETE FROM reputation_score WHERE username = :username";

    /**
     * Kiểm tra trước khi xóa: ném {@link IllegalArgumentException} (→ HTTP 400 kèm message)
     * nếu người dùng còn bài đăng giao dịch hoặc giao dịch.
     */
    public void checkDeletable(String username) {
        Object[] blockers = (Object[]) entityManager.createNativeQuery(COUNT_BLOCKERS)
                .setParameter(PARAM, username)
                .getSingleResult();
        long posts = ((Number) blockers[0]).longValue();
        long trades = ((Number) blockers[1]).longValue();
        if (posts == 0 && trades == 0) {
            return;
        }
        StringBuilder detail = new StringBuilder();
        if (posts > 0) {
            detail.append(posts).append(" bài đăng giao dịch");
        }
        if (trades > 0) {
            if (detail.length() > 0) {
                detail.append(" và ");
            }
            detail.append(trades).append(" giao dịch");
        }
        throw new IllegalArgumentException("Không thể xóa @" + username + " vì người dùng còn "
                + detail + ". Hãy xử lý các bài đăng/giao dịch này trước, "
                + "hoặc dùng chức năng \"Vô hiệu hóa\" để khóa tài khoản mà vẫn giữ dữ liệu.");
    }

    /**
     * Dọn mọi tham chiếu tới người dùng rồi xóa dòng trong bảng {@code users}.
     * Phải gọi trong một giao dịch đang mở (service gọi đã có {@code @Transactional}).
     */
    @Transactional
    public void deleteUser(String username) {
        checkDeletable(username);

        int touched = 0;
        try {
            // Đảm bảo mọi thay đổi đang chờ được ghi xuống DB trước khi chạy SQL gốc
            entityManager.flush();

            for (String sql : CLEANUP_STATEMENTS) {
                touched += entityManager.createNativeQuery(sql)
                        .setParameter(PARAM, username)
                        .executeUpdate();
            }

            if (legacyReputationScoreTableExists()) {
                entityManager.createNativeQuery(DELETE_LEGACY_REPUTATION)
                        .setParameter(PARAM, username)
                        .executeUpdate();
            }

            int deleted = entityManager.createNativeQuery(DELETE_USER)
                    .setParameter(PARAM, username)
                    .executeUpdate();
            if (deleted == 0) {
                throw new IllegalArgumentException("Không tìm thấy người dùng: " + username);
            }

            entityManager.flush();
            // Bỏ entity `User` đã bị xóa khỏi persistence context (tránh dùng lại đối tượng cũ)
            entityManager.clear();
        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            log.warn("Lỗi khi dọn dẹp dữ liệu của @{}: {}", username, e.getMessage());
            throw new RuntimeException("Lỗi khi xóa người dùng: " + e.getMessage(), e);
        }
        log.info("Đã xóa người dùng @{} và dọn {} dòng dữ liệu liên quan", username, touched);
    }

    /** Bảng cũ chỉ tồn tại ở một số DB (đã tạo trước khi entity bị gỡ) → kiểm tra trước khi xóa. */
    private boolean legacyReputationScoreTableExists() {
        Object value = entityManager.createNativeQuery(LEGACY_TABLE_EXISTS).getSingleResult();
        return Boolean.TRUE.equals(value);
    }
}
