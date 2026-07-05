package com.exe.itsharing.dto.task;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Builder
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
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
