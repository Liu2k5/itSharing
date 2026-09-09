package com.exe.itsharing.service.payment;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.extern.slf4j.Slf4j;

/**
 * Tích hợp VietQR (api.vietqr.io / api.vietqr.vn).
 * - {@code lookup}: xác minh tài khoản ngân hàng (bin + accountNumber) khi người dùng cập nhật.
 * - {@code buildQrImageUrl}: sinh mã QR (dùng cổng ảnh công khai img.vietqr.io) để người trả
 *   quét và chuyển khoản.
 */
@Service
@Slf4j
public class VietQrService {
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${vietqr.lookup-url:https://api.vietqr.io/v2/lookup}")
    private String lookupUrl;

    @Value("${vietqr.qr-image-base:https://img.vietqr.io}")
    private String qrImageBase;

    @Value("${vietqr.client-id:}")
    private String clientId;

    @Value("${vietqr.api-key:}")
    private String apiKey;

    /** Kết quả tra cứu tài khoản ngân hàng. */
    public record BankLookup(String accountName, String accountNumber, String bin) {
    }

    /**
     * Xác minh (bin, accountNumber) qua {@code POST /v2/lookup}.
     * Trả về tên chủ tài khoản nếu hợp lệ; ném ngoại lệ khi thiếu key hoặc API báo lỗi.
     */
    public BankLookup lookup(String bin, String accountNumber) {
        if (bin == null || bin.isBlank() || accountNumber == null || accountNumber.isBlank()) {
            throw new IllegalArgumentException("Vui lòng chọn ngân hàng và nhập số tài khoản");
        }
        if (clientId == null || clientId.isBlank() || apiKey == null || apiKey.isBlank()) {
            throw new IllegalArgumentException("Chưa cấu hình VietQR (client-id/api-key). Vui lòng bổ sung trong application.private.properties.");
        }

        try {
            String raw = RestClient.create()
                    .post()
                    .uri(lookupUrl)
                    .header(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                    .header("x-client-id", clientId)
                    .header("x-api-key", apiKey)
                    .body(java.util.Map.of(
                            "bin", bin.trim(),
                            "accountNumber", accountNumber.trim()))
                    .retrieve()
                    .body(String.class);

            JsonNode root = objectMapper.readTree(raw);
            String code = root.path("code").asText();
            if (!"00".equals(code)) {
                throw new IllegalArgumentException("Không xác minh được tài khoản ngân hàng: "
                        + root.path("desc").asText("Lỗi không xác định từ VietQR"));
            }
            JsonNode data = root.path("data");
            String accountName = data.path("accountName").asText(null);
            if (accountName == null || accountName.isBlank()) {
                throw new IllegalArgumentException("Không tìm thấy tên chủ tài khoản. Kiểm tra lại số tài khoản.");
            }
            return new BankLookup(accountName, data.path("accountNumber").asText(accountNumber), data.path("bin").asText(bin));
        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            log.error("VietQrService.lookup lỗi: {}", e.getMessage());
            throw new IllegalArgumentException("Lỗi kết nối VietQR khi xác minh tài khoản: " + e.getMessage());
        }
    }

    /**
     * Sinh URL ảnh mã QR VietQR tĩnh (không cần key) cho tài khoản người nhận.
     * Người trả tiền quét mã này bằng app ngân hàng để chuyển khoản đúng số tiền + nội dung.
     */
    public String buildQrImageUrl(String bankCode, String accountNumber, String accountName,
            Long amount, String content) {
        String acct = accountNumber == null ? "" : accountNumber.trim();
        // Nếu không có code (mã viết tắt) thì truyền BIN vào — cổng ảnh chấp nhận cả hai.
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

    private String enc(String value) {
        return value == null ? "" : URLEncoder.encode(value, StandardCharsets.UTF_8);
    }
}
