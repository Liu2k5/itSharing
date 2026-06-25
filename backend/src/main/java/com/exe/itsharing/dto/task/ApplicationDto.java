package com.exe.itsharing.dto.task;

import java.time.LocalDateTime;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class ApplicationDto {
    private String applicantUsername;
    private Long postId;
    private String message;
    private Long price;
    private LocalDateTime deadline;
    private Boolean approved;
    private LocalDateTime createdAt;

    private String applicantFullname;
    private String postTitle;
}
