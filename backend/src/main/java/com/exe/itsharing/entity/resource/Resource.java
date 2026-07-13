package com.exe.itsharing.entity.resource;

import java.io.Serializable;
import java.time.LocalDateTime;

import com.exe.itsharing.enums.StorageBucket;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Resource implements Serializable {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String mimeType;

    @Enumerated(EnumType.STRING)
    private StorageBucket bucket;

    private String key;

    private String name;

    private Long size;

    private LocalDateTime createdAt;
}
