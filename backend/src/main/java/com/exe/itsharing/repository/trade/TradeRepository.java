package com.exe.itsharing.repository.trade;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.exe.itsharing.entity.trade.Trade;
import com.exe.itsharing.enums.TradeBusinessStep;

public interface TradeRepository extends JpaRepository<Trade, Long> {

    Optional<Trade> findByTradePost_IdAndFromUser_UsernameAndToUser_Username(Long tradePostId, String username, String username2);

    // List<Trade> findByTradePost_IdAndFromUser_Username(Long tradePostId, String username);

    // List<Trade> findByTradePost_IdAndToUser_Username(Long tradePostId, String name);

    List<Trade> findByTradePost_Id(Long tradePostId);

    Integer countByTradePost_Id(Long tradePostId);

    /**
     * True nếu người dùng đang có giao dịch ở bước nghiệp vụ chỉ định — dùng để chặn
     * thay đổi thông tin ngân hàng khi còn giao dịch đang chờ xử lý.
     */
    @Query(
        """
        SELECT CASE WHEN COUNT(t) > 0 THEN true ELSE false END
        FROM Trade t WHERE t.fromUser.username = :username AND t.businessStep = :step
        """
    )
    boolean hasInStatus(String username, TradeBusinessStep step);

}
