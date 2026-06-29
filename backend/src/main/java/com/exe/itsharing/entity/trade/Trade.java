package com.exe.itsharing.entity.trade;

import java.time.LocalDateTime;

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
public class Trade {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "from_username")
    private User fromUser;

    @ManyToOne
    @JoinColumn(name = "to_username")
    private User toUser;

    @ManyToOne
    @JoinColumn(name = "trade_post_id")
    private TradePost tradePost;
    
}
