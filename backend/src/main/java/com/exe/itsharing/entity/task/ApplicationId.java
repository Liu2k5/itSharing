package com.exe.itsharing.entity.task;

import jakarta.persistence.Embeddable;
import lombok.Builder;

@Embeddable
@Builder
public class ApplicationId {
    private String username;
    private Long postId;
}
