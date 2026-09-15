package com.exe.itsharing.repository.forum;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.forum.ForumPost;

public interface ForumPostRepository extends JpaRepository<ForumPost, Long> {

    /** Bài viết diễn đàn có chứa tài nguyên (để gỡ khỏi danh sách khi xóa resource). */
    List<ForumPost> findByResources_Id(Long resourceId);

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
