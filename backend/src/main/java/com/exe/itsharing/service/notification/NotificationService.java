package com.exe.itsharing.service.notification;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.notification.NotificationDto;
import com.exe.itsharing.entity.notification.Notification;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.notification.NotificationRepository;
import com.exe.itsharing.service.user.UserService;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class NotificationService implements DtoMapping<Notification, NotificationDto> {
    private final UserService userService;
    private final NotificationRepository notificationRepository;

    @Override
    public NotificationDto toDto(Notification entity) {
        if (entity == null) {
            return null;
        }
        return NotificationDto.builder()
                .id(entity.getId())
                .username(entity.getUser().getUsername())
                .content(entity.getContent())
                .url(entity.getUrl())
                .isRead(entity.getIsRead())
                .createdAt(entity.getCreatedAt())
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
                .url(dto.getUrl())
                .isRead(dto.getIsRead())
                .createdAt(dto.getCreatedAt())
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
                    .url("/")
                    .isRead(false)
                    .createdAt(LocalDateTime.now().minusHours(2).minusMinutes(30))
                    .build(),
                    Notification.builder()
                    .user(admin)
                    .content("Bạn đã nhận được 1000 bucket từ Nguyễn Văn Đài.")
                    .url("/bucket")
                    .isRead(false)
                    .createdAt(LocalDateTime.now().minusHours(1).minusMinutes(15))
                    .build(),
                    Notification.builder()
                    .user(admin)
                    .content("Đã đặt lịch phỏng vấn với Lê Trung Khoa vào ngày mai lúc 10:00.")
                    .url("/admin/notification")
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
                    .url("/welcome")
                    .isRead(false)
                    .createdAt(LocalDateTime.now().minusHours(2).minusMinutes(50))
                    .build(),
                    Notification.builder()
                    .user(userService.findById("member"))
                    .content("Bài đăng \"Trao đổi kinh nghiệm cùng chuyên gia Nhện Đa Giác\" của bạn đã nhận 50 lượt thích")
                    .url("/bucket")
                    .isRead(false)
                    .createdAt(LocalDateTime.now().minusHours(1).minusMinutes(0))
                    .build(),
                    Notification.builder()
                    .user(userService.findById("member"))
                    .content("Cảnh báo vi phạm!")
                    .url("/admin/notification")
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
                    .url("/welcome")
                    .isRead(false)
                    .createdAt(LocalDateTime.now().minusHours(2).minusMinutes(30))
                    .build(),
                    Notification.builder()
                    .user(userService.findById("moderator"))
                    .content("Bạn đã tặng 1000 bucket cho Nguyễn Thành Nam.")
                    .url("/bucket")
                    .isRead(false)
                    .createdAt(LocalDateTime.now().minusHours(1).minusMinutes(15))
                    .build(),
                    Notification.builder()
                    .user(userService.findById("moderator"))
                    .content("Bài đăng \"Chuyện với AI\" của bạn đã được duyệt.")
                    .url("/admin/notification")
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

    @Transactional
    public void markAsRead(Principal principal, Long id) throws RuntimeException {
        if (principal == null) {
            throw new RuntimeException("User not authenticated");
        }
        if (userService.existsByUsername(principal.getName()) == null) {
            throw new RuntimeException("User not found");
        }
        Notification notification = notificationRepository.findById(id).orElse(null);
        if (notification == null) {
            throw new RuntimeException("Notification not found");
        }
        notification.setIsRead(true);
        notificationRepository.save(notification);
    }

    @Transactional
    public void markAllAsRead(Principal principal) {
        if (principal == null) {
            throw new RuntimeException("User not authenticated");
        }
        if (userService.existsByUsername(principal.getName()) == null) {
            throw new RuntimeException("User not found");
        }
        List<Notification> notifications = notificationRepository.findByUser_Username(principal.getName());
        for (Notification notification : notifications) {
            notification.setIsRead(true);
        }
        notificationRepository.saveAll(notifications);
    }
}
