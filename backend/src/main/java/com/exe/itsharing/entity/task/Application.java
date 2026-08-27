package com.exe.itsharing.entity.task;

import java.io.Serializable;
import java.time.LocalDateTime;

import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.entity.user.User;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import lombok.AllArgsConstructor;
import lombok.Builder;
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
    @JoinColumn(name = "applicant_username")
    private User applicant;

    @ManyToOne
    @MapsId("postId")
    @JoinColumn(name = "post_id")
    private TradePost post;

    @Column(length = 1000)
    private String message;

    private Long price;

    private Boolean approved;

    @Column(length = 1000)
    private String rejectedReason;

    private LocalDateTime createdAt;
}
