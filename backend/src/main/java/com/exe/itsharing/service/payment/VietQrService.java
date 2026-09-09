package com.exe.itsharing.service.payment;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import lombok.extern.slf4j.Slf4j;

/**
 * Sinh mã QR VietQR tĩnh để bên trả tiền chuyển khoản TRỰC TIẾP tới tài khoản
 * ngân hàng của người nhận (không đi qua tài khoản trung gian của sàn).
 *
 * Chỉ dùng cổng ảnh công khai {@code img.vietqr.io} — KHÔNG cần client-id/api-key.
 * (Không còn tra cứu chủ tài khoản — phần đó đã được bỏ theo yêu cầu.)
 */
@Service
@Slf4j
public class VietQrService {

    @Value("${vietqr.qr-image-base:https://img.vietqr.io}")
    private String qrImageBase;

    /**
     * Sinh URL ảnh mã QR VietQR tĩnh cho tài khoản người nhận.
     * Người trả tiền quét mã này bằng app ngân hàng để chuyển khoản đúng số tiền + nội dung.
     *
     * @param bankCode      mã viết tắt ngân hàng (vd MBBank) — nếu thiếu thì dùng BIN
     * @param accountNumber số tài khoản người nhận
     * @param accountName   tên chủ tài khoản (hiển thị trên QR, có thể null)
     * @param amount        số tiền cần chuyển (VND)
     * @param content       nội dung chuyển khoản (refCode)
     */
    public String buildQrImageUrl(String bankCode, String accountNumber, String accountName,
            Long amount, String content) {
        String acct = accountNumber == null ? "" : accountNumber.trim();
        String bankRef = (bankCode == null || bankCode.isBlank()) ? "" : bankCode;
        StringBuilder sb = new StringBuilder(qrImageBase)
                .append("/image/")
                .append(enc(bankRef))
                .append("-")
                .append(enc(acct))
                .append("-compact2.png?");
        boolean first = true;
        if (amount != null && amount > 0) {
            sb.append("amount=").append(amount);
            first = false;
        }
        if (content != null && !content.isBlank()) {
            if (!first) sb.append("&");
            sb.append("addInfo=").append(enc(content));
            first = false;
        }
        if (accountName != null && !accountName.isBlank()) {
            if (!first) sb.append("&");
            sb.append("accountName=").append(enc(accountName));
        }
        return sb.toString();
    }

    private String enc(String s) {
        return s == null ? "" : URLEncoder.encode(s, StandardCharsets.UTF_8);
    }
}
