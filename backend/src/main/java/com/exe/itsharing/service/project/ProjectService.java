package com.exe.itsharing.service.project;

import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.project.ProjectDto;
import com.exe.itsharing.entity.message.Conversation;
import com.exe.itsharing.entity.project.Project;
import com.exe.itsharing.entity.project.ProjectMember;
import com.exe.itsharing.entity.project.ProjectMemberId;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.entity.ProjectType;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.project.ProjectMemberRepository;
import com.exe.itsharing.repository.project.ProjectRepository;
import java.security.Principal;
import java.time.LocalDate;

import com.exe.itsharing.service.message.ConversationService;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.SafeUtils;
import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProjectService implements DtoMapping<Project, ProjectDto> {    private final ValidationUtils validationUtils;    private final ProjectRepository projectRepository;
    private final ConversationService conversationService;
    private final ProjectMemberRepository projectMemberRepository;
    private final UserService userService;
    private final SafeUtils safeUtils;

    @Override
    @Transactional
    public ProjectDto toDto(Project entity) {
        if (entity == null) {
            return null;
        }

        return ProjectDto.builder()
                .id(entity.getId())
                .type(entity.getType())
                .name(entity.getName())
                .description(entity.getDescription())
                .website(entity.getWebsite())
                .createdAt(entity.getCreatedAt())
                .status(entity.getStatus())
                .conversationId(safeUtils.safe(() -> entity.getConversation().getId()))
                .typeString(safeUtils.safe(() -> entity.getType().name()))
                .statusString(safeUtils.safe(() -> entity.getStatus().name()))
                .build();
    }

    @Override
    public Project toEntity(ProjectDto dto) {
        if (dto == null) {
            return null;
        }

        Conversation conversation = conversationService.findById(dto.getConversationId());
        return Project.builder()
                .id(dto.getId())
                .name(dto.getName())
                .description(dto.getDescription())
                .website(dto.getWebsite())
                .createdAt(dto.getCreatedAt())
                .status(dto.getStatus())
                .type(dto.getType())
                .conversation(conversation)
                .build();
    }

    public void init() {
        ProjectType type1 = ProjectType.WEB;
        ProjectType type2 = ProjectType.MOBILE;

        if (projectRepository.count() == 0) {
            Project project = Project.builder()
                    .type(type1)
                    .name("Dự án mẫu")
                    .description("Đây là dự án mẫu được tạo ra trong quá trình khởi tạo dữ liệu.")
                    .build();

            Project project2 = Project.builder()
                    .type(type1)
                    .name("Dự án quản lý bán hàng")
                    .description("Đây là dự án mẫu thứ 2 được tạo ra trong quá trình khởi tạo dữ liệu.")
                    .build();

            Project project3 = Project.builder()
                    .type(type2)
                    .name("Dự án mẫu 3")
                    .description("Đây là dự án mẫu thứ 3 được tạo ra trong quá trình khởi tạo dữ liệu.")
                    .build();

            projectRepository.saveAll(List.of(project, project2, project3));
        }
    }

    public Project findById(Long id) {
        return projectRepository.findById(id)
                .orElse(null);
    }

    public Project findByName(String name) {
        return projectRepository.findByName(name)
                .orElse(null);
    }

    public List<Project> findAll() {
        return projectRepository.findAll();
    }

    @Transactional
    public Project create(ProjectDto dto, Principal principal) {
        validationUtils.checkPrincipal(principal);
        validationUtils.checkNotNull(dto, "Dữ liệu dự án không được để trống");
        validationUtils.checkUrl(dto.getWebsite(), "Đường dẫn website không hợp lệ");
        Project project = toEntity(dto);
        project.setId(null);
        project.setCreatedAt(LocalDate.now());
                
        User user = userService.findById(principal.getName());
        try {
            projectMemberRepository.save(ProjectMember.builder()
                    .project(project)
                    .user(user)
                    .isOwner(true)
                    .build());

            return projectRepository.save(project);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi tạo dự án: " + e.getMessage(), e);
        }

    }

    @Transactional
    public Project update(Long id, ProjectDto dto, Principal principal) {
        validationUtils.checkNotNull(id, "ID dự án không được để trống");
        validationUtils.checkNotNull(dto, "Dữ liệu dự án không được để trống");
        validationUtils.checkUrl(dto.getWebsite(), "Đường dẫn website không hợp lệ");
        validationUtils.checkPrincipal(principal);
        validationUtils.checkExists(id, projectRepository, "Không tìm thấy dự án: " + id);
        validationUtils.checkProjectOwner(findById(id), principal, "Bạn không phải chủ sở hữu của dự án");
        Project project = toEntity(dto);
        project.setId(id);
        try {
            return projectRepository.save(project);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi cập nhật dự án #" + id + ": " + e.getMessage(), e);
        }
    }

    @Transactional
    public void delete(Long id, Principal principal) {
        Project project = validationUtils.checkExists(id, projectRepository, "Không tìm thấy dự án: " + id);
        validationUtils.checkProjectOwner(project, principal, "Bạn không phải chủ sở hữu của dự án");
        validationUtils.checkPrincipal(principal);

        try {
            projectMemberRepository.deleteAll(projectMemberRepository.findByProject_Id(id));
            projectRepository.delete(project);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi xóa dự án: " + e.getMessage(), e);
        }
    }

    public List<Project> findByPrincipal(Principal principal) {
        validationUtils.checkPrincipal(principal);
        String username = principal.getName();
        return projectMemberRepository
                            .findByUser_Username(username)
                            .stream()
                            .map(projectMember -> projectMember.getProject())
                            .toList();
    }

    /** Lấy danh sách username của các thành viên trong dự án */
    public List<String> getMembers(Long projectId) {
        return projectMemberRepository.findByProject_Id(projectId).stream()
                .map(pm -> pm.getUser().getUsername())
                .toList();
    }

    // ─── Truy vấn có kiểm tra quyền thành viên (kiểm tra tại service) ───

    /** Lấy dự án và kiểm tra người dùng hiện tại là thành viên của dự án. */
    public Project getProjectForMember(Long id, Principal principal) {
        Project project = validationUtils.checkNotNull(findById(id), "Không tìm thấy dự án: " + id);
        validationUtils.checkProjectMember(project, principal, "Bạn không phải thành viên của dự án này");
        return project;
    }

    /** Danh sách thành viên dự án (người gọi phải là thành viên của dự án). */
    public List<String> getMembers(Long projectId, Principal principal) {
        validationUtils.checkProjectMember(findById(projectId), principal,
                "Bạn không phải thành viên của dự án này");
        return getMembers(projectId);
    }

    /** Thêm thành viên vào dự án (chỉ owner) */
    @Transactional
    public void addMember(Long projectId, String username, Principal principal) {
        Project project = validationUtils.checkExists(projectId, projectRepository, "Không tìm thấy dự án: " + projectId);
        validationUtils.checkProjectOwner(project, principal, "Chỉ chủ dự án mới được thêm thành viên");
        User user = validationUtils.checkNotNull(userService.findById(username), "Không tìm thấy người dùng: " + username);
        
        if (projectMemberRepository.findByProject_IdAndUser_Username(projectId, username).isPresent()) {
            throw new RuntimeException("Người dùng đã là thành viên của dự án này");
        }
        
        try {
            projectMemberRepository.save(ProjectMember.builder()
                    .id(ProjectMemberId.builder().projectId(projectId).username(username).build())
                    .project(project)
                    .user(user)
                    .isOwner(false)
                    .build());
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi thêm thành viên vào dự án: " + e.getMessage(), e);
        }
    }

    /** Xóa thành viên khỏi dự án (chỉ owner, không xóa được chính mình) */
    @Transactional
    public void removeMember(Long projectId, String username, Principal principal) {
        Project project = validationUtils.checkExists(projectId, projectRepository, "Không tìm thấy dự án: " + projectId);
        validationUtils.checkProjectOwner(project, principal, "Chỉ chủ dự án mới được xóa thành viên");
        
        if (principal.getName().equals(username)) {
            throw new RuntimeException("Chủ dự án không thể tự xóa mình. Hãy xóa dự án nếu cần");
        }
        
        ProjectMember member = projectMemberRepository
                .findByProject_IdAndUser_Username(projectId, username)
                .orElseThrow(() -> new RuntimeException("Người dùng không phải thành viên của dự án này"));
        
        try {
            projectMemberRepository.delete(member);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi xóa thành viên khỏi dự án: " + e.getMessage(), e);
        }
    }

}
