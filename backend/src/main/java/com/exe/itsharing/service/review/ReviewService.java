package com.exe.itsharing.service.review;

import java.security.Principal;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.review.ReviewDto;
import com.exe.itsharing.entity.review.Review;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.review.ReviewRepository;
import com.exe.itsharing.util.Utils;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ReviewService implements DtoMapping<Review, ReviewDto> {
    private final ReviewRepository reviewRepository;
    private final Utils utils;

    @Override
    public ReviewDto toDto(Review entity) {
        if (entity == null) {
            return null;
        }
        
        return ReviewDto.builder()
                .id(entity.getId())
                .postId(utils.safe(() -> entity.getPost().getId()))
                .content(entity.getContent())
                .rating(entity.getRating())
                .createdAt(entity.getCreatedAt())
                .postTitle(utils.safe(() -> entity.getPost().getTitle()))
                .build();
    }

    @Override
    public Review toEntity(ReviewDto dto) {
        if (dto == null) {
            return null;
        }
        
        return Review.builder()
                .id(dto.getId())
                .content(dto.getContent())
                .rating(dto.getRating())
                .createdAt(dto.getCreatedAt())
                .build();
    }

    public List<ReviewDto> findByPostId(Long postId) {
        List<Review> reviews = reviewRepository.findByPost_Id(postId);
        return reviews.stream()
                .map(this::toDto)
                .toList();
    }

    public ReviewDto create(Long postId, ReviewDto reviewDto, Principal principal) {
        if (principal == null) {
            throw new IllegalArgumentException("User must be authenticated to create a review.");
        }
        if (reviewDto == null) {
            throw new IllegalArgumentException("Review data must not be null.");
        }
        Review review = toEntity(reviewDto);
        reviewRepository.save(review);
        return reviewDto;
    }
}
