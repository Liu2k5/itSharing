package com.exe.itsharing.service.notification;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.notification.NotificationDto;
import com.exe.itsharing.entity.notification.Notification;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.NotificationUrl;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.notification.NotificationRepository;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService implements DtoMapping<Notification, NotificationDto> {
    private final UserService userService;
    private final NotificationRepository notificationRepository;
    private final ValidationUtils validationUtils;

    @Override
    @Transactional
    public NotificationDto toDto(Notification entity) {
        if (entity == null) {
            return null;
        }
        return NotificationDto.builder()
                .id(entity.getId())
                .username(entity.getUser().getUsername())
                .content(entity.getContent())
                .relatedId(entity.getRelatedId())
                .url(entity.getUrl().getPath())
                .isRead(entity.getIsRead())
                .createdAt(entity.getCreatedAt())
                .expiresAt(entity.getExpiresAt())
                .build();
    }

    @Override
    public Notification toEntity(NotificationDto dto) {
        if (dto == null) {
            return null;
        }
        User user = userService.findById(dto.getUsername());
        return Notification.builder()
                .id(dto.getId())
                .user(user)
                .content(dto.getContent())
                .relatedId(dto.getRelatedId())
                .url(NotificationUrl.valueOf(dto.getUrl()))
                .isRead(dto.getIsRead())
                .createdAt(dto.getCreatedAt())
                .expiresAt(dto.getExpiresAt())
                .build();
    }

    public void init() {
        if (notificationRepository.count() == 0) {
            User admin = userService.findById("admin");
            notificationRepository.saveAll(
                List.of(
                    Notification.builder()
                    .user(admin)
                    .content("Chào mừng bạn đến với IT Sharing!")
                    .url(NotificationUrl.HOME)
                    .isRead(false)
                    .createdAt(LocalDateTime.now().minusHours(2).minusMinutes(30))
                    .build(),
                    Notification.builder()
                    .user(admin)
                    .content("Bạn đã nhận được 1000 bucket từ Nguyễn Văn Đài.")
                    .url(NotificationUrl.BUDGET_HISTORY)
                    .isRead(false)
                    .createdAt(LocalDateTime.now().minusHours(1).minusMinutes(15))
                    .build(),
                    Notification.builder()
                    .user(admin)
                    .content("Đã đặt lịch phỏng vấn với Lê Trung Khoa vào ngày mai lúc 10:00.")
                    .url(NotificationUrl.APPLICATION)
                    .isRead(false)
                    .createdAt(LocalDateTime.now().minusMinutes(45))
                    .build()
                )
            );
            notificationRepository.saveAll(
                List.of(
                    Notification.builder()
                    .user(userService.findById("member"))
                    .content("Cảnh báo vi phạm!")
                    .url(NotificationUrl.HOME)
                    .isRead(false)
                    .createdAt(LocalDateTime.now().minusHours(2).minusMinutes(50))
                    .build(),
                    Notification.builder()
                    .user(userService.findById("member"))
                    .content("Bài đăng \"Trao đổi kinh nghiệm cùng chuyên gia Nhện Đa Giác\" của bạn đã nhận 50 lượt thích")
                    .url(NotificationUrl.BUDGET_HISTORY)
                    .isRead(false)
                    .createdAt(LocalDateTime.now().minusHours(1).minusMinutes(0))
                    .build(),
                    Notification.builder()
                    .user(userService.findById("member"))
                    .content("Cảnh báo vi phạm!")
                    .url(NotificationUrl.NOTIFICATION)
                    .isRead(false)
                    .createdAt(LocalDateTime.now().minusMinutes(45))
                    .build()
                )
            );
            notificationRepository.saveAll(
                List.of(
                    Notification.builder()
                    .user(userService.findById("moderator"))
                    .content("Chào mừng bạn đến với IT Sharing!")
                    .url(NotificationUrl.HOME)
                    .isRead(false)
                    .createdAt(LocalDateTime.now().minusHours(2).minusMinutes(30))
                    .build(),
                    Notification.builder()
                    .user(userService.findById("moderator"))
                    .content("Bạn đã tặng 1000 bucket cho Nguyễn Thành Nam.")
                    .url(NotificationUrl.BUDGET_HISTORY)
                    .isRead(false)
                    .createdAt(LocalDateTime.now().minusHours(1).minusMinutes(15))
                    .build(),
                    Notification.builder()
                    .user(userService.findById("moderator"))
                    .content("Bài đăng \"Chuyện với AI\" của bạn đã được duyệt.")
                    .url(NotificationUrl.NOTIFICATION)
                    .isRead(false)
                    .createdAt(LocalDateTime.now().minusMinutes(45))
                    .build()
                )
            );
        }
    }

    public List<Notification> findByUsername(String username) {
        return notificationRepository.findByUser_Username(username);
    }

    public boolean existsByUsernameAndContent(String username, String content) {
        return notificationRepository.existsByUser_UsernameAndContent(username, content);
    }

    /**
     * Tạo một thông báo mới cho user (url là đường dẫn trang tương ứng).
     */
    @Transactional
    public Notification create(String username, String content, String url, String relatedId) {
        User user = userService.findById(username);
        if (user == null) {
            throw new IllegalArgumentException("Không tìm thấy người dùng: " + username);
        }
        NotificationUrl notifUrl = NotificationUrl.HOME;
        if (url != null) {
            for (NotificationUrl u : NotificationUrl.values()) {
                if (u.getPath().equals(url)) {
                    notifUrl = u;
                    break;
                }
            }
        }
        Notification notification = Notification.builder()
                .user(user)
                .content(content)
                .url(notifUrl)
                .relatedId(relatedId)
                .isRead(false)
                .createdAt(LocalDateTime.now())
                .build();
        return notificationRepository.save(notification);
    }

    private void checkUser(Principal principal) {
        validationUtils.checkPrincipal(principal, "Người dùng chưa đăng nhập");
        if (userService.existsByUsername(principal.getName()) == null) {
            throw new RuntimeException("Không tìm thấy người dùng");
        }
    }

    @Transactional
    public void markAsRead(Principal principal, Long id) throws RuntimeException {
        validationUtils.checkPrincipal(principal, "Người dùng chưa đăng nhập");
        Notification notification = validationUtils.checkExists(
                id,
                notificationRepository,
                "Không tìm thấy thông báo"
        );
        notification.setIsRead(true);
        notificationRepository.save(notification);
    }

    @Transactional
    public void markAllAsRead(Principal principal) {
        checkUser(principal);
        List<Notification> notifications = notificationRepository.findByUser_Username(principal.getName());
        for (Notification notification : notifications) {
            notification.setIsRead(true);
        }
        notificationRepository.saveAll(notifications);
    }

    @Transactional
    public void deleteExpiredNotifications() {
        int deleted = notificationRepository.deleteExpired(LocalDateTime.now());
        if (deleted > 0) {
            log.info("Đã xóa {} thông báo hết hạn", deleted);
        }
    }
}
