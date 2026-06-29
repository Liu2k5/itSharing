package com.exe.itsharing.dto.task;

import java.time.LocalDateTime;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class EvidenceDto {
    private Long id;
    private Long tradeId;
    private LocalDateTime submittedAt;
}
