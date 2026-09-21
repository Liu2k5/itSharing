package com.exe.itsharing.repository.user;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.exe.itsharing.entity.user.User;

public interface UserRepository extends JpaRepository<User, String> {
    Optional<User> findByVerificationToken(String verificationToken);

    Optional<User> findByEmail(String email);

    /** Tìm theo email KHÔNG phân biệt hoa/thường (email người dùng gõ có thể khác kiểu chữ). */
    Optional<User> findByEmailIgnoreCase(String email);

    /** Email đã được dùng bởi bất kỳ tài khoản nào (không phân biệt hoa/thường). */
    boolean existsByEmailIgnoreCase(String email);

    /**
     * Email đã bị NGƯỜI KHÁC dùng chưa — dùng khi cập nhật hồ sơ
     * (bỏ qua chính người dùng đang sửa để họ giữ nguyên email cũ).
     */
    boolean existsByEmailIgnoreCaseAndUsernameNot(String email, String username);

    /** Người dùng có avatar là tài nguyên (để set null khi xóa resource). */
    List<User> findByAvatar_Id(Long resourceId);

    /** Người dùng có banner là tài nguyên (để set null khi xóa resource). */
    List<User> findByBanner_Id(Long resourceId);

    boolean existsByEmail(String email);

    /**
     * Tìm người dùng đang hoạt động theo TÊN ĐĂNG NHẬP hoặc HỌ TÊN (không phân biệt hoa/thường),
     * dùng cho ô gợi ý khi thêm thành viên dự án / tạo cuộc hội thoại.
     *
     * <p>Ưu tiên: username trùng khớp tuyệt đối → username bắt đầu bằng từ khoá → còn lại,
     * sau đó sắp theo username. Không trả về chính người đang tìm ({@code excludeUsername}).
     */
    @Query("select u from User u "
            + "where u.enabled = true and u.username <> :excludeUsername "
            + "and (lower(u.username) like lower(concat('%', :q, '%')) "
            + "     or lower(u.fullname) like lower(concat('%', :q, '%'))) "
            + "order by case when lower(u.username) = lower(:q) then 0 "
            + "              when lower(u.username) like lower(concat(:q, '%')) then 1 "
            + "              else 2 end, u.username")
    List<User> searchSuggestions(@Param("q") String q,
            @Param("excludeUsername") String excludeUsername,
            Pageable pageable);
}
