package com.exe.itsharing.dto.task;

import java.time.LocalDateTime;
import java.util.List;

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
    private Long price;
    private LocalDateTime deadline;
    private ResourceDto resource;
    private Boolean approved;
    private LocalDateTime createdAt;
}
