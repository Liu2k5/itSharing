package com.exe.itsharing.service.notification;

import com.exe.itsharing.util.SafeUtils;
import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.notification.AdminNotificationDto;
import com.exe.itsharing.entity.notification.AdminNotification;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.repository.notification.AdminNotificationRepository;
import com.exe.itsharing.repository.user.UserRepository;
import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminNotificationService {
    private final SafeUtils safeUtils;
    private final AdminNotificationRepository adminNotificationRepository;
    private final UserRepository userRepository;
    private final ValidationUtils validationUtils;

    public List<AdminNotificationDto> findLatest() {
        return adminNotificationRepository.findTop20ByOrderByCreatedAtDescIdDesc().stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public AdminNotificationDto create(AdminNotificationDto dto, Principal principal) {
        validationUtils.checkPrincipal(principal);
        User creator = validationUtils.checkExists(principal.getName(), userRepository, "Không tìm thấy người dùng");

        if (!validationUtils.isAdminOrModerator(principal.getName())) {
            throw new IllegalArgumentException("Bạn không có quyền tạo thông báo quản trị");
        }
        validationUtils.checkNotNull(dto, "Thông báo không được để trống");
        validationUtils.checkNotNull(dto.getTitle(), "Tiêu đề thông báo không được để trống");
        validationUtils.checkNotNull(dto.getContent(), "Nội dung thông báo không được để trống");

        AdminNotification notification = AdminNotification.builder()
                .title(dto.getTitle().trim())
                .content(dto.getContent().trim())
                .link(dto.getLink() == null || dto.getLink().isBlank() ? "/" : dto.getLink().trim())
                .createdBy(creator)
                .createdAt(LocalDateTime.now())
                .build();
        try {
            return toDto(adminNotificationRepository.save(notification));
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi tạo thông báo quản trị: " + e.getMessage(), e);
        }
    }

    private AdminNotificationDto toDto(AdminNotification entity) {
        if (entity == null) {
            return null;
        }
        return AdminNotificationDto.builder()
                .id(entity.getId())
                .title(entity.getTitle())
                .content(entity.getContent())
                .link(entity.getLink())
                .createdByUsername(safeUtils.safe(() -> entity.getCreatedBy().getUsername()))
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
