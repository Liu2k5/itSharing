package com.exe.itsharing.service.project;

import java.security.Principal;
import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.project.ProjectTaskDto;
import com.exe.itsharing.dto.project.ProjectTrackingDto;
import com.exe.itsharing.entity.project.Project;
import com.exe.itsharing.entity.project.ProjectMember;
import com.exe.itsharing.entity.project.ProjectTask;
import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.entity.ProjectTaskStatus;
import com.exe.itsharing.enums.entity.Stage;
import com.exe.itsharing.event.project.ProjectTaskAssignedEvent;
import com.exe.itsharing.event.project.ProjectTaskDeadlineEvent;
import com.exe.itsharing.event.project.ProjectTaskStatusChangedEvent;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.project.ProjectMemberRepository;
import com.exe.itsharing.repository.project.ProjectRepository;
import com.exe.itsharing.repository.project.ProjectTaskRepository;
import com.exe.itsharing.repository.trade.TradePostRepository;
import com.exe.itsharing.repository.user.UserRepository;
import com.exe.itsharing.util.SafeUtils;
import com.exe.itsharing.util.ValidationUtils;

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
    private final ProjectMemberRepository projectMemberRepository;
    private final TradePostRepository tradePostRepository;
    private final ValidationUtils validationUtils;
    private final ApplicationEventPublisher applicationEventPublisher;
    private final SafeUtils safeUtils;

    @Override
    @Transactional
    public ProjectTaskDto toDto(ProjectTask entity) {
        if (entity == null) {
            return null;
        }
        return ProjectTaskDto.builder()
                .id(entity.getId())
                .projectId(safeUtils.safe(() -> entity.getProject().getId()))
                .assigneeUsername(safeUtils.safe(() -> entity.getAssignee().getUsername()))
                .title(entity.getTitle())
                .description(entity.getDescription())
                .stage(entity.getStage())
                .status(entity.getStatus())
                .startDate(entity.getStartDate())
                .endDate(entity.getEndDate())
                .completedDate(entity.getCompletedDate())
                .projectName(safeUtils.safe(() -> entity.getProject().getName()))
                .statusString(safeUtils.safe(() -> entity.getStatus().name()))
                .stageString(safeUtils.safe(() -> entity.getStage().name()))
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
        validationUtils.checkNotNull(projectId, "projectId không được null");
        validationUtils.checkExists(projectId, projectRepository, "Không tìm thấy dự án: " + projectId);
        return projectTaskRepository.findByProject_Id(projectId);
    }

    public List<ProjectTaskDto> findDtosByProjectId(Long projectId) {
        return findByProjectId(projectId).stream()
                .map(this::toDto)
                .toList();
    }

    /** Danh sách công việc của dự án (người gọi phải là thành viên của dự án). */
    public List<ProjectTaskDto> findDtosByProjectId(Long projectId, Principal principal) {
        Project project = validationUtils.checkExists(projectId, projectRepository,
                "Không tìm thấy dự án: " + projectId);
        validationUtils.checkProjectMember(project, principal, "Bạn không phải thành viên của dự án này");
        return findDtosByProjectId(projectId);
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
        User user = validationUtils.checkExists(username, userRepository, "Không tìm thấy người dùng: " + username);
        task.setAssignee(user);
        task.setStatus(ProjectTaskStatus.PROCESSING);
        if (task.getStartDate() == null) {
            task.setStartDate(new Date());
        }
        try {
            projectTaskRepository.save(task);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi gán công việc cho người tạo bài đăng: " + e.getMessage(), e);
        }
    }

    /**
     * Theo dõi tiến độ dự án: trả về các dự án mà user hiện tại là thành viên/chủ sở hữu,
     * kèm danh sách công việc (ProjectTask) và bài đăng (TradePost) đang theo dõi từng task.
     */
    @Transactional
    public List<ProjectTrackingDto> getTracking(Principal principal) {
        validationUtils.checkPrincipal(principal);
        String username = principal.getName();
        return projectMemberRepository.findByUser_Username(username).stream()
                .map(ProjectMember::getProject)
                .distinct()
                .map(p -> buildTrackingDto(p, username))
                .toList();
    }

    /** Trả về tiến độ của MỘT dự án theo projectId (user phải là thành viên/chủ sở hữu). */
    @Transactional
    public ProjectTrackingDto getTrackingByProject(Long projectId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        Project project = validationUtils.checkExists(projectId, projectRepository, "Không tìm thấy dự án: " + projectId);
        projectMemberRepository.findByProject_IdAndUser_Username(projectId, principal.getName())
                .orElseThrow(() -> new IllegalArgumentException("Bạn không phải thành viên của dự án này"));
        return buildTrackingDto(project, principal.getName());
    }

    private ProjectTrackingDto buildTrackingDto(Project project, String username) {
        List<ProjectTaskDto> tasks = projectTaskRepository.findByProject_Id(project.getId()).stream()
                .map(this::toDtoWithTradePost)
                .toList();
        return ProjectTrackingDto.builder()
                .projectId(project.getId())
                .projectName(project.getName())
                .projectType(project.getType())
                .projectStatus(project.getStatus())
                .isOwner(isProjectOwner(project, username))
                .tasks(tasks)
                .build();
    }

    private ProjectTaskDto toDtoWithTradePost(ProjectTask task) {
        ProjectTaskDto dto = toDto(task);
        List<TradePost> posts = tradePostRepository.findByProjectTask_IdOrderByIdDesc(task.getId());
        dto.setTradePostIds(posts.stream()
                .map(TradePost::getId)
                .toList());
        dto.setTradePostTitles(posts.stream()
                .map(TradePost::getTitle)
                .collect(Collectors.toList()));
        return dto;
    }

    @Transactional
    public ProjectTaskDto getTaskDto(Long id) {
        ProjectTask task = findById(id);
        return task == null ? null : toDtoWithTradePost(task);
    }

    @Transactional
    public ProjectTaskDto getTaskDto(Long id, Principal principal) {
        validationUtils.checkPrincipal(principal);
        ProjectTask task = validationUtils.checkExists(id, projectTaskRepository, "Không tìm thấy công việc: " + id);
        validationUtils.checkProjectMember(task.getProject(), principal, "Bạn không phải thành viên của dự án này");
        return toDtoWithTradePost(task);
    }

    /**
     * Các trạng thái có thể chuyển tới của một công việc (kiểm tra quyền thành viên dự án tại service).
     */
    @Transactional
    public List<ProjectTaskStatus> getNextStatusesForTask(Long id, Principal principal) {
        ProjectTaskDto task = getTaskDto(id, principal);
        if (task == null) {
            return List.of();
        }
        return getNextStatuses(task.getStatus());
    }

    /**
     * Hàm chuyển trạng thái: nhận trạng thái hiện tại, trả về các trạng thái có thể chuyển tới.
     */
    public List<ProjectTaskStatus> getNextStatuses(ProjectTaskStatus current) {
        if (current == null) {
            return List.of();
        }
        switch (current) {
            case TODO:
                return List.of(ProjectTaskStatus.PROCESSING, ProjectTaskStatus.CANCELLED);
            case PROCESSING:
                return List.of(ProjectTaskStatus.DONE, ProjectTaskStatus.CANCELLED);
            case CANCELLED:
                return List.of(ProjectTaskStatus.TODO);
            case DONE:
                return List.of(); // trạng thái cuối
            default:
                return List.of();
        }
    }

    /** Cập nhật trạng thái task, chỉ cho phép chuyển sang trạng thái hợp lệ theo getNextStatuses. */
    @Transactional
    public ProjectTaskDto updateStatus(Long taskId, ProjectTaskStatus newStatus, Principal principal) {
        validationUtils.checkNotNull(taskId, "taskId");
        validationUtils.checkNotNull(newStatus, "newStatus");
        validationUtils.checkPrincipal(principal);

        ProjectTask task = projectTaskRepository.findById(taskId).orElse(null);
        if (task == null) {
            throw new IllegalArgumentException("Không tìm thấy công việc: " + taskId);
        }

        validationUtils.checkNotNull(task.getAssignee(), "Task chưa được giao cho người dùng nào");
        if (!task.getAssignee().getUsername().equals(principal.getName())) {
            throw new IllegalArgumentException("Chỉ người được giao công việc mới được cập nhật trạng thái");
        }

        ProjectTaskStatus current = task.getStatus();
        List<ProjectTaskStatus> allowed = getNextStatuses(current);
        if (!allowed.contains(newStatus)) {
            throw new IllegalArgumentException(
                    "Không thể chuyển từ " + current + " sang " + newStatus
                    + ". Các trạng thái hợp lệ: " + allowed);
        }
        task.setStatus(newStatus);
        if (newStatus == ProjectTaskStatus.DONE) {
            task.setCompletedDate(new Date());
        } else {
            task.setCompletedDate(null);
        }
        if (newStatus == ProjectTaskStatus.PROCESSING && task.getStartDate() == null) {
            task.setStartDate(new Date());
        }
        try {
            projectTaskRepository.save(task);

            // Phát sự kiện để listener thông báo cho chủ dự án khi người được giao cập nhật trạng thái
            applicationEventPublisher.publishEvent(new ProjectTaskStatusChangedEvent(
                    safeUtils.safe(() -> task.getProject().getId()),
                    task.getId(),
                    principal.getName(),
                    task.getTitle(),
                    safeUtils.safe(() -> task.getProject().getName(), ""),
                    newStatus));
            return toDtoWithTradePost(task);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi cập nhật trạng thái công việc #" + taskId + ": " + e.getMessage(), e);
        }
    }

    // ─── Quét deadline công việc dự án (dùng cho job định kỳ) ────────────────────

    /** Trạng thái còn phải theo dõi deadline — bỏ qua công việc đã hoàn thành / đã huỷ. */
    private static final List<ProjectTaskStatus> OPEN_TASK_STATUSES =
            List.of(ProjectTaskStatus.TODO, ProjectTaskStatus.PROCESSING);

    /** Số giờ trước hạn chót để nhắc "sắp đến hạn". */
    private static final long UPCOMING_DEADLINE_HOURS = 24;

    /**
     * Hàm 1: kiểm tra các công việc dự án ĐÃ QUÁ HẠN
     * (endDate < hiện tại và trạng thái chưa DONE/CANCELLED) → phát sự kiện để thông báo
     * cho người được giao việc và chủ dự án.
     *
     * @return số công việc quá hạn đã phát thông báo
     */
    @Transactional
    public int checkOverdueProjectTasks() {
        List<ProjectTask> overdueTasks = projectTaskRepository
                .findByEndDateBeforeAndStatusIn(new Date(), OPEN_TASK_STATUSES);
        int notified = 0;
        for (ProjectTask task : overdueTasks) {
            if (publishProjectTaskDeadline(task, true)) {
                notified++;
            }
        }
        if (notified > 0) {
            log.info("checkOverdueProjectTasks: đã phát thông báo {} công việc dự án quá hạn.", notified);
        }
        return notified;
    }

    /**
     * Hàm 2: kiểm tra các công việc dự án SẮP ĐẾN HẠN
     * (endDate trong vòng {@link #UPCOMING_DEADLINE_HOURS} giờ tới và trạng thái chưa DONE/CANCELLED)
     * → phát sự kiện để thông báo cho người được giao việc và chủ dự án.
     *
     * @return số công việc sắp đến hạn đã phát thông báo
     */
    @Transactional
    public int checkUpcomingProjectTaskDeadlines() {
        Date now = new Date();
        Date soon = new Date(now.getTime() + UPCOMING_DEADLINE_HOURS * 3600_000L);
        List<ProjectTask> upcomingTasks = projectTaskRepository
                .findByEndDateBetweenAndStatusIn(now, soon, OPEN_TASK_STATUSES);
        int notified = 0;
        for (ProjectTask task : upcomingTasks) {
            if (publishProjectTaskDeadline(task, false)) {
                notified++;
            }
        }
        if (notified > 0) {
            log.info("checkUpcomingProjectTaskDeadlines: đã phát thông báo {} công việc dự án sắp đến hạn.", notified);
        }
        return notified;
    }

    /**
     * Phát sự kiện deadline cho một công việc. Bỏ qua công việc không có hạn chót
     * hoặc không xác định được dự án (không thể tạo thông báo).
     */
    private boolean publishProjectTaskDeadline(ProjectTask task, boolean overdue) {
        if (task == null || task.getEndDate() == null) {
            return false;
        }
        Long projectId = safeUtils.safe(() -> task.getProject().getId());
        if (projectId == null) {
            return false;
        }
        applicationEventPublisher.publishEvent(new ProjectTaskDeadlineEvent(
                projectId,
                task.getId(),
                task.getTitle(),
                safeUtils.safe(() -> task.getProject().getName(), ""),
                safeUtils.safe(() -> task.getAssignee().getUsername()),
                task.getEndDate(),
                overdue));
        return true;
    }

    /** Kiểm tra user có phải chủ sở hữu dự án không. */
    private boolean isProjectOwner(Project project, String username) {        if (project == null) {
            return false;
        }
        ProjectMember pm = projectMemberRepository
                .findByProject_IdAndUser_Username(project.getId(), username)
                .orElse(null);
        return pm != null && Boolean.TRUE.equals(pm.getIsOwner());
    }

    /**
     * Kiểm tra mốc thời gian của công việc dự án khi tạo/cập nhật:
     * <ul>
     *   <li>Hạn chót ({@code endDate}) bắt buộc phải ở SAU thời điểm hiện tại.</li>
     *   <li>Ngày bắt đầu không được sau hạn chót.</li>
     *   <li>Hạn chót của công việc không được vượt quá hạn chót của dự án.</li>
     * </ul>
     */
    private void checkTaskDates(ProjectTaskDto dto) {
        validationUtils.checkNotNull(dto.getEndDate(),
                "Hạn chót (endDate) của công việc dự án không được để trống.");
        validationUtils.checkFutureDate(dto.getEndDate(),
                "Hạn chót của công việc dự án phải ở sau thời gian hiện tại.");
        validationUtils.checkStartBeforeEnd(dto.getStartDate(), dto.getEndDate(),
                "Ngày bắt đầu của công việc không được sau hạn chót.");
    }

    /** Thêm công việc mới cho dự án (chỉ chủ dự án). */
    @Transactional
    public ProjectTaskDto create(ProjectTaskDto dto, Principal principal) {
        if (dto == null || dto.getProjectId() == null) {
            throw new IllegalArgumentException("projectId không được để trống");
        }
        Project project = projectRepository.findById(dto.getProjectId()).orElse(null);
        if (project == null) {
            throw new IllegalArgumentException("Không tìm thấy dự án: " + dto.getProjectId());
        }
        if (!isProjectOwner(project, principal.getName())) {
            throw new IllegalArgumentException("Chỉ chủ dự án mới được thêm công việc");
        }
        checkTaskDates(dto);
        ProjectTask task = toEntity(dto);
        task.setId(null);
        task.setProject(project);
        if (task.getStatus() == null) {
            task.setStatus(ProjectTaskStatus.TODO);
        }
        if (dto.getAssigneeUsername() != null && !dto.getAssigneeUsername().isBlank()) {
            task.setAssignee(userRepository.findById(dto.getAssigneeUsername()).orElse(null));
        }
        try {
            ProjectTaskDto saved = toDtoWithTradePost(projectTaskRepository.save(task));
            // Phát sự kiện để listener thông báo cho người được giao công việc mới
            if (task.getAssignee() != null && !task.getAssignee().getUsername().equals(principal.getName())) {
                applicationEventPublisher.publishEvent(new ProjectTaskAssignedEvent(
                        project.getId(),
                        task.getId(),
                        task.getAssignee().getUsername(),
                        principal.getName(),
                        task.getTitle(),
                        project.getName()));
            }
            return saved;
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi thêm công việc cho dự án: " + e.getMessage(), e);
        }
    }
    @Transactional
    public ProjectTaskDto update(Long taskId, ProjectTaskDto dto, Principal principal) {
        validationUtils.checkNotNull(taskId, "taskId không được null");
        validationUtils.checkNotNull(dto, "ProjectTask DTO không được null");
        ProjectTask task = projectTaskRepository.findById(taskId).orElse(null);
        if (task == null) {
            throw new IllegalArgumentException("ProjectKhông tìm thấy công việc: " + taskId);
        }
        if (!isProjectOwner(task.getProject(), principal.getName())) {
            throw new IllegalArgumentException("Chỉ chủ dự án mới được cập nhật công việc");
        }
        checkTaskDates(dto);
        task.setTitle(dto.getTitle());
        task.setDescription(dto.getDescription());
        task.setStage(dto.getStage());
        task.setStartDate(dto.getStartDate());
        task.setEndDate(dto.getEndDate());
        if (dto.getAssigneeUsername() != null && !dto.getAssigneeUsername().isBlank()) {
            User newAssignee = userRepository.findById(dto.getAssigneeUsername()).orElse(null);
            User oldAssignee = task.getAssignee();
            task.setAssignee(newAssignee);
            try {
                ProjectTaskDto saved = toDtoWithTradePost(projectTaskRepository.save(task));
                // Phát sự kiện để listener thông báo cho người mới được giao việc (nếu khác chủ dự án đang thao tác)
                if (newAssignee != null
                        && !newAssignee.getUsername().equals(principal.getName())
                        && (oldAssignee == null || !oldAssignee.getUsername().equals(newAssignee.getUsername()))) {
                    applicationEventPublisher.publishEvent(new ProjectTaskAssignedEvent(
                            safeUtils.safe(() -> task.getProject().getId()),
                            task.getId(),
                            newAssignee.getUsername(),
                            principal.getName(),
                            task.getTitle(),
                            safeUtils.safe(() -> task.getProject().getName(), "")));
                }
                return saved;
            } catch (Exception e) {
                throw new RuntimeException("Lỗi khi cập nhật công việc #" + taskId + ": " + e.getMessage(), e);
            }
        }
        try {
            return toDtoWithTradePost(projectTaskRepository.save(task));
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi cập nhật công việc #" + taskId + ": " + e.getMessage(), e);
        }
    }

    /** Xóa công việc (chỉ chủ dự án). */
    @Transactional
    public void delete(Long taskId, Principal principal) {
        ProjectTask task = projectTaskRepository.findById(taskId).orElse(null);
        if (task == null) {
            throw new IllegalArgumentException("ProjectKhông tìm thấy công việc: " + taskId);
        }
        if (!isProjectOwner(task.getProject(), principal.getName())) {
            throw new IllegalArgumentException("Chỉ chủ dự án mới được xóa công việc");
        }
        try {
            projectTaskRepository.delete(task);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi xóa công việc #" + taskId + ": " + e.getMessage(), e);
        }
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
