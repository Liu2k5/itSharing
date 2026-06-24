package com.exe.itsharing.service.project;

import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.project.ProjectDto;
import com.exe.itsharing.entity.project.Project;
import com.exe.itsharing.entity.project.Stage;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.project.ProjectRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProjectService implements DtoMapping<Project, ProjectDto> {
    private final ProjectRepository projectRepository;
    private final StageService stageService;

    @Override
    public ProjectDto toDto(Project entity) {
        if (entity == null) {
            return null;
        }
        return ProjectDto.builder()
                .id(entity.getId())
                .name(entity.getName())
                .description(entity.getDescription())
                .website(entity.getWebsite())
                .createdAt(entity.getCreatedAt())
                .stageId(entity.getStage().getId())
                .stage(entity.getStage().getName())
                .build();
    }

    @Override
    public Project toEntity(ProjectDto dto) {
        if (dto == null) {
            return null;
        }

        Stage stage = stageService.findById(dto.getStageId());

        return Project.builder()
                .id(dto.getId())
                .name(dto.getName())
                .description(dto.getDescription())
                .website(dto.getWebsite())
                .createdAt(dto.getCreatedAt())
                .stage(stage)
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
        if (projectRepository.count() == 0) {
            Project project = Project.builder()
                    .name("Dự án mẫu")
                    .description("Đây là dự án mẫu được tạo ra trong quá trình khởi tạo dữ liệu.")
                    .build();

            Project project2 = Project.builder()
                    .name("Dự án quản lý bán hàng")
                    .description("Đây là dự án mẫu thứ 2 được tạo ra trong quá trình khởi tạo dữ liệu.")
                    .build();

            Project project3 = Project.builder()
                    .name("Dự án mẫu 3")
                    .description("Đây là dự án mẫu thứ 3 được tạo ra trong quá trình khởi tạo dữ liệu.")
                    .build();

            projectRepository.saveAll(List.of(project, project2, project3));
        }
    }

}
