package com.exe.itsharing.service.project;

import org.springframework.stereotype.Service;

import com.exe.itsharing.entity.project.Project;
import com.exe.itsharing.entity.project.ProjectMember;
import com.exe.itsharing.entity.project.ProjectMemberId;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.repository.project.ProjectMemberRepository;
import com.exe.itsharing.service.user.UserService;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProjectMemberService {
    private final ProjectMemberRepository projectMemberRepository;
    private final ProjectService projectService;
    private final UserService userService;

    @Transactional
    public void init() {
        if (projectMemberRepository.count() == 0) {
            Project project1 = projectService.findByName("Dự án quản lý bán hàng");
            Project project2 = projectService.findByName("Dự án mẫu");
            Project project3 = projectService.findByName("Dự án mẫu 3");

            User member = userService.findById("member");
            User member2 = userService.findById("member2");
            User moderator = userService.findById("moderator");

            // Dự án quản lý bán hàng: member là chủ, member2 là thành viên
            ProjectMember pm1 = ProjectMember.builder()
                    .id(ProjectMemberId.builder().projectId(project1.getId()).username("member").build())
                    .project(project1).user(member).isOwner(true).build();
            ProjectMember pm2 = ProjectMember.builder()
                    .id(ProjectMemberId.builder().projectId(project1.getId()).username("member2").build())
                    .project(project1).user(member2).isOwner(false).build();

            // Dự án mẫu: member2 là chủ, moderator là thành viên
            ProjectMember pm3 = ProjectMember.builder()
                    .id(ProjectMemberId.builder().projectId(project2.getId()).username("member2").build())
                    .project(project2).user(member2).isOwner(true).build();
            ProjectMember pm4 = ProjectMember.builder()
                    .id(ProjectMemberId.builder().projectId(project2.getId()).username("moderator").build())
                    .project(project2).user(moderator).isOwner(false).build();

            // Dự án mẫu 3: member2 là chủ
            ProjectMember pm5 = ProjectMember.builder()
                    .id(ProjectMemberId.builder().projectId(project3.getId()).username("member2").build())
                    .project(project3).user(member2).isOwner(true).build();

            projectMemberRepository.saveAll(java.util.List.of(pm1, pm2, pm3, pm4, pm5));
            log.info("Initialized {} project members", 5);
        }
    }
}
