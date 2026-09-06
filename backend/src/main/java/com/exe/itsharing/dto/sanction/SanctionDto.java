package com.exe.itsharing.dto.sanction;

import java.time.LocalDateTime;

import com.exe.itsharing.enums.entity.SanctionStatus;
import com.exe.itsharing.enums.entity.SanctionType;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Builder
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class SanctionDto {
    private Long id;
    private String username;
    private SanctionType type;
    private SanctionStatus status;
    private String reason;
    private String createdByUsername;
    private LocalDateTime createdAt;
    private LocalDateTime expiresAt;
}
