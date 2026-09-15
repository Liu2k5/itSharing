package com.exe.itsharing.entity.trade;

import java.io.Serializable;

import java.time.LocalDateTime;

import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.TradeBusinessStep;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Table(uniqueConstraints = @UniqueConstraint(columnNames = {"from_username", "to_username", "trade_post_id"}))
public class Trade implements Serializable {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "from_username")
    private User fromUser;

    @ManyToOne
    @JoinColumn(name = "to_username")
    private User toUser;

    private Long price;

    @ManyToOne
    @JoinColumn(name = "trade_post_id")
    private TradePost tradePost;

    @Enumerated(EnumType.STRING)
    private TradeBusinessStep businessStep;

    /** Thời điểm giao dịch được tạo (dùng để tính hạn mức "giá trị giao dịch/tháng"). */
    private LocalDateTime createdAt;
    
}
