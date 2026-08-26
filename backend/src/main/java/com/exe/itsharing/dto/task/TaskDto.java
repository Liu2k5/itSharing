package com.exe.itsharing.dto.task;

import java.time.LocalDateTime;

import com.exe.itsharing.dto.resource.ResourceDto;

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
public class TaskDto {
    private Long id;
    private Long tradeId;
    private String description;
    private LocalDateTime deadline;
    private ResourceDto resource;
    private Boolean approved;
    private String rejectedReason;
    private LocalDateTime createdAt;
}
