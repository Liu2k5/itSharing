package com.exe.itsharing.service.project;

import java.util.Date;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.project.ProjectTaskDto;
import com.exe.itsharing.entity.project.Project;
import com.exe.itsharing.entity.project.ProjectTask;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.ProjectTaskStatus;
import com.exe.itsharing.enums.entity.Stage;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.project.ProjectRepository;
import com.exe.itsharing.repository.project.ProjectTaskRepository;
import com.exe.itsharing.repository.user.UserRepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProjectTaskService implements DtoMapping<ProjectTask, ProjectTaskDto> {
    private final ProjectTaskRepository projectTaskRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public ProjectTaskDto toDto(ProjectTask entity) {
        if (entity == null) {
            return null;
        }
        return ProjectTaskDto.builder()
                .id(entity.getId())
                .projectId(entity.getProject() != null ? entity.getProject().getId() : null)
                .assigneeUsername(entity.getAssignee() != null ? entity.getAssignee().getUsername() : null)
                .title(entity.getTitle())
                .description(entity.getDescription())
                .stage(entity.getStage())
                .status(entity.getStatus())
                .startDate(entity.getStartDate())
                .endDate(entity.getEndDate())
                .completedDate(entity.getCompletedDate())
                .projectName(entity.getProject() != null ? entity.getProject().getName() : null)
                .statusString(entity.getStatus() != null ? entity.getStatus().name() : null)
                .stageString(entity.getStage() != null ? entity.getStage().name() : null)
                .build();
    }

    @Override
    public ProjectTask toEntity(ProjectTaskDto dto) {
        if (dto == null) {
            return null;
        }
        Project project = dto.getProjectId() != null
                ? projectRepository.findById(dto.getProjectId()).orElse(null)
                : null;
        return ProjectTask.builder()
                .id(dto.getId())
                .project(project)
                .title(dto.getTitle())
                .description(dto.getDescription())
                .stage(dto.getStage())
                .status(dto.getStatus())
                .startDate(dto.getStartDate())
                .endDate(dto.getEndDate())
                .completedDate(dto.getCompletedDate())
                .build();
    }

    public List<ProjectTask> findByProjectId(Long projectId) {
        return projectTaskRepository.findByProject_Id(projectId);
    }

    public List<ProjectTaskDto> findDtosByProjectId(Long projectId) {
        return findByProjectId(projectId).stream()
                .map(this::toDto)
                .toList();
    }

    public ProjectTask findById(Long id) {
        if (id == null) {
            return null;
        }
        return projectTaskRepository.findById(id).orElse(null);
    }

    public ProjectTask findFirstByProjectId(Long projectId) {
        return findByProjectId(projectId).stream()
                .findFirst()
                .orElse(null);
    }

    /**
     * Khi tạo TradePost gắn với ProjectTask: gán người tạo TradePost làm assignee
     * (dưới dạng ProjectMember của dự án) và chuyển trạng thái task sang PROCESSING.
     */
    @Transactional
    public void assignToCreator(Long projectTaskId, String username) {
        if (projectTaskId == null) {
            return;
        }
        ProjectTask task = projectTaskRepository.findById(projectTaskId).orElse(null);
        if (task == null || task.getProject() == null) {
            return;
        }
        // assignee = người tạo TradePost (chính là user hiện tại)
        User user = userRepository.findById(username).orElse(null);
        if (user != null) {
            task.setAssignee(user);
        }
        task.setStatus(ProjectTaskStatus.PROCESSING);
        if (task.getStartDate() == null) {
            task.setStartDate(new Date());
        }
        projectTaskRepository.save(task);
    }

    @Transactional
    public void init() {
        if (projectTaskRepository.count() == 0) {
            Project project1 = projectRepository.findByName("Dự án quản lý bán hàng").orElse(null);
            Project project2 = projectRepository.findByName("Dự án mẫu").orElse(null);
            Project project3 = projectRepository.findByName("Dự án mẫu 3").orElse(null);
            if (project1 == null || project2 == null || project3 == null) {
                return;
            }

            projectTaskRepository.saveAll(List.of(
                    ProjectTask.builder()
                            .project(project1)
                            .title("Thiết kế cơ sở dữ liệu bán hàng")
                            .description("Thiết kế bảng, quan hệ và tối ưu truy vấn cho hệ thống quản lý bán hàng.")
                            .stage(Stage.MVP)
                            .status(ProjectTaskStatus.TODO)
                            .build(),
                    ProjectTask.builder()
                            .project(project1)
                            .title("Xây dựng API quản lý đơn hàng")
                            .description("Triển khai REST API CRUD cho đơn hàng, khách hàng, sản phẩm.")
                            .stage(Stage.MVP)
                            .status(ProjectTaskStatus.TODO)
                            .build(),
                    ProjectTask.builder()
                            .project(project2)
                            .title("Khảo sát nhu cầu người dùng")
                            .description("Thu thập ý kiến người dùng cho phiên bản đầu tiên.")
                            .stage(Stage.IDEA)
                            .status(ProjectTaskStatus.TODO)
                            .build(),
                    ProjectTask.builder()
                            .project(project2)
                            .title("Phát triển trang landing page")
                            .description("Xây dựng trang giới thiệu sản phẩm.")
                            .stage(Stage.IDEA)
                            .status(ProjectTaskStatus.TODO)
                            .build(),
                    ProjectTask.builder()
                            .project(project3)
                            .title("Phân tích dữ liệu mẫu")
                            .description("Chạy thử nghiệm và phân tích dữ liệu ban đầu.")
                            .stage(Stage.BETA)
                            .status(ProjectTaskStatus.TODO)
                            .build(),
                    ProjectTask.builder()
                            .project(project3)
                            .title("Báo cáo kết quả thử nghiệm")
                            .description("Tổng hợp kết quả và đề xuất cải tiến.")
                            .stage(Stage.BETA)
                            .status(ProjectTaskStatus.TODO)
                            .build()
            ));
            log.info("Initialized {} project tasks", 6);
        }
    }
}
