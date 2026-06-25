package com.exe.itsharing.dto.task;

import java.time.LocalDateTime;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class TaskDto {
    private Long id;
    private Long postId;
    private String applicantUsername;
    private Long price;
    private LocalDateTime deadline;
    private Boolean approved;
    private LocalDateTime createdAt;

    private String postTitle;
    private String applicantFullname;
}
