package com.exe.itsharing.dto.resource;

import java.time.LocalDateTime;

import com.exe.itsharing.enums.StorageBucket;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class ResourceDto {
    private Long id;
    private String mimeType;
    private StorageBucket bucket;
    private String key;
    private String name;
    private Long size;
    private LocalDateTime createdAt;
}
