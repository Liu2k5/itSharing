package com.exe.itsharing.dto.resource;

import java.time.LocalDateTime;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class ResourceDto {
    private Long id;
    private String username;
    private String mimeType;
    private String url;
    private String name;
    private Long size;
    private LocalDateTime createdAt;
}
