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
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Evidence {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "post_id")
    private TradePost post;

    @ManyToOne
    @JoinColumn(name = "submitter_username")
    private User submitter;

    private String resourceUrl;

    private LocalDateTime submittedAt;
}
