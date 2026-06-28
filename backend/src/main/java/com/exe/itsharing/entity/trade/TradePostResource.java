package com.exe.itsharing.entity.trade;

import com.exe.itsharing.entity.resource.Resource;
import com.exe.itsharing.enums.entity.TradePostResourceType;

import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.JoinColumn;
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
public class TradePostResource {
    @EmbeddedId
    private TradePostResourceId id;

    @ManyToOne
    @MapsId("tradePostId")
    @JoinColumn(name = "trade_post_id")
    private TradePost tradePost;

    @ManyToOne
    @MapsId("resourceId")
    @JoinColumn(name = "resource_id")
    private Resource resource;

    @Enumerated(EnumType.STRING)
    private TradePostResourceType resourceType;
}
