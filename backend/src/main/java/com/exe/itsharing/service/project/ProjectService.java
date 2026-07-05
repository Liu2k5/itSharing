package com.exe.itsharing.service.project;

import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.project.ProjectDto;
import com.exe.itsharing.entity.message.Conversation;
import com.exe.itsharing.entity.project.Project;
import com.exe.itsharing.enums.entity.ProjectType;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.project.ProjectRepository;
import java.security.Principal;
import java.time.LocalDate;

import com.exe.itsharing.service.message.ConversationService;
import com.exe.itsharing.util.Utils;
import com.exe.itsharing.util.ValidationUtils;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProjectService implements DtoMapping<Project, ProjectDto> {
    private final ProjectRepository projectRepository;
    private final ConversationService conversationService;
    private final Utils utils;

    @Override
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
                .stage(entity.getStage())
                .conversationId(utils.safe(() -> entity.getConversation().getId()))
                .typeString(utils.safe(() -> entity.getType().name()))
                .stageString(utils.safe(() -> entity.getStage().name()))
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
                .stage(dto.getStage())
                .type(dto.getType())
                .conversation(conversation)
                .build();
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

    public Project create(ProjectDto dto, Principal principal) {
        ValidationUtils.checkPrincipal(principal);
        Project project = Project.builder()
                .type(dto.getType())
                .name(dto.getName())
                .description(dto.getDescription())
                .website(dto.getWebsite())
                .stage(dto.getStage())
                .createdAt(LocalDate.now())
                .build();
        return projectRepository.save(project);
    }

    public Project update(Long id, ProjectDto dto, Principal principal) {
        ValidationUtils.checkPrincipal(principal);
        Project project = ValidationUtils.checkNotNull(
                projectRepository.findById(id).orElse(null), "Project", id);
        if (dto.getName() != null) project.setName(dto.getName());
        if (dto.getDescription() != null) project.setDescription(dto.getDescription());
        if (dto.getWebsite() != null) project.setWebsite(dto.getWebsite());
        if (dto.getType() != null) project.setType(dto.getType());
        if (dto.getStage() != null) project.setStage(dto.getStage());
        return projectRepository.save(project);
    }

    public void delete(Long id, Principal principal) {
        ValidationUtils.checkPrincipal(principal);
        Project project = ValidationUtils.checkNotNull(
                projectRepository.findById(id).orElse(null), "Project", id);
        projectRepository.delete(project);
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

}
