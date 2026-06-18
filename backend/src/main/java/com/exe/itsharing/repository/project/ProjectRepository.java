package com.exe.itsharing.repository.project;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.project.Project;

public interface ProjectRepository extends JpaRepository<Project, Long> {

}
