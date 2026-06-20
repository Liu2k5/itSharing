package com.exe.itsharing.entity.trade;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import lombok.Builder;
import lombok.Data;

@Entity
@Data
@Builder
public class TradePostType {
    @Id
    private Long id;

    @Column(unique = true, nullable = false)
    private String code;

    private String name;
}
