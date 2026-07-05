package com.exe.itsharing.dto.trade;

import java.time.LocalDateTime;

import com.exe.itsharing.enums.entity.AttachmentPaymentType;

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
public class TradeResourceDto {
    private Long id;
    private String mimeType;
    private String url;
    private String name;
    private Long size;
    private LocalDateTime createdAt;
    private AttachmentPaymentType type;
}
