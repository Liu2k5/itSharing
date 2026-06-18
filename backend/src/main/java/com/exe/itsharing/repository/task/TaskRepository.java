package com.exe.itsharing.repository.task;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.task.Task;

public interface TaskRepository extends JpaRepository<Task, Long> {

}
