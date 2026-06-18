package com.exe.itsharing.repository.review;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.review.Review;

public interface ReviewRepository extends JpaRepository<Review, Long> {

}
