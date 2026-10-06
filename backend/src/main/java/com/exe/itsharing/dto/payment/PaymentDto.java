package com.exe.itsharing.dto.payment;

import java.time.LocalDateTime;

import com.exe.itsharing.enums.PaymentStatus;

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
public class PaymentDto {
    private Long id;
    private Long tradeId;
    private String fromUsername;
    private String toUsername;
    private Long amount;
    private String bankBin;
    private String bankCode;
    private String accountNumber;
    private String accountName;
    private String content;
    private Long payosOrderCode;
    private String payosLinkId;
    private String checkoutUrl;
    private String qrImageUrl;
    private PaymentStatus status;
    private Boolean transferConfirmed;
    private LocalDateTime createdAt;
    private LocalDateTime paidAt;
    private String bankTransactionId;
}
