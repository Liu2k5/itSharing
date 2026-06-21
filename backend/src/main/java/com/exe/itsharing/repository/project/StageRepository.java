package com.exe.itsharing.repository.project;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.project.Stage;

public interface StageRepository extends JpaRepository<Stage, Long> {

    Optional<Stage> findByCode(String name);

}
