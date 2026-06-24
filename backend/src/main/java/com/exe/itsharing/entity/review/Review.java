package com.exe.itsharing.entity.review;

import java.io.Serializable;
import java.time.LocalDateTime;

import com.exe.itsharing.entity.trade.TradePost;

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
public class Review implements Serializable {
    @Id
    private Long id;

    @OneToOne
    @MapsId
    @JoinColumn(name = "id")
    private TradePost post;

    private String content;

    private Integer rating;

    private LocalDateTime createdAt;
}
