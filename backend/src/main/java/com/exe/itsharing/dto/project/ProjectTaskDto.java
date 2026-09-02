package com.exe.itsharing.dto.project;

import java.util.Date;
import java.util.List;

import com.exe.itsharing.enums.entity.ProjectTaskStatus;
import com.exe.itsharing.enums.entity.Stage;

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
public class ProjectTaskDto {
    private Long id;
    private Long projectId;
    private String assigneeUsername;
    private String title;
    private String description;
    private Stage stage;
    private ProjectTaskStatus status;
    private Date startDate;
    private Date endDate;
    private Date completedDate;

    private String projectName;
    private String statusString;
    private String stageString;

    // Các bài đăng (TradePost) đang theo dõi task này (nếu có)
    private List<Long> tradePostIds;
    private List<String> tradePostTitles;
}
