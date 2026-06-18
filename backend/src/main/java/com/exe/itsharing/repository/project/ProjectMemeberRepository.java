package com.exe.itsharing.repository.project;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.project.ProjectMember;
import com.exe.itsharing.entity.project.ProjectMemberId;

public interface ProjectMemeberRepository extends JpaRepository<ProjectMember, ProjectMemberId> {

}
