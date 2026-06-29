package com.exe.itsharing.dto.task;

import java.time.LocalDateTime;
import java.util.List;

import com.exe.itsharing.dto.resource.ResourceDto;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class TaskDto {
    private Long id;
    private Long tradeId;
    private Long price;
    private LocalDateTime deadline;
    private List<ResourceDto> resource;
    private Boolean approved;
    private LocalDateTime createdAt;
}
