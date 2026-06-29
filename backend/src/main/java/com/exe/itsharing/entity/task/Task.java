package com.exe.itsharing.entity.task;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.List;

import com.exe.itsharing.entity.resource.Resource;
import com.exe.itsharing.entity.trade.Trade;
import com.exe.itsharing.entity.user.User;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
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

    @ManyToOne
    @JoinColumn(name = "trade_id")
    private Trade trade;

    private Long price;

    private LocalDateTime deadline;

    @OneToMany(cascade = CascadeType.ALL)
    private List<Resource> resource;

    private Boolean approved;

    private LocalDateTime createdAt;
}
