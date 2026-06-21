package com.exe.itsharing.entity.task;

import java.io.Serializable;
import java.time.LocalDateTime;

import com.exe.itsharing.entity.trade.Request;
import com.exe.itsharing.entity.user.User;
import com.google.auto.value.AutoValue.Builder;

import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Application implements Serializable {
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
