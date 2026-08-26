package com.exe.itsharing.dto.task;

import java.time.LocalDateTime;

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
public class EvidenceDto {
    private Long id;
    private Long tradeId;
    private String description;
    private Long resourceId;
    private Boolean approved;
    private String rejectedReason;
    private LocalDateTime submittedAt;
}
