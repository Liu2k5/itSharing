package com.exe.itsharing.entity.trade;

import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import lombok.Builder;
import lombok.Data;

@Entity
@Data
@Builder
public class TradeBusiness {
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
