package com.exe.itsharing.dto.trade;

import java.time.LocalDateTime;
import java.util.List;

import com.exe.itsharing.dto.resource.ResourceDto;
import com.exe.itsharing.enums.entity.TradePostType;
import com.exe.itsharing.enums.entity.TradeType;
import com.exe.itsharing.enums.entity.ProjectTaskStatus;
import com.exe.itsharing.enums.entity.ProjectType;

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
public class TradePostDto {
    private Long id;
    private String username;
    private TradePostType postType;
    private TradeType tradeType;
    private List<Long> skillId;
    private String title;
    private String content;
    private String url;
    private String resultUrl;
    private Integer minutes;
    private Long projectTaskId;
    private LocalDateTime deadline;
    private Integer applicationLimit;
    private Long price;
    private ResourceDto resource;
    /** Id tài nguyên ảnh minh họa (null nếu bài không có ảnh) — dùng để hiển thị/api/trade-post/{id}/image. */
    private Long imageId;
    /** Tên tệp ảnh minh họa (dùng làm alt text). */
    private String imageName;
    private Long conversationId;
    private Boolean approved;
    private Boolean closed;
    private LocalDateTime createdAt;

    private String userFullName;
    private String postTypeString;
    private String tradeTypeString;
    private List<String> skillName;
    private String projectName;
    private String projectDescription;
    private String projectWebsite;
    private ProjectType projectType;
    private String projectTaskTitle;
    private ProjectTaskStatus projectTaskStatus;
    private Integer applicationCount;
    /**
     * Giao dịch của CHÍNH người đang xem trên bài đăng này (nếu có) — FE dùng làm `tradeId`
     * cho các nút nghiệp vụ ở TRANG DANH SÁCH để hiển thị đúng bước hiện tại (giống trang chi tiết).
     * Null khi người xem chưa tham gia giao dịch nào trên bài đăng.
     */
    private Long myTradeId;

}
