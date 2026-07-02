package com.exe.itsharing.repository.task;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.task.Task;

public interface TaskRepository extends JpaRepository<Task, Long> {

    Optional<Task> findById(Long id);

    List<Task> findByTrade_Id(Long tradeId);

    boolean existsByTrade_Id(Long tradeId);

}
