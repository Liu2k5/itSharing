package com.exe.itsharing.entity.trade;

import java.io.Serializable;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class TradePostType implements Serializable {
    @Id
    private Long id;

    @Column(unique = true, nullable = false)
    private String code;

    private String name;
}
