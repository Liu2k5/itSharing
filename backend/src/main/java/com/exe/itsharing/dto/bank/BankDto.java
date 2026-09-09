package com.exe.itsharing.dto.bank;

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
public class BankDto {
    private String bin;
    private String code;
    private String name;
    private String shortName;
    private String logo;
}
