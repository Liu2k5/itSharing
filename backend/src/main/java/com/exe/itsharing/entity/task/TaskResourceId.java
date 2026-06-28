package com.exe.itsharing.entity.task;

import jakarta.persistence.Embeddable;
import lombok.Builder;
import lombok.Getter;

@Embeddable
@Builder
@Getter
public class TaskResourceId {
    private Long taskId;
    private Long resourceId;
}
