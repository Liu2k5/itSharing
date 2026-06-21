package com.exe.itsharing.service.trade;

import org.springframework.stereotype.Service;

import com.exe.itsharing.entity.trade.TradeType;
import com.exe.itsharing.enums.TradeTypeEnum;
import com.exe.itsharing.interfaces.EnumFit;
import com.exe.itsharing.repository.trade.TradeTypeRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TradeTypeService implements EnumFit<TradeType, TradeTypeEnum> {
    private final TradeTypeRepository tradeTypeRepository;

    @Override
    public TradeType get(TradeTypeEnum tradeTypeEnum) {
        return tradeTypeRepository.findByCode(tradeTypeEnum.name()).orElse(null);
    }

}
