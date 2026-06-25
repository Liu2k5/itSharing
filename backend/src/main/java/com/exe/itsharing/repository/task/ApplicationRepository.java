package com.exe.itsharing.repository.task;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.task.Application;
import com.exe.itsharing.entity.task.ApplicationId;

public interface ApplicationRepository extends JpaRepository<Application, ApplicationId> {

    Optional<Application> findByPost_Id(Long tradePostId);

    Optional<Application> findByPost_IdAndApplicant_Username(Long tradePostId, String name);

    List<Application> findByApplicant_Username(String username);

    Optional<Application> findById(Long applicationId);

}
