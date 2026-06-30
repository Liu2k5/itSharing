package com.exe.itsharing.dto.complaint;

import com.exe.itsharing.enums.entity.ComplaintStatus;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class ComplaintDto {
    private Long id;
    private Long tradeId;
    private ComplaintStatus status;
    private Long conversationId;
}
