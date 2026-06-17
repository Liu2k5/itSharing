package com.exe.itsharing.entity.application;

import jakarta.persistence.Embeddable;

@Embeddable
public class ApplicationId {
    private String username;
    private Long requestId;
}
