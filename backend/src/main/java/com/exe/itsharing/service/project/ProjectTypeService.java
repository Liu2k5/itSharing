package com.exe.itsharing.service.project;

import org.springframework.stereotype.Service;

import com.exe.itsharing.entity.project.ProjectType;
import com.exe.itsharing.enums.entity.ProjectTypeEnum;
import com.exe.itsharing.repository.project.ProjectTypeRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProjectTypeService  {
    private final ProjectTypeRepository projectTypeRepository;
    
    public void init() {
        if (projectTypeRepository.count() == 0) {
            ProjectType type1 = ProjectType.builder()
                    .code(ProjectTypeEnum.WEB.name())
                    .name("Web Development")
                    .build();
            projectTypeRepository.save(type1);

            ProjectType type2 = ProjectType.builder()
                    .code(ProjectTypeEnum.MOBILE.name())
                    .name("Mobile App Development")
                    .build();
            projectTypeRepository.save(type2);

            ProjectType type3 = ProjectType.builder()
                    .code(ProjectTypeEnum.DESKTOP.name())
                    .name("Desktop App Development")
                    .build();
            projectTypeRepository.save(type3);

            ProjectType type4 = ProjectType.builder()
                    .code(ProjectTypeEnum.GAME.name())
                    .name("Game Development")
                    .build();
            projectTypeRepository.save(type4);

            ProjectType type5 = ProjectType.builder()
                    .code(ProjectTypeEnum.AI.name())
                    .name("Artificial Intelligence")
                    .build();
            projectTypeRepository.save(type5);

            ProjectType type6 = ProjectType.builder()
                    .code(ProjectTypeEnum.OTHER.name())
                    .name("Other")
                    .build();
            projectTypeRepository.save(type6);
        }
    }

    public ProjectType findById(Long typeId) {
        return projectTypeRepository.findById(typeId).orElse(null);
    }

}
