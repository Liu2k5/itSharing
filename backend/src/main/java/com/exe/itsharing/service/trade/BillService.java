package com.exe.itsharing.service.trade;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.trade.BillDto;
import com.exe.itsharing.entity.trade.Bill;
import com.exe.itsharing.entity.trade.Trade;
import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.TradeBusinessStep;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.trade.BillRepository;
import com.exe.itsharing.repository.trade.TradePostRepository;
import com.exe.itsharing.repository.trade.TradeRepository;
import com.exe.itsharing.service.user.UserService;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class BillService implements DtoMapping<Bill, BillDto> {
    private final BillRepository billRepository;
    private final TradeRepository tradeRepository;
    private final TradePostRepository tradePostRepository;
    private final UserService userService;

    @Override
    public BillDto toDto(Bill entity) {
        if (entity == null) {
            return null;
        }
        return BillDto.builder()
                .id(entity.getId())
                .tradePostTitle(entity.getTradePostTitle())
                .amount(entity.getAmount())
                .createdAt(entity.getCreatedAt())
                .build();
    }

    @Override
    public Bill toEntity(BillDto dto) {
        if (dto == null) {
            return null;
        }
        return Bill.builder()
                .id(dto.getId())
                .tradePostTitle(dto.getTradePostTitle())
                .amount(dto.getAmount())
                .createdAt(dto.getCreatedAt())
                .build();
    }

    /**
     * Khởi tạo một vài hóa đơn (Bill) mẫu khi bảng chưa có dữ liệu.
     * Mỗi Bill gắn với một giao dịch (Trade) hoàn thành (COMPLETION),
     * lấy thông tin tiêu đề & số điểm từ bài đăng trao đổi tương ứng.
     */
    @Transactional
    public void init() {
        if (billRepository.count() > 0) {
            return;
        }

        User member = userService.findById("member");
        User member2 = userService.findById("member2");
        User moderator = userService.findById("moderator");
        if (member == null || member2 == null || moderator == null) {
            log.warn("BillService.init: chưa có đủ user mẫu, bỏ qua khởi tạo hóa đơn.");
            return;
        }

        List<TradePost> posts = tradePostRepository.findAll().stream()
                .filter(p -> p.getPrice() != null && p.getPrice() > 0)
                .limit(3)
                .toList();
        if (posts.isEmpty()) {
            log.warn("BillService.init: chưa có trade post nào để tạo hóa đơn mẫu.");
            return;
        }

        User[][] pairs = {
            { member, member2 },      // từ member → member2
            { member2, member },      // từ member2 → member
            { member, moderator },    // từ member → moderator
        };

        for (int i = 0; i < posts.size() && i < pairs.length; i++) {
            TradePost post = posts.get(i);
            User from = pairs[i][0];
            User to = pairs[i][1];

            // Tái sử dụng trade đã tồn tại (nếu có) để tránh vi phạm unique constraint
            Trade trade = tradeRepository
                    .findByTradePost_IdAndFromUser_UsernameAndToUser_Username(
                            post.getId(), from.getUsername(), to.getUsername())
                    .orElseGet(() -> tradeRepository.save(Trade.builder()
                            .tradePost(post)
                            .fromUser(from)
                            .toUser(to)
                            .businessStep(TradeBusinessStep.COMPLETION)
                            .price(post.getPrice())
                            .build()));

            // Đảm bảo trade có giá (các trade cũ có thể chưa được gán price)
            if (trade.getPrice() == null) {
                trade.setPrice(post.getPrice());
                tradeRepository.save(trade);
            }

            Bill bill = billRepository.save(Bill.builder()
                    .trade(trade)
                    .tradePostTitle(post.getTitle())
                    .amount(trade.getPrice())
                    .createdAt(LocalDateTime.now().minusDays(3L - i))
                    .build());

            log.info("BillService.init: tạo hóa đơn mẫu #{} — '{}' ({} Pts)",
                    bill.getId(), post.getTitle(), post.getPrice());
        }
    }

}
