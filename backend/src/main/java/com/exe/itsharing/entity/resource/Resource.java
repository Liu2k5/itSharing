package com.exe.itsharing.entity.resource;

import java.io.Serializable;
import java.time.LocalDateTime;

import com.exe.itsharing.enums.StorageBucket;

import jakarta.persistence.Column;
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

    /** Người dùng đã tải tệp này lên (để lọc "nội dung của tôi"). Null với dữ liệu mẫu. */
    @Column(length = 100)
    private String ownerUsername;

    private LocalDateTime createdAt;
}
