package com.exe.itsharing.dto.task;

import java.time.LocalDateTime;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class EvidenceDto {
    private Long id;
    private Long postId;
    private String submitterUsername;
    private String resourceUrl;
    private LocalDateTime submittedAt;

    private String postTitle;
    private String submitterFullname;
}
