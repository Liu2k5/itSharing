package com.exe.itsharing.config;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import com.exe.itsharing.util.ValidationUtils;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Nới rộng cột độ dài cho TIÊU ĐỀ / NỘI DUNG bài đăng giao dịch và bài viết diễn đàn.
 *
 * Vì sao cần lớp này: dự án dùng {@code spring.jpa.hibernate.ddl-auto=update} và KHÔNG có
 * Flyway/Liquibase. Hibernate chỉ TẠO bảng/cột còn thiếu — nó KHÔNG sửa kiểu cột đã tồn tại.
 * Vì vậy khi tăng giới hạn (tiêu đề 100 → 256, nội dung 1000 → 10000), DB cũ vẫn giữ
 * {@code varchar(100)} / {@code varchar(1000)} và việc lưu bài dài sẽ lỗi
 * "value too long for type character varying". Lớp này chạy một lần lúc khởi động,
 * kiểm tra độ dài hiện tại rồi ALTER nếu còn nhỏ hơn giới hạn mong muốn.
 *
 * An toàn:
 *  - Idempotent: chạy lại nhiều lần không sao (chỉ ALTER khi cần).
 *  - Chỉ NỚI RỘNG, không bao giờ thu hẹp dữ liệu.
 *  - Bảng/cột chưa tồn tại (DB mới) → bỏ qua, để Hibernate tự tạo đúng kiểu.
 *  - Lỗi migration chỉ ghi WARN, không chặn ứng dụng khởi động.
 */
@Component
@RequiredArgsConstructor
@Slf4j
@Order(0) // chạy trước Initialisation (seed dữ liệu mẫu) để seed không gặp giới hạn cũ
public class ContentColumnMigration implements ApplicationRunner {

    private final JdbcTemplate jdbcTemplate;

    /** Độ dài cột notification.content (tiêu đề 256 + câu mô tả trạng thái). */
    private static final int NOTIFICATION_CONTENT_MAX_LENGTH = 1000;

    @Override
    public void run(ApplicationArguments args) {
        try {
            widenColumnIfNeeded("trade_post", "title", ValidationUtils.POST_TITLE_MAX_LENGTH);
            widenColumnIfNeeded("trade_post", "content", ValidationUtils.POST_CONTENT_MAX_LENGTH);
            widenColumnIfNeeded("forum_post", "title", ValidationUtils.POST_TITLE_MAX_LENGTH);
            // forum_post.content đã là TEXT (không giới hạn) nên không cần xử lý.

            // Các cột KHÁC cũng lưu tiêu đề bài đăng nên phải đủ chỗ khi tiêu đề dài 256 ký tự:
            //  - notification.content: nhúng tiêu đề + câu mô tả (mặc định cũ chỉ 255)
            //  - bill.trade_post_title: sao chép tiêu đề lúc hoàn tất giao dịch
            widenColumnIfNeeded("notification", "content", NOTIFICATION_CONTENT_MAX_LENGTH);
            widenColumnIfNeeded("bill", "trade_post_title", ValidationUtils.POST_TITLE_MAX_LENGTH);
        } catch (Exception e) {
            log.warn("Không nới rộng được cột tiêu đề/nội dung: {}", e.getMessage());
        }
    }

    /**
     * Nếu {@code table.column} là varchar(n) với n < {@code minLength} thì đổi sang varchar(minLength).
     * Cột kiểu TEXT (character_maximum_length = null) được coi là không giới hạn → bỏ qua.
     */
    private void widenColumnIfNeeded(String table, String column, int minLength) {
        Integer currentLength;
        try {
            currentLength = jdbcTemplate.queryForObject(
                    "SELECT character_maximum_length FROM information_schema.columns "
                            + "WHERE table_schema = current_schema() AND table_name = ? AND column_name = ?",
                    Integer.class, table, column);
        } catch (Exception e) {
            // Không có bảng/cột (DB mới) hoặc không đọc được metadata → để Hibernate lo.
            return;
        }
        if (currentLength == null || currentLength >= minLength) {
            return;
        }
        // Tên bảng/cột là hằng số trong mã nguồn (không phải input người dùng) nên an toàn khi ghép chuỗi.
        jdbcTemplate.execute("ALTER TABLE " + table + " ALTER COLUMN " + column
                + " TYPE varchar(" + minLength + ")");
        log.info("Đã nới rộng cột {}.{}: varchar({}) → varchar({})", table, column, currentLength, minLength);
    }
}
