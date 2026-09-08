package com.exe.itsharing.repository.task;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.exe.itsharing.entity.task.Task;
import com.exe.itsharing.enums.TradeBusinessStep;

public interface TaskRepository extends JpaRepository<Task, Long> {

    Optional<Task> findById(Long id);

    Optional<Task> findByTrade_Id(Long tradeId);

    /** Công việc (task) tham chiếu tới tài nguyên (để set null khi xóa resource). */
    List<Task> findByResource_Id(Long resourceId);

    List<Task> findByTrade_TradePost_Id(Long tradePostId);

    boolean existsByTrade_Id(Long tradeId);

    @Query("SELECT t FROM Task t JOIN t.trade tr WHERE t.deadline < :now AND tr.businessStep = :businessStep")
    List<Task> findByDeadlineBeforeAndBusinessStep(@Param("now") LocalDateTime now, @Param("businessStep") TradeBusinessStep businessStep);

    @Query("SELECT t FROM Task t JOIN t.trade tr WHERE t.deadline > :from AND t.deadline <= :to AND tr.businessStep = :businessStep")
    List<Task> findByDeadlineBetweenAndBusinessStep(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to, @Param("businessStep") TradeBusinessStep businessStep);

}
