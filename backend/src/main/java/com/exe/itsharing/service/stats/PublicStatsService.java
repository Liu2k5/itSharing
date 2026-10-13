package com.exe.itsharing.service.stats;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.stats.PublicStatsDto;
import com.exe.itsharing.enums.TradeBusinessStep;
import com.exe.itsharing.enums.entity.TradePostType;
import com.exe.itsharing.repository.trade.TradePostRepository;
import com.exe.itsharing.repository.trade.TradeRepository;
import com.exe.itsharing.repository.user.UserRepository;

import lombok.RequiredArgsConstructor;

/**
 * Số liệu thống kê CÔNG KHAI cho trang giới thiệu (không cần đăng nhập, không phân quyền).
 * Mỗi chỉ số là MỘT câu COUNT trên DB, không load entity.
 */
@Service
@RequiredArgsConstructor
public class PublicStatsService {
    private final UserRepository userRepository;
    private final TradePostRepository tradePostRepository;
    private final TradeRepository tradeRepository;

    public PublicStatsDto getStats() {
        return PublicStatsDto.builder()
                .totalMembers(userRepository.count())
                .totalRequests(tradePostRepository.countByPostType(TradePostType.REQUEST))
                .totalOffers(tradePostRepository.countByPostType(TradePostType.OFFER))
                .completedTrades(tradeRepository.countByBusinessStep(TradeBusinessStep.COMPLETION))
                .build();
    }
}
