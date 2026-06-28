package com.exe.itsharing.dto.task;

import java.time.LocalDateTime;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class TaskResourceDto {
    private Long taskId;
    private Long resourceId;
}
