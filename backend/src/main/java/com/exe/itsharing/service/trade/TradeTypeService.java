package com.exe.itsharing.service.trade;

import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.entity.trade.TradeType;
import com.exe.itsharing.enums.entity.TradeTypeEnum;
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

    public TradeType findById(Long typeId) {
        return tradeTypeRepository.findById(typeId).orElse(null);
    }

    public void init() {
        if (tradeTypeRepository.count() == 0) {
            List<TradeType> types = List.of(
                TradeType.builder().code(TradeTypeEnum.SURVEY.name()).name("Khảo sát").build(),
                TradeType.builder().code(TradeTypeEnum.RESOURCE.name()).name("Tài nguyên").build(),
                TradeType.builder().code(TradeTypeEnum.SUPPORT.name()).name("Hỗ trợ").build(),
                TradeType.builder().code(TradeTypeEnum.CONSULTATION.name()).name("Tư vấn").build(),
                TradeType.builder().code(TradeTypeEnum.TESTING.name()).name("Kiểm thử").build(),
                TradeType.builder().code(TradeTypeEnum.COLLABORATION.name()).name("Hợp tác").build()
            );
            tradeTypeRepository.saveAll(types);
        }
    }

    public TradeType findByCode(String upperCase) {
        return tradeTypeRepository.findByCode(upperCase).orElse(null);
    }

}
