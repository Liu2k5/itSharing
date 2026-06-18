package com.exe.itsharing.entity.task;

import java.time.LocalDateTime;

import com.exe.itsharing.entity.trade.TradePost;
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
    @JoinColumn(name = "post_id")
    private TradePost post;

    @ManyToOne
    @JoinColumn(name = "applicant_username")
    private User applicant;

    private Long price;

    private LocalDateTime deadline;

    private Boolean approved;

    private String evidenceUrl;

    private LocalDateTime finishedAt;

    private LocalDateTime createdAt;
}
