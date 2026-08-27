package com.exe.itsharing.entity.task;

import java.io.Serializable;
import java.time.LocalDateTime;

import com.exe.itsharing.entity.resource.Resource;
import com.exe.itsharing.entity.trade.Trade;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Task implements Serializable {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "trade_id")
    private Trade trade;

    @Column(length = 1000)
    private String description;

    private LocalDateTime deadline;

    @OneToOne(cascade = CascadeType.ALL)
    private Resource resource;

    private Boolean approved;

    @Column(length = 1000)
    private String rejectedReason;

    private LocalDateTime createdAt;
}
