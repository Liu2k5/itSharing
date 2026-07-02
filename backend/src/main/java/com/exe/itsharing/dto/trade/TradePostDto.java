package com.exe.itsharing.dto.trade;

import java.time.LocalDateTime;
import java.util.List;

import com.exe.itsharing.enums.entity.TradePostType;
import com.exe.itsharing.enums.entity.TradeType;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class TradePostDto {
    private Long id;
    private String username;
    private TradePostType postType;
    private TradeType tradeType;
    private List<Long> skillId;
    private String title;
    private String content;
    private Integer minutes;
    private Long projectId;
    private LocalDateTime deadline;
    private Integer applicationLimit;
    private Integer applicationCount;
    private Long price;
    private List<TradeResourceDto> tradeResource;
    private boolean approved;
    private LocalDateTime createdAt;

    private String userFullName;
    private String postTypeString;
    private String tradeTypeString;
    private List<String> skillName;

}
