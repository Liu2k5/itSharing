package com.exe.itsharing.service.payment;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.exe.itsharing.config.Urls;

import lombok.extern.slf4j.Slf4j;

/**
 * Tích hợp PayOS (https://payos.vn) — cổng thanh toán chuyển khoản Napas 24/7.
 *
 * Dùng thay cho VietQR:
 * - {@code createPaymentRequest}: tạo link thanh toán (trả về checkoutUrl + mã QR).
 * - {@code verifyWebhookSignature}: xác thực chữ ký webhook PayOS (checksum-key + HMAC-SHA256).
 *
 * PayOS là cổng thanh toán kiểu merchant: số tiền khách quét QR sẽ vào tài khoản
 * PayOS của sàn (kênh thanh toán được cấu hình bằng client-id/api-key bên dưới).
 */
@Service
@Slf4j
public class PayOsService {
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${payos.base-url:https://api-merchant.payos.vn}")
    private String baseUrl;

    @Value("${payos.client-id:}")
    private String clientId;

    @Value("${payos.api-key:}")
    private String apiKey;

    @Value("${payos.checksum-key:}")
    private String checksumKey;

    /** URL công khai nhận webhook PayOS (vd: https://<host>/api/payos/webhook). */
    @Value("${payos.webhook:}")
    private String webhookUrl;

    /** Dữ liệu link thanh toán PayOS trả về khi tạo thành công. */
    public record PayOsLinkData(
            String paymentLinkId,
            Long orderCode,
            Long amount,
            String status,
            String checkoutUrl,
            String qrCode,
            String bin,
            String accountNumber,
            String accountName) {
    }

    /** Dữ liệu webhook PayOS sau khi đã xác thực chữ ký. */
    public record PayOsWebhook(
            Long orderCode,
            Long amount,
            String paymentLinkId,
            String reference,
            String status,
            String code,
            String desc) {
    }

    /**
     * Tạo link thanh toán PayOS.
     *
     * @param orderCode   mã đơn hàng duy nhất của sàn (số nguyên dương)
     * @param amount      số tiền (VND)
     * @param description mô tả thanh toán
     * @param returnUrl   URL khách quay về sau khi thanh toán thành công
     * @param cancelUrl   URL khách quay về khi huỷ
     */
    public PayOsLinkData createPaymentRequest(Long orderCode, Long amount, String description,
            String returnUrl, String cancelUrl) {
        if (clientId == null || clientId.isBlank() || apiKey == null || apiKey.isBlank()
                || checksumKey == null || checksumKey.isBlank()) {
            throw new IllegalArgumentException(
                    "Chưa cấu hình PayOS (client-id/api-key/checksum-key). Vui lòng bổ sung trong application.private.properties.");
        }
        if (orderCode == null || amount == null || amount <= 0) {
            throw new IllegalArgumentException("orderCode/amount không hợp lệ");
        }

        String signature = createSignature(amount, cancelUrl, description, orderCode, returnUrl);

        Map<String, Object> body = new TreeMap<>();
        body.put("orderCode", orderCode);
        body.put("amount", amount);
        body.put("description", description == null ? "" : description);
        body.put("returnUrl", returnUrl == null ? "" : returnUrl);
        body.put("cancelUrl", cancelUrl == null ? "" : cancelUrl);
        body.put("signature", signature);

        try {
            String raw = RestClient.create()
                    .post()
                    .uri(baseUrl + "/v2/payment-requests")
                    .header(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                    .header(HttpHeaders.USER_AGENT, "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36")
                    .header("x-client-id", clientId)
                    .header("x-api-key", apiKey)
                    .body(body)
                    .retrieve()
                    .body(String.class);

            JsonNode root = objectMapper.readTree(raw);
            String code = root.path("code").asText();
            if (!"00".equals(code)) {
                throw new IllegalArgumentException("PayOS không tạo được link thanh toán: "
                        + root.path("desc").asText("Lỗi không xác định"));
            }
            JsonNode data = root.path("data");
            return new PayOsLinkData(
                    data.path("paymentLinkId").asText(null),
                    data.hasNonNull("orderCode") ? data.path("orderCode").asLong() : orderCode,
                    data.hasNonNull("amount") ? data.path("amount").asLong() : amount,
                    data.path("status").asText("PENDING"),
                    data.path("checkoutUrl").asText(null),
                    data.path("qrCode").asText(null),
                    data.path("bin").asText(null),
                    data.path("accountNumber").asText(null),
                    data.path("accountName").asText(null));
        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            log.error("PayOsService.createPaymentRequest lỗi: {}", e.getMessage());
            throw new IllegalArgumentException("Lỗi kết nối PayOS khi tạo link thanh toán: " + e.getMessage());
        }
    }

    /**
     * Đăng ký / cập nhật webhook URL trên PayOS (POST /confirm-webhook).
     * PayOS sẽ gửi một payload mẫu tới URL để kiểm tra (phải trả HTTP 2xx).
     *
     * @param webhookUrl URL công khai trỏ tới {@code /api/payos/webhook}
     * @return true nếu PayOS xác nhận thành công (code 00)
     */
    public boolean confirmWebhook(String webhookUrl) {
        if (clientId == null || clientId.isBlank() || apiKey == null || apiKey.isBlank()) {
            log.warn("PayOS chưa cấu hình client-id/api-key — bỏ qua confirm-webhook");
            return false;
        }
        if (webhookUrl == null || webhookUrl.isBlank()) {
            return false;
        }
        // Đảm bảo URL trỏ đúng endpoint webhook của hệ thống
        String normalized = webhookUrl;
        if (!normalized.endsWith(Urls.API + Urls.PAYOS_WEBHOOK)) {
            normalized = webhookUrl.replaceAll("/+$", "") + Urls.API + Urls.PAYOS_WEBHOOK;
        }
        try {
            String raw = RestClient.create()
                    .post()
                    .uri(baseUrl + "/confirm-webhook")
                    .header(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                    .header(HttpHeaders.USER_AGENT, "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36")
                    .header("x-client-id", clientId)
                    .header("x-api-key", apiKey)
                    .body(Map.of("webhookUrl", normalized))
                    .retrieve()
                    .body(String.class);
            JsonNode root = objectMapper.readTree(raw);
            boolean ok = "00".equals(root.path("code").asText());
            if (ok) {
                log.info("PayOS confirm-webhook thành công cho {}", normalized);
            } else {
                log.warn("PayOS confirm-webhook thất bại: {} — {}", root.path("code").asText(), root.path("desc").asText());
            }
            return ok;
        } catch (Exception e) {
            log.error("PayOS confirm-webhook lỗi: {}", e.getMessage());
            return false;
        }
    }

    /**
     * Tạo chữ ký cho request tạo link thanh toán.
     * Data được sort theo alphabet: {@code amount=..&cancelUrl=..&description=..&orderCode=..&returnUrl=..}
     * rồi HMAC-SHA256 với checksum key.
     */
    public String createSignature(Long amount, String cancelUrl, String description,
            Long orderCode, String returnUrl) {
        StringBuilder sb = new StringBuilder();
        sb.append("amount=").append(amount)
                .append("&cancelUrl=").append(nvl(cancelUrl))
                .append("&description=").append(nvl(description))
                .append("&orderCode=").append(orderCode)
                .append("&returnUrl=").append(nvl(returnUrl));
        return hmacSha256Hex(sb.toString(), checksumKey);
    }

    /**
     * Xác thực webhook PayOS.
     * PayOS gửi chữ ký trong body theo field {@code signature} (HMAC-SHA256 của {@code data}
     * sort alphabetically bằng checksum key); một số phiên bản còn gửi thêm header
     * {@code x-payos-signature} là HMAC-SHA256 của toàn bộ raw body. Hàm này hỗ trợ cả hai.
     *
     * @param rawBody           toàn bộ chuỗi body (JSON) nhận được
     * @param headerSignature   giá trị header x-payos-signature (có thể null)
     */
    public PayOsWebhook verifyWebhook(String rawBody, String headerSignature) {
        if (rawBody == null || rawBody.isBlank() || checksumKey == null || checksumKey.isBlank()) {
            throw new IllegalArgumentException("Payload webhook rỗng hoặc chưa cấu hình checksum-key");
        }
        try {
            JsonNode root = objectMapper.readTree(rawBody);

            // 1) Nếu có header x-payos-signature → kiểm tra bằng HMAC toàn bộ raw body
            if (headerSignature != null && !headerSignature.isBlank()) {
                String expected = hmacSha256Hex(rawBody, checksumKey);
                if (!constantTimeEquals(expected, headerSignature)) {
                    throw new IllegalArgumentException("Chữ ký webhook PayOS không hợp lệ (header)");
                }
            } else {
                // 2) Ngược lại dùng field `signature` trong body → HMAC trên data (sort alphabetically)
                JsonNode data = root.path("data");
                String signature = root.path("signature").asText("");
                String dataStr = sortedQueryString(data);
                String expected = hmacSha256Hex(dataStr, checksumKey);
                if (signature.isBlank() || !constantTimeEquals(expected, signature)) {
                    throw new IllegalArgumentException("Chữ ký webhook PayOS không hợp lệ (body)");
                }
            }

            JsonNode data = root.path("data");
            return new PayOsWebhook(
                    data.hasNonNull("orderCode") ? data.path("orderCode").asLong() : null,
                    data.hasNonNull("amount") ? data.path("amount").asLong() : null,
                    data.path("paymentLinkId").asText(null),
                    data.path("reference").asText(null),
                    data.path("status").asText(data.path("code").asText("")),
                    root.path("code").asText(data.path("code").asText("")),
                    root.path("desc").asText(data.path("desc").asText("")));
        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            log.error("PayOsService.verifyWebhook lỗi: {}", e.getMessage());
            throw new IllegalArgumentException("Không đọc được webhook PayOS: " + e.getMessage());
        }
    }

    /** Sort các field của data theo alphabet rồi nối {@code k=v&k=v...} (giá trị null/undefined → rỗng). */
    private String sortedQueryString(JsonNode data) {
        List<String> parts = new ArrayList<>();
        if (data != null && data.isObject()) {
            data.fieldNames().forEachRemaining(name -> parts.add(name));
        }
        parts.sort(Comparator.naturalOrder());
        StringBuilder sb = new StringBuilder();
        boolean first = true;
        for (String key : parts) {
            if (!first) {
                sb.append("&");
            }
            JsonNode v = data.get(key);
            sb.append(key).append("=").append(nvl(v == null || v.isNull() ? "" : v.asText()));
            first = false;
        }
        return sb.toString();
    }

    private String hmacSha256Hex(String data, String key) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder();
            for (byte b : hash) {
                hex.append(String.format("%02x", b));
            }
            return hex.toString();
        } catch (Exception e) {
            throw new IllegalStateException("Lỗi HMAC-SHA256: " + e.getMessage(), e);
        }
    }

    private boolean constantTimeEquals(String a, String b) {
        if (a == null || b == null) {
            return false;
        }
        return java.security.MessageDigest.isEqual(
                a.getBytes(StandardCharsets.UTF_8), b.getBytes(StandardCharsets.UTF_8));
    }

    /**
     * Khi ứng dụng khởi động xong: nếu có cấu hình {@code payos.webhook} thì tự đăng ký
     * (confirm) webhook URL lên PayOS — tránh phải làm thủ công mỗi lần đổi tunnel/host.
     */
    @EventListener(ApplicationReadyEvent.class)
    public void autoRegisterWebhook() {
        if (webhookUrl == null || webhookUrl.isBlank()) {
            log.info("PayOS: chưa cấu hình payos.webhook — bỏ qua auto-register webhook");
            return;
        }
        confirmWebhook(webhookUrl);
    }

    private String nvl(String s) {
        return s == null ? "" : s;
    }
}
