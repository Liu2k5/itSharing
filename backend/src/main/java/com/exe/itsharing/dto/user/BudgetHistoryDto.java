package com.exe.itsharing.dto.user;

import java.time.LocalDateTime;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class BudgetHistoryDto {
    private Long id;
    private String username;
    private Long amount;
    private String reason;
    private LocalDateTime createdAt;
}
