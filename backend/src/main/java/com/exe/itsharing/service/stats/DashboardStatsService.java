package com.exe.itsharing.service.stats;

import java.security.Principal;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.stats.DashboardStatsDto;
import com.exe.itsharing.enums.entity.ReportStatus;
import com.exe.itsharing.enums.entity.TradeType;
import com.exe.itsharing.repository.report.ReportRepository;
import com.exe.itsharing.repository.trade.TradePostRepository;
import com.exe.itsharing.repository.user.UserRepository;
import com.exe.itsharing.util.ValidationUtils;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DashboardStatsService {
    private final UserRepository userRepository;
    private final TradePostRepository tradePostRepository;
    private final ReportRepository reportRepository;
    private final ValidationUtils validationUtils;

    /** Số liệu thống kê cho trang chủ Moderator/Admin — kiểm tra vai trò tại service. */
    public DashboardStatsDto getStats(Principal principal) {
        validationUtils.checkAdminOrModerator(principal, "Bạn không có quyền xem số liệu thống kê");
        return getStats();
    }

    public DashboardStatsDto getStats() {
        return DashboardStatsDto.builder()
                .totalUsers(userRepository.count())
                .totalTradePosts(tradePostRepository.count())
                .pendingReports(reportRepository.countByStatus(ReportStatus.PENDING))
                .activeSurveys(tradePostRepository.countActiveByType(TradeType.SURVEY))
                .build();
    }
}
