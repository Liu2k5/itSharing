package com.exe.itsharing.dto.resource;

import java.time.LocalDateTime;

import com.exe.itsharing.enums.StorageBucket;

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
public class ResourceDto {
    private Long id;
    private String mimeType;
    private StorageBucket bucket;
    private String key;
    private String name;
    private Long size;
    private String ownerUsername;
    private LocalDateTime createdAt;
}
