package com.exe.itsharing.service.project;

import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.project.ProjectDto;
import com.exe.itsharing.entity.project.Project;
import com.exe.itsharing.entity.project.ProjectType;
import com.exe.itsharing.entity.project.Stage;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.project.ProjectRepository;
import com.exe.itsharing.util.Utils;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProjectService implements DtoMapping<Project, ProjectDto> {
    private final ProjectRepository projectRepository;
    private final StageService stageService;
    private final ProjectTypeService projectTypeService;
    private final Utils utils;

    @Override
    public ProjectDto toDto(Project entity) {
        if (entity == null) {
            return null;
        }

        return ProjectDto.builder()
                .id(entity.getId())
                .typeId(utils.safe(() -> entity.getType().getId()))
                .name(entity.getName())
                .description(entity.getDescription())
                .website(entity.getWebsite())
                .createdAt(entity.getCreatedAt())
                .stageId(utils.safe(() -> entity.getStage().getId()))
                .stage(utils.safe(() -> entity.getStage().getName()))
                .type(utils.safe(() -> entity.getType().getName()))
                .build();
    }

    @Override
    public Project toEntity(ProjectDto dto) {
        if (dto == null) {
            return null;
        }

        Stage stage = stageService.findById(dto.getStageId());
        ProjectType projectType = projectTypeService.findById(dto.getTypeId());

        return Project.builder()
                .id(dto.getId())
                .name(dto.getName())
                .description(dto.getDescription())
                .website(dto.getWebsite())
                .createdAt(dto.getCreatedAt())
                .stage(stage)
                .type(projectType)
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

    public void init() {
        ProjectType type1 = projectTypeService.findById(0L);
        ProjectType type2 = projectTypeService.findById(1L);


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
