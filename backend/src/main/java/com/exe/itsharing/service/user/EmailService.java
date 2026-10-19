package com.exe.itsharing.service.user;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {
    private final JavaMailSender mailSender;

    @Value("${app.frontend.base-url}")
    private String frontendBaseUrl;

    @Value("${spring.mail.username}")
    private String fromEmail;

    /** Mật khẩu SMTP — chỉ dùng để cảnh báo sớm khi chưa cấu hình (xem {@link #warnIfMailNotConfigured()}). */
    @Value("${spring.mail.password:}")
    private String mailPassword;

    /**
     * Kiểm tra cấu hình mail ngay lúc khởi động. Khi thiếu username/password, Gmail sẽ từ chối
     * xác thực (AUTHENTICATIONFAILED) làm cả email kích hoạt lẫn email đặt lại mật khẩu thất bại;
     * cảnh báo rõ trong log để tránh mất thời gian dò lỗi.
     */
    @PostConstruct
    void warnIfMailNotConfigured() {
        if (fromEmail == null || fromEmail.isBlank() || mailPassword == null || mailPassword.isBlank()) {
            log.warn("CẤU HÌNH EMAIL CHƯA ĐẦY ĐỦ (spring.mail.username / spring.mail.password đang trống): "
                    + "email kích hoạt tài khoản và email đặt lại mật khẩu sẽ KHÔNG gửi được. "
                    + "Hãy đặt SPRING_MAIL_USERNAME / SPRING_MAIL_PASSWORD trong .env "
                    + "(Gmail yêu cầu App Password 16 ký tự, không phải mật khẩu đăng nhập).");
        }
    }

    /** Liên kết đặt lại mật khẩu gửi cho người dùng (cũng dùng để ghi log khi môi trường dev chưa có SMTP). */
    public String buildResetLink(String token) {
        return frontendBaseUrl + "/reset-password?token=" + token;
    }

    public void sendAccountActivationEmail(String toEmail, String username, String token) {
        if (toEmail == null || toEmail.isBlank()) {
            throw new IllegalArgumentException("Email không được để trống");
        }

        String verificationLink = frontendBaseUrl + "/verify-email?token=" + token;
        String subject = "Xác thực tài khoản ITSharing";
        String text = "Xin chào " + username + ",\n\n"
                + "Vui lòng nhấn vào liên kết sau để kích hoạt tài khoản:\n"
                + verificationLink + "\n\n"
                + "Liên kết này có hiệu lực trong 24 giờ.\n\n"
                + "Nếu bạn không đăng ký tài khoản này, vui lòng bỏ qua email này.";

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(toEmail);
            message.setSubject(subject);
            message.setText(text);
            message.setFrom(fromEmail);
            mailSender.send(message);
            log.info("Đã gửi email kích hoạt cho {}", toEmail);
        } catch (MailException e) {
            log.error("Gửi email kích hoạt thất bại cho {}: {}", toEmail, e.getMessage(), e);
            throw new IllegalStateException("Không thể gửi email xác thực tài khoản", e);
        }
    }

    public void sendPasswordResetEmail(String toEmail, String username, String token) {
        if (toEmail == null || toEmail.isBlank()) {
            throw new IllegalArgumentException("Email không được để trống");
        }

        String resetLink = buildResetLink(token);
        String subject = "Đặt lại mật khẩu ITSharing";
        String text = "Xin chào " + username + ",\n\n"
                + "Bạn vừa yêu cầu đặt lại mật khẩu cho tài khoản ITSharing.\n"
                + "Nhấn vào liên kết dưới đây để đặt lại mật khẩu:\n"
                + resetLink + "\n\n"
                + "Liên kết này có hiệu lực trong 1 giờ.\n\n"
                + "Nếu bạn không yêu cầu việc này, vui lòng bỏ qua email này.";

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(toEmail);
            message.setSubject(subject);
            message.setText(text);
            message.setFrom(fromEmail);
            mailSender.send(message);
            log.info("Đã gửi email đặt lại mật khẩu cho {}", toEmail);
        } catch (MailException e) {
            log.error("Gửi email đặt lại mật khẩu thất bại cho {}: {}", toEmail, e.getMessage(), e);
            throw new IllegalStateException("Không thể gửi email đặt lại mật khẩu", e);
        }
    }
}
