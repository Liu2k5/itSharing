package com.exe.itsharing.entity.application;

import java.time.LocalDateTime;

import com.exe.itsharing.entity.request.Request;
import com.exe.itsharing.entity.user.User;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Builder;
import lombok.Data;

@Entity
@Data
@Builder
public class Task {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "request_id")
    private Request request;

    @ManyToOne
    @JoinColumn(name = "supporter_username")
    private User supporter;

    private Long price;

    private LocalDateTime deadline;

    private Boolean approved;

    private LocalDateTime finishedAt;

    private LocalDateTime createdAt;
}
