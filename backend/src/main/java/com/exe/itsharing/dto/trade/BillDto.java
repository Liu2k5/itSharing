package com.exe.itsharing.dto.trade;


import java.time.LocalDateTime;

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
public class BillDto {
    private Long id;
    private String tradePostTitle;
    private Long amount;
    private String bankBin;
    private String bankAccountNumber;
    private LocalDateTime createdAt;
}
