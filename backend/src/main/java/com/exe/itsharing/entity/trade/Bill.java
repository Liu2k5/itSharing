package com.exe.itsharing.entity.trade;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Bill {
    @Id
    private Long id;

    @OneToOne
    @MapsId
    @JoinColumn(name = "id")
    private Trade trade;

    /** Tiêu đề bài đăng tại thời điểm hoàn tất giao dịch (tối đa 256 ký tự). */
    @Column(length = 256)
    private String tradePostTitle;

    private Long amount;

    /** Bản sao MÃ NGÂN HÀNG của người nhận thanh toán tại thời điểm tạo hóa đơn. */
    private String bankBin;

    /** Bản sao SỐ TÀI KHOẢN của người nhận thanh toán tại thời điểm tạo hóa đơn. */
    private String bankAccountNumber;

    private LocalDateTime createdAt;

}
