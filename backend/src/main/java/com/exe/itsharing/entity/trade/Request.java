package com.exe.itsharing.entity.trade;

import java.time.LocalDateTime;

import com.exe.itsharing.entity.project.Project;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Builder;
import lombok.Data;

@Entity
@Data
@Builder
@Table(name = "requests")
public class Request {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "post_id", nullable = false, unique = true)
    private TradePost post;

    @ManyToOne
    @JoinColumn(name = "project_id")
    private Project project;
    
    private LocalDateTime deadline;

    private Integer applicationLimit;
}
