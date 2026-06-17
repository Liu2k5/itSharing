package com.exe.itsharing.entity.project;

import jakarta.persistence.Embeddable;

@Embeddable
public class ProjectMemberId {
    private Long projectId;
    private String username;
}
