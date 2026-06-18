package com.exe.itsharing.repository.forum;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.forum.ForumPost;

public interface ForumPostRepository extends JpaRepository<ForumPost, Long> {

}
