package com.exe.itsharing.util;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.Date;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Component;

import com.exe.itsharing.entity.project.Project;
import com.exe.itsharing.entity.project.ProjectMember;
import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.TradeBusinessStep;
import com.exe.itsharing.enums.entity.Role;
import com.exe.itsharing.repository.project.ProjectMemberRepository;
import com.exe.itsharing.repository.trade.TradePostRepository;
import com.exe.itsharing.repository.trade.TradeRepository;
import com.exe.itsharing.repository.user.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public final class ValidationUtils {
    private final ProjectMemberRepository projectMemberRepository;
    private final UserRepository userRepository;
    private final TradeRepository tradeRepository;
    private final TradePostRepository tradePostRepository;

    /** Kiểm tra entity không null */
    public <T> T checkNotNull(T entity, String message) {
        if (entity == null) {
            throw new IllegalArgumentException(message);
        }
        return entity;
    }

    public Principal checkPrincipal(Principal principal, String message) {
        if (principal == null) {
            throw new IllegalArgumentException(message);
        }
        User user = checkExists(principal.getName(), userRepository, "Không tìm thấy người dùng: " + principal.getName());
        if (!user.getEnabled()) {
            throw new IllegalArgumentException("Tài khoản " + principal.getName() + " đã bị khóa.");
        }
        return principal;
    }

    public Principal checkPrincipal(Principal principal) {
        return checkPrincipal(principal, "Unauthorised");
    }

    /** Kiểm tra entity tồn tại qua repository */
    public <T, ID> T checkExists(ID id, JpaRepository<T, ID> repository, String message) {
        if (id == null) {
            throw new IllegalArgumentException(message);
        }
        return repository.findById(id).orElseThrow(() -> new IllegalArgumentException(message));
    }

    /** Kiểm tra entity không trùng khi tạo mới */
    public <T, ID> void checkNotDuplicate(ID id, JpaRepository<T, ID> repository, String message) {
        if (id == null) {
            throw new IllegalArgumentException(message);
        }
        if (repository.existsById(id)) {
            throw new IllegalArgumentException(message);
        }
    }

    /**
     * Kiểm tra EMAIL chưa được dùng bởi tài khoản khác.
     *
     * <p>Email được CHUẨN HOÁ về chữ thường + trim trước khi lưu, nhờ vậy ràng buộc
     * {@code UNIQUE(email)} sẵn có ở DB cũng đủ để chặn trùng email khác kiểu chữ.
     * Bỏ qua khi email null/rỗng (ví dụ tài khoản do quản trị viên tạo không cần email).
     *
     * @param email           email cần kiểm tra
     * @param currentUsername username đang cập nhật (bỏ qua chính họ); null khi tạo mới
     * @return email đã chuẩn hoá (chữ thường), hoặc null nếu không có email
     */
    public String checkEmailAvailable(String email, String currentUsername) {
        if (email == null || email.isBlank()) {
            return null;
        }
        String normalized = email.trim().toLowerCase(java.util.Locale.ROOT);
        boolean taken = currentUsername == null
                ? userRepository.existsByEmailIgnoreCase(normalized)
                : userRepository.existsByEmailIgnoreCaseAndUsernameNot(normalized, currentUsername);
        if (taken) {
            throw new IllegalArgumentException(
                    "Email " + normalized + " đã được đăng ký. Vui lòng dùng email khác hoặc đăng nhập.");
        }
        return normalized;
    }

    public boolean isTradePostOwner(TradePost tradePost, Principal principal) {
        checkNotNull(tradePost, "Không tìm thấy bài đăng: " + tradePost.getId());
        checkPrincipal(principal);
        return tradePost.getUser() != null
            && tradePost.getUser().getUsername() != null
            && tradePost.getUser().getUsername().equals(principal.getName());
    }

    /** Kiểm tra quyền sở hữu */
    public void checkTradePostOwner(TradePost tradePost, Principal principal, String message) {
        checkNotNull(tradePost, "Không tìm thấy bài đăng: " + tradePost.getId());
        checkPrincipal(principal);
        if (!isTradePostOwner(tradePost, principal)) {
            throw new IllegalArgumentException(message);
        }
    }

    public void checkProjectOwner(Project project, Principal principal, String message) {
        checkNotNull(project, "Không tìm thấy dự án: " + project.getId());
        checkPrincipal(principal);
        ProjectMember projectMember = projectMemberRepository.findByProject_IdAndUser_Username(project.getId(), principal.getName())
                .orElseThrow(() -> new IllegalArgumentException(message));
        if (!Boolean.TRUE.equals(projectMember.getIsOwner())) {
            throw new IllegalArgumentException(message);
        }
    }

    public void checkProjectMember(Project project, Principal principal, String message) {
        checkNotNull(project, "Không tìm thấy dự án: " + project.getId());
        checkPrincipal(principal);
        projectMemberRepository.findByProject_IdAndUser_Username(project.getId(), principal.getName())
                .orElseThrow(() -> new IllegalArgumentException(message));
    }

    public boolean isAdminOrModerator(String username) {
        User user = checkExists(username, userRepository, "Không tìm thấy người dùng: " + username);
        return user.getRole().contains(Role.ADMIN) || user.getRole().contains(Role.MODERATOR);
    }

    /**
     * Kiểm tra người dùng đã đăng nhập VÀ có vai trò ADMIN/MODERATOR.
     * Ném IllegalArgumentException với message nếu không thoả — dùng tại tầng service.
     */
    public void checkAdminOrModerator(Principal principal, String message) {
        checkPrincipal(principal);
        if (!isAdminOrModerator(principal.getName())) {
            throw new IllegalArgumentException(message);
        }
    }

    public boolean hasMoreInteractions(Long tradePostId) {
        checkNotNull(tradePostId, "TradePost ID không được null");
        TradePost tradePost = checkExists(tradePostId, tradePostRepository, "Không tìm thấy TradePost: " + tradePostId);
        if (tradePost.getApplicationLimit() == null || tradePost.getApplicationLimit() < 0) {
            throw new IllegalArgumentException("Giới hạn nộp ứng tuyển của TradePost không hợp lệ");
        }
        return countValidTrades(tradePostId) < tradePost.getApplicationLimit();
    }

    /**
     * Các bước nghiệp vụ được coi là giao dịch "hợp lệ" (đã qua APPLICATION_PENDING).
     * Tính sẵn một lần: enum lưu STRING nên không thể so sánh `>` trong JPQL.
     */
    private static final List<TradeBusinessStep> VALID_TRADE_STEPS = java.util.Arrays
            .stream(TradeBusinessStep.values())
            .filter(step -> step.compareTo(TradeBusinessStep.APPLICATION_PENDING) > 0)
            .toList();

    /** Đếm giao dịch hợp lệ của một bài đăng bằng 1 câu COUNT (không load entity). */
    public int countValidTrades(Long tradePostId) {
        checkNotNull(tradePostId, "TradePost ID không được null");
        return (int) tradeRepository.countValidTrades(tradePostId, VALID_TRADE_STEPS);
    }

    /**
     * Đếm giao dịch hợp lệ của NHIỀU bài đăng bằng MỘT câu GROUP BY → Map(postId → số giao dịch).
     * Dùng khi map DTO cho cả trang danh sách (tránh 1 truy vấn cho mỗi bài đăng).
     */
    public java.util.Map<Long, Integer> countValidTradesByPostIds(java.util.Collection<Long> tradePostIds) {
        if (tradePostIds == null || tradePostIds.isEmpty()) {
            return java.util.Map.of();
        }
        java.util.Map<Long, Integer> counts = new java.util.HashMap<>();
        for (Object[] row : tradeRepository.countValidTradesByPostIds(tradePostIds, VALID_TRADE_STEPS)) {
            counts.put((Long) row[0], ((Number) row[1]).intValue());
        }
        return counts;
    }

    public void checkUrl(String website, String errorMessage) {
        if (website == null || !website.matches("^(https?://)?([\\da-z\\.-]+)\\.([a-z\\.]{2,6})([\\w \\.-]*)*[/]?.*$")) {
            throw new IllegalArgumentException(errorMessage);
        }
    }

    public void checkPositive(Number value, String message) {
        if (value == null || value.doubleValue() <= 0) {
            throw new IllegalArgumentException(message);
        }
    }

    /**
     * Kiểm tra một thời điểm phải ở TƯƠNG LAI (sau thời điểm hiện tại).
     * Dùng cho hạn chót (deadline) của công việc giao dịch và công việc dự án.
     */
    public LocalDateTime checkFutureDate(LocalDateTime time, String message) {
        if (time == null || !time.isAfter(LocalDateTime.now())) {
            throw new IllegalArgumentException(message);
        }
        return time;
    }

    /** Kiểm tra một ngày/giờ ({@link java.util.Date}) phải ở TƯƠNG LAI. */
    public Date checkFutureDate(Date time, String message) {
        if (time == null || !time.after(new Date())) {
            throw new IllegalArgumentException(message);
        }
        return time;
    }

    /**
     * Kiểm tra khoảng thời gian hợp lệ: ngày bắt đầu không được sau ngày kết thúc.
     * Bỏ qua nếu một trong hai mốc là null (chưa đặt).
     */
    public void checkStartBeforeEnd(Date start, Date end, String message) {
        if (start != null && end != null && start.after(end)) {
            throw new IllegalArgumentException(message);
        }
    }

    public void checkStringNotEmpty(String value, String message) {
        if (value == null || value.trim().isEmpty()) {
            throw new IllegalArgumentException(message);
        }
    }

    public void checkStringInRange(String value, Integer minLength, Integer maxLength, String message) {
        Integer min = minLength != null ? minLength : 0;
        Integer max = maxLength != null ? maxLength : Integer.MAX_VALUE;
        if (min > max) {
            throw new IllegalArgumentException("Chiều dài tối thiểu không thể lớn hơn chiều dài tối đa");
        }
        if (value == null || value.length() < min || value.length() > max) {
            throw new IllegalArgumentException(message);
        }
    }

    /** Độ dài tối đa của TIÊU ĐỀ bài đăng giao dịch & bài viết diễn đàn. */
    public static final int POST_TITLE_MAX_LENGTH = 256;

    /** Độ dài tối đa của NỘI DUNG bài đăng giao dịch & bài viết diễn đàn. */
    public static final int POST_CONTENT_MAX_LENGTH = 10000;

    /**
     * Kiểm tra TIÊU ĐỀ của bài đăng giao dịch / bài viết diễn đàn:
     * bắt buộc và không vượt quá {@value #POST_TITLE_MAX_LENGTH} ký tự.
     */
    public void checkPostTitle(String title) {
        checkStringNotEmpty(title, "Tiêu đề không được để trống");
        checkStringInRange(title.trim(), 1, POST_TITLE_MAX_LENGTH,
                "Tiêu đề không được vượt quá " + POST_TITLE_MAX_LENGTH + " ký tự");
    }

    /**
     * Kiểm tra NỘI DUNG của bài đăng giao dịch / bài viết diễn đàn:
     * bắt buộc và không vượt quá {@value #POST_CONTENT_MAX_LENGTH} ký tự.
     */
    public void checkPostContent(String content) {
        checkStringNotEmpty(content, "Nội dung không được để trống");
        checkStringInRange(content.trim(), 1, POST_CONTENT_MAX_LENGTH,
                "Nội dung không được vượt quá " + POST_CONTENT_MAX_LENGTH + " ký tự");
    }
}
