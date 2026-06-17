package com.exe.itsharing.entity.application;

import java.time.LocalDateTime;

import com.exe.itsharing.entity.request.Request;
import com.exe.itsharing.entity.user.User;
import com.google.auto.value.AutoValue.Builder;

import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import lombok.Data;

@Entity
@Data
@Builder
public class Application {
    @EmbeddedId
    private ApplicationId id;

    @ManyToOne
    @MapsId("username")
    @JoinColumn(name = "supporter")
    private User supporter;

    @ManyToOne
    @MapsId("requestId")
    @JoinColumn(name = "request_id")
    private Request request;

    private String message;

    private Long price;

    private LocalDateTime deadline;

    private Boolean approved;

    private LocalDateTime createdAt;
}
