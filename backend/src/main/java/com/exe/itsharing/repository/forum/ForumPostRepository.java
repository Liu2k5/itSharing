package com.exe.itsharing.repository.forum;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.forum.ForumPost;

public interface ForumPostRepository extends JpaRepository<ForumPost, Long> {

    /** Bài viết diễn đàn có chứa tài nguyên (để gỡ khỏi danh sách khi xóa resource). */
    List<ForumPost> findByResources_Id(Long resourceId);

    /**
     * Tất cả bài diễn đàn, MỚI NHẤT trước (createdAt giảm dần, cùng thời điểm thì id giảm dần).
     * Dùng cho danh sách công khai ở trang /forum — trước đây gọi findAll() không có ORDER BY
     * nên bài cũ nhất lại hiện đầu danh sách.
     */
    List<ForumPost> findAllByOrderByCreatedAtDescIdDesc();

    /** Số bài diễn đàn của người dùng từ một mốc thời gian (dùng cho hạn mức theo tháng). */
    long countByAuthor_UsernameAndCreatedAtGreaterThanEqual(String username, java.time.LocalDateTime from);

    /** Bài viết diễn đàn đang chờ duyệt (chưa duyệt hoặc bị từ chối) — Moderator xử lý. */
    @org.springframework.data.jpa.repository.Query("""
            SELECT post FROM ForumPost post
            WHERE post.approved IS NULL OR post.approved = false
            ORDER BY post.createdAt DESC, post.id DESC
            """)
    List<ForumPost> findPending();

}
