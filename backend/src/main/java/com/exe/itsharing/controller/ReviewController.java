package com.exe.itsharing.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.review.ReviewDto;
import com.exe.itsharing.service.review.ReviewService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.REVIEW)
public class ReviewController {
    private final ReviewService reviewService;

    @GetMapping("/{postId}")
    public List<ReviewDto> getReviewsByPostId(@PathVariable Long postId) {
        return reviewService.findByPostId(postId).stream()
        .map(reviewService::toDto)
                .toList();
    }

    @PostMapping("/{postId}")
    public ReviewDto createReview(@PathVariable Long postId, @RequestBody ReviewDto reviewDto, Principal principal) {
        return reviewService.create(postId, reviewDto, principal);
    }
}
