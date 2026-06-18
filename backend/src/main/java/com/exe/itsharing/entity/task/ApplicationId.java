package com.exe.itsharing.entity.task;

import jakarta.persistence.Embeddable;

@Embeddable
public class ApplicationId {
    private String username;
    private Long requestId;
}
