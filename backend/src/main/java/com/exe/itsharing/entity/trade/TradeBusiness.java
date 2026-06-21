package com.exe.itsharing.entity.trade;

import java.io.Serializable;

import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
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
public class TradeBusiness implements Serializable {
    @EmbeddedId
    private TradeBusinessId id;

    @ManyToOne
    @MapsId("postTypeId")
    private TradePostType postType;

    @ManyToOne
    @MapsId("typeId")
    private TradeType tradeType;

    private Boolean hasApplication;

    private Boolean hasTask;
}
