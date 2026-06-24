package com.exe.itsharing.dto.review;

import java.time.LocalDateTime;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class ReviewDto {
    private Long id;
    private Long postId;
    private String content;
    private Integer rating;
    private LocalDateTime createdAt;

    private String postTitle;
}
