package com.exe.itsharing.repository.forum;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.forum.ForumPost;

public interface ForumPostRepository extends JpaRepository<ForumPost, Long> {

    /** Bài viết diễn đàn có chứa tài nguyên (để gỡ khỏi danh sách khi xóa resource). */
    List<ForumPost> findByResources_Id(Long resourceId);

}
