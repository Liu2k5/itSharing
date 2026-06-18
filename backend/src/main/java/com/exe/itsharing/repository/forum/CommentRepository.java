package com.exe.itsharing.repository.forum;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.forum.Comment;

public interface CommentRepository extends JpaRepository<Comment, Long> {

}
