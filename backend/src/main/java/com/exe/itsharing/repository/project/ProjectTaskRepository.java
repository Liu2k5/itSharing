package com.exe.itsharing.repository.project;

import java.util.Collection;
import java.util.Date;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.project.ProjectTask;
import com.exe.itsharing.enums.entity.ProjectTaskStatus;

public interface ProjectTaskRepository extends JpaRepository<ProjectTask, Long> {
    List<ProjectTask> findByProject_Id(Long projectId);

    /** Công việc có hạn chót TRƯỚC mốc thời gian và đang ở một trong các trạng thái chỉ định (quá hạn). */
    List<ProjectTask> findByEndDateBeforeAndStatusIn(Date deadline, Collection<ProjectTaskStatus> statuses);

    /** Công việc có hạn chót TRONG KHOẢNG thời gian và đang ở một trong các trạng thái chỉ định (sắp đến hạn). */
    List<ProjectTask> findByEndDateBetweenAndStatusIn(Date from, Date to, Collection<ProjectTaskStatus> statuses);
}
