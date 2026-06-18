package com.exe.itsharing.entity.user;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Builder;
import lombok.Data;

@Entity
@Data
@Builder
public class BucketHistory {
    @Id
    private Long id;

    @ManyToOne
    @JoinColumn(name = "username")
    private User user;

    private Long amount;

    private String reason;

    private LocalDateTime createdAt;
}
