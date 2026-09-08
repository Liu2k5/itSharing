package com.exe.itsharing.repository.forum;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.forum.Comment;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findByPost_Id(Long postId);

    List<Comment> findByParent_Id(Long parentId);

    /** Bình luận có chứa tài nguyên (để gỡ khỏi danh sách khi xóa resource). */
    List<Comment> findByResources_Id(Long resourceId);
}
