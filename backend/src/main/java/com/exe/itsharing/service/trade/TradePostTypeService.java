package com.exe.itsharing.service.trade;

import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.entity.trade.TradePostType;
import com.exe.itsharing.enums.entity.TradePostTypeEnum;
import com.exe.itsharing.interfaces.EnumFit;
import com.exe.itsharing.repository.trade.TradePostTypeRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TradePostTypeService implements EnumFit<TradePostType, TradePostTypeEnum> {
    private final TradePostTypeRepository tradePostTypeRepository;

    @Override
    public TradePostType get(TradePostTypeEnum tradePostTypeEnum) {
        return tradePostTypeRepository.findByCode(tradePostTypeEnum.name()).orElse(null);
    }

    public TradePostType findById(Long postTypeId) {
        return tradePostTypeRepository.findById(postTypeId).orElse(null);
    }

    public TradePostType findByCode(String postTypeCode) {
        return tradePostTypeRepository.findByCode(postTypeCode).orElse(null);
    }

    public void init() {
        if (tradePostTypeRepository.count() == 0) {
            List<TradePostType> types = List.of(
                TradePostType.builder().code(TradePostTypeEnum.OFFER.name()).name("Yêu cầu").build(),
                TradePostType.builder().code(TradePostTypeEnum.REQUEST.name()).name("Cung cấp").build()
            );
            tradePostTypeRepository.saveAll(types);
        }
    }
}
