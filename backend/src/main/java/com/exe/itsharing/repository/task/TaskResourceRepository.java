package com.exe.itsharing.repository.task;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.task.TaskResource;
import com.exe.itsharing.entity.task.TaskResourceId;

public interface TaskResourceRepository extends JpaRepository<TaskResource, TaskResourceId> {

    List<TaskResource> findByTask_Id(Long id);

}
