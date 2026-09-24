package com.exe.itsharing.repository.review;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.exe.itsharing.entity.review.MemberReview;
import com.exe.itsharing.enums.MemberReviewSource;

public interface MemberReviewRepository extends JpaRepository<MemberReview, Long> {

    /** Tất cả đánh giá của một thành viên (mới nhất trước). */
    List<MemberReview> findByTarget_UsernameOrderByCreatedAtDescIdDesc(String username);

    long countByTarget_Username(String username);

    /** Điểm trung bình (0 nếu chưa có đánh giá nào). */
    @Query("SELECT COALESCE(AVG(r.rating), 0) FROM MemberReview r WHERE r.target.username = :username")
    double averageRatingOf(@Param("username") String username);

    /** Đánh giá của chính người dùng cho một giao dịch (mỗi giao dịch 1 lần). */
    Optional<MemberReview> findByTrade_IdAndReviewer_Username(Long tradeId, String reviewerUsername);

    boolean existsByTrade_IdAndReviewer_Username(Long tradeId, String reviewerUsername);

    /** Đánh giá của quản trị viên dành cho một thành viên (mỗi quản trị viên 1 lần). */
    boolean existsByTarget_UsernameAndReviewer_UsernameAndSource(String username, String reviewerUsername,
            MemberReviewSource source);
}
