package com.exe.itsharing.dto.trade;

import java.time.LocalDateTime;

import com.exe.itsharing.enums.entity.AttachmentPaymentType;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class TradeResourceDto {
    private Long id;
    private String mimeType;
    private String url;
    private String name;
    private Long size;
    private LocalDateTime createdAt;
    private AttachmentPaymentType type;
}
