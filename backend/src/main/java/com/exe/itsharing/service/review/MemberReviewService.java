package com.exe.itsharing.service.review;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.review.MemberRatingDto;
import com.exe.itsharing.dto.review.MemberReviewDto;
import com.exe.itsharing.dto.review.MemberReviewRequest;
import com.exe.itsharing.entity.review.MemberReview;
import com.exe.itsharing.entity.trade.Trade;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.MemberReviewSource;
import com.exe.itsharing.enums.TradeBusinessStep;
import com.exe.itsharing.enums.entity.Role;
import com.exe.itsharing.repository.review.MemberReviewRepository;
import com.exe.itsharing.repository.trade.TradeRepository;
import com.exe.itsharing.repository.user.UserRepository;
import com.exe.itsharing.util.SafeUtils;
import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Nghiệp vụ ĐÁNH GIÁ THÀNH VIÊN (số sao + nhận xét).
 *
 * <p>Ai được đánh giá ai:
 * <ul>
 *   <li><b>Người tham gia giao dịch</b> (bên thuê = {@code trade.fromUser} và nhà cung cấp =
 *       {@code trade.toUser}) đánh giá lẫn nhau SAU KHI giao dịch đạt {@link TradeBusinessStep#COMPLETION};
 *       mỗi bên đánh giá được một lần cho mỗi giao dịch.</li>
 *   <li><b>ADMIN/MODERATOR</b> đánh giá một thành viên (MEMBER) bất kỳ lúc nào, mỗi quản trị viên
 *       một lượt cho mỗi thành viên.</li>
 * </ul>
 *
 * <p>Đánh giá là dữ liệu CỦA NGƯỜI ĐƯỢC ĐÁNH GIÁ: chỉ được tạo bởi người khác và không có API
 * cho phép chính họ sửa/xoá. Điểm trung bình + số lượt + số việc hoàn thành được tính lại từ
 * dữ liệu gốc mỗi khi hiển thị hồ sơ (không lưu bản sao để tránh lệch số liệu).
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class MemberReviewService {
    private static final int COMMENT_MAX_LENGTH = 1000;

    private final MemberReviewRepository memberReviewRepository;
    private final TradeRepository tradeRepository;
    private final UserRepository userRepository;
    private final ValidationUtils validationUtils;
    private final SafeUtils safeUtils;

    // ─────────────────────────── Đọc ───────────────────────────

    /** Danh sách đánh giá của một thành viên (mới nhất trước) — dùng cho trang cá nhân. */
    @Transactional
    public List<MemberReviewDto> findByTarget(String username) {
        validationUtils.checkStringNotEmpty(username, "Thiếu tên thành viên.");
        return memberReviewRepository.findByTarget_UsernameOrderByCreatedAtDescIdDesc(username.trim()).stream()
                .map(this::toDto)
                .toList();
    }

    /** Điểm trung bình + số lượt đánh giá + số giao dịch đã hoàn thành của một thành viên. */
    public MemberRatingDto ratingOf(String username) {
        validationUtils.checkStringNotEmpty(username, "Thiếu tên thành viên.");
        String target = username.trim();
        long count = memberReviewRepository.countByTarget_Username(target);
        double average = count == 0 ? 0d : memberReviewRepository.averageRatingOf(target);
        long completed = tradeRepository.countByToUser_UsernameAndBusinessStep(target, TradeBusinessStep.COMPLETION);
        return MemberRatingDto.builder()
                .username(target)
                .totalRating(count == 0 ? null : (float) (Math.round(average * 10d) / 10d))
                .reviewCount(count)
                .completedTasks(completed)
                .build();
    }

    /** Số sao người dùng hiện tại đã cho giao dịch này (null nếu chưa đánh giá). */
    public Integer ratingGivenForTrade(Long tradeId, String username) {
        if (tradeId == null || username == null) {
            return null;
        }
        return memberReviewRepository.findByTrade_IdAndReviewer_Username(tradeId, username)
                .map(MemberReview::getRating)
                .orElse(null);
    }

    // ─────────────────────────── Tạo đánh giá ───────────────────────────

    /**
     * Người tham gia giao dịch đánh giá chất lượng giao dịch sau khi giao dịch đã hoàn thành:
     * bên THUÊ (bên thanh toán) đánh giá nhà cung cấp và ngược lại. Mỗi bên đánh giá một lần.
     */
    @Transactional
    public MemberReviewDto createForTrade(Long tradeId, MemberReviewRequest request, Principal principal) {
        validationUtils.checkPrincipal(principal, "Bạn cần đăng nhập để đánh giá giao dịch.");
        if (tradeId == null) {
            throw new IllegalArgumentException("Thiếu mã giao dịch cần đánh giá.");
        }
        int rating = checkRating(request);
        String comment = normalizeComment(request);

        Trade trade = tradeRepository.findById(tradeId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy giao dịch: " + tradeId));
        if (trade.getBusinessStep() != TradeBusinessStep.COMPLETION) {
            throw new IllegalArgumentException(
                    "Chỉ có thể đánh giá sau khi giao dịch đã hoàn thành.");
        }
        User renter = trade.getFromUser();
        User provider = trade.getToUser();
        if (renter == null || provider == null) {
            throw new IllegalArgumentException("Giao dịch thiếu thông tin người tham gia.");
        }

        // Xác định người đánh giá → người được đánh giá (chỉ 2 bên của giao dịch)
        String current = principal.getName();
        User reviewer;
        User target;
        MemberReviewSource source;
        if (renter.getUsername().equals(current)) {
            reviewer = renter;
            target = provider;
            source = MemberReviewSource.RENTER;
        } else if (provider.getUsername().equals(current)) {
            reviewer = provider;
            target = renter;
            source = MemberReviewSource.PROVIDER;
        } else {
            throw new IllegalArgumentException("Chỉ người tham gia giao dịch mới có thể đánh giá giao dịch này.");
        }
        if (memberReviewRepository.existsByTrade_IdAndReviewer_Username(tradeId, current)) {
            throw new IllegalArgumentException("Bạn đã đánh giá giao dịch này rồi.");
        }
        return toDto(saveReview(target, reviewer, source, trade, rating, comment));
    }

    /**
     * ADMIN/MODERATOR đánh giá một thành viên (không gắn với giao dịch nào).
     */
    @Transactional
    public MemberReviewDto createByStaff(String targetUsername, MemberReviewRequest request, Principal principal) {
        validationUtils.checkPrincipal(principal, "Bạn cần đăng nhập để đánh giá thành viên.");
        validationUtils.checkStringNotEmpty(targetUsername, "Thiếu tên thành viên cần đánh giá.");
        int rating = checkRating(request);
        String comment = normalizeComment(request);

        User reviewer = userRepository.findById(principal.getName())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng: " + principal.getName()));
        if (!isStaff(reviewer)) {
            throw new IllegalArgumentException(
                    "Chỉ quản trị viên hoặc người quản lý mới có thể đánh giá thành viên.");
        }
        User target = userRepository.findById(targetUsername.trim())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy thành viên: " + targetUsername));
        if (target.getUsername().equals(reviewer.getUsername())) {
            throw new IllegalArgumentException("Bạn không thể tự đánh giá chính mình.");
        }
        if (isStaff(target)) {
            throw new IllegalArgumentException(
                    "Chỉ có thể đánh giá tài khoản thành viên, không đánh giá tài khoản quản trị.");
        }
        if (memberReviewRepository.existsByTarget_UsernameAndReviewer_UsernameAndSource(
                target.getUsername(), reviewer.getUsername(), MemberReviewSource.ADMIN)) {
            throw new IllegalArgumentException("Bạn đã đánh giá thành viên này rồi.");
        }
        return toDto(saveReview(target, reviewer, MemberReviewSource.ADMIN, null, rating, comment));
    }

    // ─────────────────────────── Nội bộ ───────────────────────────

    private MemberReview saveReview(User target, User reviewer, MemberReviewSource source, Trade trade,
            int rating, String comment) {
        MemberReview review = MemberReview.builder()
                .target(target)
                .reviewer(reviewer)
                .source(source)
                .trade(trade)
                .rating(rating)
                .comment(comment)
                .createdAt(LocalDateTime.now())
                .build();
        try {
            MemberReview saved = memberReviewRepository.save(review);
            log.info("MemberReviewService: {} ({}) đánh giá {} {} sao cho giao dịch {}",
                    reviewer.getUsername(), source, target.getUsername(), rating,
                    trade != null ? trade.getId() : "—");
            return saved;
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi lưu đánh giá: " + e.getMessage(), e);
        }
    }

    private int checkRating(MemberReviewRequest request) {
        if (request == null || request.rating() == null) {
            throw new IllegalArgumentException("Vui lòng chọn số sao đánh giá (1–5).");
        }
        int rating = request.rating();
        if (rating < 1 || rating > 5) {
            throw new IllegalArgumentException("Số sao đánh giá phải từ 1 đến 5.");
        }
        return rating;
    }

    private String normalizeComment(MemberReviewRequest request) {
        if (request == null || request.comment() == null || request.comment().isBlank()) {
            return null;
        }
        String comment = request.comment().trim();
        if (comment.length() > COMMENT_MAX_LENGTH) {
            throw new IllegalArgumentException(
                    "Nhận xét tối đa " + COMMENT_MAX_LENGTH + " ký tự.");
        }
        return comment;
    }

    private boolean isStaff(User user) {
        return user != null && user.getRole() != null
                && (user.getRole().contains(Role.ADMIN) || user.getRole().contains(Role.MODERATOR));
    }

    @Transactional
    public MemberReviewDto toDto(MemberReview entity) {
        if (entity == null) {
            return null;
        }
        User reviewer = entity.getReviewer();
        Trade trade = entity.getTrade();
        MemberReviewSource source = entity.getSource() != null ? entity.getSource() : MemberReviewSource.RENTER;
        return MemberReviewDto.builder()
                .id(entity.getId())
                .targetUsername(safeUtils.safe(() -> entity.getTarget().getUsername()))
                .targetFullname(safeUtils.safe(() -> entity.getTarget().getFullname()))
                .reviewerUsername(safeUtils.safe(() -> reviewer.getUsername()))
                .reviewerFullname(safeUtils.safe(() -> reviewer.getFullname()))
                .reviewerHasAvatar(safeUtils.safe(() -> reviewer.getAvatar() != null, false))
                .staffReviewer(isStaff(reviewer))
                .source(source.name())
                .sourceLabel(source.getLabel())
                .rating(entity.getRating())
                .comment(entity.getComment())
                .tradeId(trade != null ? trade.getId() : null)
                .tradePostId(safeUtils.safe(() -> trade.getTradePost().getId()))
                .tradePostTitle(safeUtils.safe(() -> trade.getTradePost().getTitle()))
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
