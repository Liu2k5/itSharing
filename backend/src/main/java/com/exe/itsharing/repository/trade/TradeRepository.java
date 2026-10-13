package com.exe.itsharing.repository.trade;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.exe.itsharing.entity.trade.Trade;
import com.exe.itsharing.enums.TradeBusinessStep;

public interface TradeRepository extends JpaRepository<Trade, Long> {

    Optional<Trade> findByTradePost_IdAndFromUser_UsernameAndToUser_Username(Long tradePostId, String username, String username2);

    // List<Trade> findByTradePost_IdAndFromUser_Username(Long tradePostId, String username);

    // List<Trade> findByTradePost_IdAndToUser_Username(Long tradePostId, String name);

    List<Trade> findByTradePost_Id(Long tradePostId);

    /**
     * Đếm số giao dịch "hợp lệ" của một bài đăng bằng MỘT câu COUNT.
     * Trước đây phải load cả TradePost rồi load toàn bộ Trade của bài đăng và filter trong Java
     * (2 truy vấn + load entity thừa cho mỗi bài đăng ⇒ N+1 nặng khi DB ở xa).
     * Lưu ý: businessStep lưu dạng STRING nên không so sánh `>` trong JPQL được — truyền sẵn danh sách bước hợp lệ.
     */
    @Query("""
            SELECT COUNT(t) FROM Trade t
            WHERE t.tradePost.id = :postId
                AND t.businessStep IN :steps
            """)
    long countValidTrades(@Param("postId") Long postId, @Param("steps") Collection<TradeBusinessStep> steps);

    /**
     * Đếm giao dịch hợp lệ cho MỘT TRANG bài đăng bằng MỘT câu GROUP BY duy nhất.
     * Trả về các cặp [tradePostId, số giao dịch] — dùng để map applicationCount mà không N+1.
     */
    @Query("""
            SELECT t.tradePost.id, COUNT(t) FROM Trade t
            WHERE t.tradePost.id IN :postIds
                AND t.businessStep IN :steps
            GROUP BY t.tradePost.id
            """)
    List<Object[]> countValidTradesByPostIds(@Param("postIds") Collection<Long> postIds,
            @Param("steps") Collection<TradeBusinessStep> steps);

    Integer countByTradePost_Id(Long tradePostId);

    /**
     * Các giao dịch của MỘT người dùng trên một bài đăng (bên trả hoặc bên nhận), cũ nhất trước.
     */
    @Query("""
            SELECT t FROM Trade t
            WHERE t.tradePost.id = :postId
                AND (t.fromUser.username = :username OR t.toUser.username = :username)
            ORDER BY t.id ASC
            """)
    List<Trade> findByTradePost_IdAndParticipant(@Param("postId") Long postId,
            @Param("username") String username);

    /**
     * Giao dịch của MỘT người dùng trên nhiều bài đăng (bên trả hoặc bên nhận), cũ nhất trước.
     * Trả về các bộ {@code [tradePostId, tradeId, businessStep]} — dùng để gắn {@code myTradeId}
     * vào DTO cho cả trang danh sách bằng MỘT truy vấn (không load entity, không N+1).
     */
    @Query("""
            SELECT t.tradePost.id, t.id, t.businessStep FROM Trade t
            WHERE t.tradePost.id IN :postIds
                AND (t.fromUser.username = :username OR t.toUser.username = :username)
            ORDER BY t.id ASC
            """)
    List<Object[]> findMyTradeIdsByPostIds(@Param("postIds") Collection<Long> postIds,
            @Param("username") String username);

    /** Số giao dịch đã HOÀN THÀNH mà người dùng là nhà cung cấp (bên nhận tiền). */
    long countByToUser_UsernameAndBusinessStep(String username, TradeBusinessStep step);

    /** Số giao dịch đang ở một bước nghiệp vụ (dùng đếm giao dịch đã hoàn thành). */
    long countByBusinessStep(TradeBusinessStep step);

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

    /** Đếm số giao dịch ĐANG THỰC HIỆN (chưa tới bước hoàn tất) mà người dùng tham gia (bên trả hoặc bên nhận). */
    @Query("""
            SELECT COUNT(t) FROM Trade t
            WHERE t.businessStep IS NOT NULL AND t.businessStep <> :completedStep
                AND (t.fromUser.username = :username OR t.toUser.username = :username)
            """)
    long countActiveByUsername(@Param("username") String username,
            @Param("completedStep") TradeBusinessStep completedStep);

    /** Tổng giá trị (price) các giao dịch người dùng ĐÃ TẠO với vai trò bên trả tiền từ một mốc thời gian. */
    @Query("""
            SELECT COALESCE(SUM(t.price), 0) FROM Trade t
            WHERE t.fromUser.username = :username AND t.createdAt >= :from
            """)
    Long sumMonthlyValueByPayer(@Param("username") String username,
            @Param("from") java.time.LocalDateTime from);

}
