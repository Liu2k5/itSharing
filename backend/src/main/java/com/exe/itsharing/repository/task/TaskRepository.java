package com.exe.itsharing.repository.task;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.task.Task;

public interface TaskRepository extends JpaRepository<Task, Long> {

    Task findByPost_IdAndApplicant_Username(Long tradePostId, String name);

    List<Task> findByPost_Id(Long tradePostId);

}
