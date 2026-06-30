package com.exe.itsharing.dto.complaint;

import java.util.List;

import com.exe.itsharing.dto.message.MessageDto;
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
