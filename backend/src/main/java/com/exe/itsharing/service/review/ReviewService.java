package com.exe.itsharing.service.review;

import java.security.Principal;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.review.ReviewDto;
import com.exe.itsharing.entity.review.Review;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.review.ReviewRepository;
import com.exe.itsharing.util.SafeUtils;
import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ReviewService implements DtoMapping<Review, ReviewDto> {
    private final ValidationUtils validationUtils;
    private final ReviewRepository reviewRepository;
    private final SafeUtils safeUtils;

    @Override
    @Transactional
    public ReviewDto toDto(Review entity) {
        if (entity == null) {
            return null;
        }
        
        return ReviewDto.builder()
                .id(entity.getId())
                .postId(safeUtils.safe(() -> entity.getPost().getId()))
                .content(entity.getContent())
                .rating(entity.getRating())
                .createdAt(entity.getCreatedAt())
                .postTitle(safeUtils.safe(() -> entity.getPost().getTitle()))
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

    public List<Review> findByPostId(Long postId) {
        return reviewRepository.findByPost_Id(postId);
    }

    @Transactional
    public ReviewDto create(Long postId, ReviewDto reviewDto, Principal principal) {
        validationUtils.checkPrincipal(principal, "Người dùng phải đăng nhập để tạo đánh giá.");
        validationUtils.checkNotNull(reviewDto, "Review data mustnt be null.");
        Review review = toEntity(reviewDto);
        try {
            reviewRepository.save(review);
            return reviewDto;
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi tạo đánh giá: " + e.getMessage(), e);
        }
    }
}
