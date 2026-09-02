package com.exe.itsharing.service.user;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.user.BudgetHistoryDto;
import com.exe.itsharing.entity.user.BudgetHistory;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.user.BudgetHistoryRepository;
import com.exe.itsharing.repository.user.UserRepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class BudgetHistoryService implements DtoMapping<BudgetHistory, BudgetHistoryDto> {
    private final BudgetHistoryRepository budgetHistoryRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public BudgetHistoryDto toDto(BudgetHistory entity) {
        if (entity == null) {
            return null;
        }
        return BudgetHistoryDto.builder()
                .id(entity.getId())
                .username(entity.getUser() != null ? entity.getUser().getUsername() : null)
                .amount(entity.getAmount())
                .reason(entity.getReason())
                .createdAt(entity.getCreatedAt())
                .build();
    }

    @Override
    public BudgetHistory toEntity(BudgetHistoryDto dto) {
        if (dto == null) {
            return null;
        }
        User user = dto.getUsername() != null
                ? userRepository.findById(dto.getUsername()).orElse(null)
                : null;
        return BudgetHistory.builder()
                .id(dto.getId())
                .user(user)
                .amount(dto.getAmount())
                .reason(dto.getReason())
                .createdAt(dto.getCreatedAt())
                .build();
    }

    public List<BudgetHistory> findByUsername(String username) {
        return budgetHistoryRepository.findByUser_UsernameOrderByCreatedAtDesc(username);
    }

    public List<BudgetHistory> findAll() {
        return budgetHistoryRepository.findAllByOrderByCreatedAtDesc();
    }

    /**
     * Ghi lại một dòng lịch sử biến động điểm (bucket) cho một user.
     */
    @Transactional
    public BudgetHistory record(String username, Long amount, String reason) {
        User user = userRepository.findById(username).orElse(null);
        if (user == null) {
            throw new IllegalArgumentException("Không tìm thấy người dùng: " + username);
        }
        BudgetHistory history = BudgetHistory.builder()
                .user(user)
                .amount(amount)
                .reason(reason)
                .createdAt(LocalDateTime.now())
                .build();
        return budgetHistoryRepository.save(history);
    }

    public void init() {
        if (budgetHistoryRepository.count() > 0) {
            return;
        }
        User admin = userRepository.findById("admin").orElse(null);
        User member = userRepository.findById("member").orElse(null);
        User moderator = userRepository.findById("moderator").orElse(null);

        if (admin != null) {
            budgetHistoryRepository.saveAll(List.of(
                    BudgetHistory.builder().user(admin).amount(5000L).reason("Khởi tạo ví điểm").createdAt(LocalDateTime.now().minusDays(7)).build(),
                    BudgetHistory.builder().user(admin).amount(1000L).reason("Nhận tặng từ Nguyễn Văn Đài").createdAt(LocalDateTime.now().minusDays(3)).build(),
                    BudgetHistory.builder().user(admin).amount(-500L).reason("Ký quỹ yêu cầu khảo sát").createdAt(LocalDateTime.now().minusDays(1)).build()
            ));
        }
        if (member != null) {
            budgetHistoryRepository.saveAll(List.of(
                    BudgetHistory.builder().user(member).amount(3000L).reason("Khởi tạo ví điểm").createdAt(LocalDateTime.now().minusDays(7)).build(),
                    BudgetHistory.builder().user(member).amount(-200L).reason("Thuê hỗ trợ kỹ thuật").createdAt(LocalDateTime.now().minusDays(2)).build(),
                    BudgetHistory.builder().user(member).amount(400L).reason("Hoàn thành công việc").createdAt(LocalDateTime.now().minusHours(5)).build()
            ));
        }
        if (moderator != null) {
            budgetHistoryRepository.saveAll(List.of(
                    BudgetHistory.builder().user(moderator).amount(2000L).reason("Khởi tạo ví điểm").createdAt(LocalDateTime.now().minusDays(7)).build(),
                    BudgetHistory.builder().user(moderator).amount(-100L).reason("Ký quỹ bài đăng cung cấp").createdAt(LocalDateTime.now().minusDays(1)).build()
            ));
        }
        log.info("BudgetHistoryService.init: đã tạo lịch sử điểm mẫu.");
    }
}
