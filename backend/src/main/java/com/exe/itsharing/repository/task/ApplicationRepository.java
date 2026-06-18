package com.exe.itsharing.repository.task;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.task.Application;
import com.exe.itsharing.entity.task.ApplicationId;

public interface ApplicationRepository extends JpaRepository<Application, ApplicationId> {

}
