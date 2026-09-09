package com.exe.itsharing.entity.bank;

import java.io.Serializable;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Ngân hàng Việt Nam — lưu mã BIN (6 chữ số) để tra cứu tài khoản / sinh mã VietQR.
 * Dữ liệu được seed trong {@code BankService.init()}.
 */
@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Table(name = "bank")
public class Bank implements Serializable {
    /** Mã BIN 6 chữ số của ngân hàng (vd: 970436 = Vietcombank). */
    @Id
    private String bin;

    /** Mã viết tắt của ngân hàng dùng khi sinh QR (vd: VCB). */
    private String code;

    /** Tên đầy đủ (vd: Ngân hàng TMCP Ngoại thương Việt Nam). */
    @Column(length = 200)
    private String name;

    /** Tên ngắn hiển thị (vd: Vietcombank). */
    private String shortName;

    /** URL logo ngân hàng (hiển thị trong form chọn ngân hàng). */
    @Column(length = 500)
    private String logo;
}
