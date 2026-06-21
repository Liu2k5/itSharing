package com.exe.itsharing.service.trade;

import org.springframework.stereotype.Service;

import com.exe.itsharing.entity.trade.TradePostType;
import com.exe.itsharing.enums.TradePostTypeEnum;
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

}
