package com.exe.itsharing.entity.review;

import java.io.Serializable;
import java.time.LocalDateTime;

import com.exe.itsharing.entity.user.User;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapsId;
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
public class ReputationScore implements Serializable {
    @Id
    private String username;

    @OneToOne
    @MapsId
    @JoinColumn(name = "username")
    private User user;

    private Float totalRating;

    private Integer completedTasks;

    private LocalDateTime updatedAt;
}
