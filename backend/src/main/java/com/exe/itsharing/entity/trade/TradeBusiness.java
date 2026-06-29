package com.exe.itsharing.entity.trade;

import java.io.Serializable;

import com.exe.itsharing.enums.entity.TradePostType;
import com.exe.itsharing.enums.entity.TradeType;

import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class TradeBusiness implements Serializable {
    @EmbeddedId
    private TradeBusinessId id;
    
    @Enumerated(EnumType.STRING)
    private TradePostType postType;

    @Enumerated(EnumType.STRING)
    private TradeType tradeType;

    private Boolean hasApplication;

    private Boolean hasTask;

    private Boolean hasResource;
}
