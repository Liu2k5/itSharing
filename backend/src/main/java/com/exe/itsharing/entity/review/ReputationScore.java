package com.exe.itsharing.entity.review;

import java.time.LocalDateTime;

import com.exe.itsharing.entity.user.User;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import lombok.Builder;
import lombok.Data;

@Entity
@Data
@Builder
public class ReputationScore {
    @Id
    private String username;

    @OneToOne
    @JoinColumn(name = "username")
    private User user;

    private Float totalRating;

    private Integer completedTasks;

    private LocalDateTime updatedAt;
}
