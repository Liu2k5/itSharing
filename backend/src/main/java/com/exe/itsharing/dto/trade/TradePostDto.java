package com.exe.itsharing.dto.trade;

import java.time.LocalDateTime;
import java.util.List;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class TradePostDto {
    private Long id;
    private String username;
    private Long postTypeId;
    private Long typeId;
    private List<Long> skillId;
    private String title;
    private String content;
    private Integer minutes;
    private String resourceUrl;
    private Long projectId;
    private LocalDateTime deadline;
    private Integer applicationLimit;
    private Integer applicationCount;
    private Long price;
    private boolean approved;
    private LocalDateTime createdAt;

    private String userFullName;
    private String postType;
    private String tradeType;
    private List<String> skillName;

}
