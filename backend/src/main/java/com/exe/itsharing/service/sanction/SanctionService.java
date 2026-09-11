package com.exe.itsharing.service.sanction;

import java.security.Principal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.sanction.SanctionDto;
import com.exe.itsharing.entity.sanction.Sanction;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.entity.ReportContentType;
import com.exe.itsharing.enums.entity.Role;
import com.exe.itsharing.enums.entity.SanctionStatus;
import com.exe.itsharing.enums.entity.SanctionType;
import com.exe.itsharing.event.sanction.SanctionChangedEvent;
import com.exe.itsharing.repository.sanction.SanctionRepository;
import com.exe.itsharing.repository.user.UserRepository;
import com.exe.itsharing.util.SafeUtils;
import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SanctionService {
    private static final int TEMP_LOCK_DAYS = 7;
    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    private final SanctionRepository sanctionRepository;
    private final UserRepository userRepository;
    private final ValidationUtils validationUtils;
    private final ApplicationEventPublisher applicationEventPublisher;
    private final SafeUtils safeUtils;

    public SanctionDto toDto(Sanction s) {
        if (s == null) {
            return null;
        }
        return SanctionDto.builder()
                .id(s.getId())
                .username(safeUtils.safe(() -> s.getUser().getUsername()))
                .type(s.getType())
                .status(s.getStatus())
                .reason(s.getReason())
                .createdByUsername(safeUtils.safe(() -> s.getCreatedBy().getUsername()))
                .createdAt(s.getCreatedAt())
                .expiresAt(s.getExpiresAt())
                .build();
    }

    /** Moderator/Admin áp dụng hình thức xử phạt cho một người dùng. */
    @Transactional
    public SanctionDto apply(SanctionDto dto, Principal principal) {
        validationUtils.checkPrincipal(principal);
        checkModerator(principal);
        if (dto == null || dto.getType() == null) {
            throw new IllegalArgumentException("Vui lòng chọn hình thức xử phạt");
        }
        if (dto.getUsername() == null || dto.getUsername().isBlank()) {
            throw new IllegalArgumentException("Vui lòng nhập tên người dùng cần xử phạt");
        }
        User moderator = validationUtils.checkExists(principal.getName(), userRepository, "Không tìm thấy người dùng");
        User target = validationUtils.checkExists(dto.getUsername(), userRepository, "Không tìm thấy người dùng: " + dto.getUsername());
        if (target.getUsername().equals(moderator.getUsername())) {
            throw new IllegalArgumentException("Bạn không thể tự xử phạt chính mình");
        }
        if (target.getRole() != null && target.getRole().contains(Role.ADMIN)) {
            throw new IllegalArgumentException("Không thể xử phạt tài khoản quản trị viên");
        }

        String reason = (dto.getReason() == null || dto.getReason().isBlank())
                ? defaultReason(dto.getType())
                : dto.getReason().trim();

        LocalDateTime now = LocalDateTime.now();
        // Các hình thức phạt nghiêm khắc chỉ giữ 1 bản đang hiệu lực (nếu có → gia hạn lại).
        boolean singleActive = dto.getType() != SanctionType.WARNING;
        Optional<Sanction> existingOpt = singleActive
                ? sanctionRepository.findFirstByUser_UsernameAndTypeAndStatus(
                        target.getUsername(), dto.getType(), SanctionStatus.ACTIVE)
                : Optional.empty();

        Sanction sanction;
        if (existingOpt.isPresent()) {
            sanction = existingOpt.get();
            sanction.setReason(reason);
            sanction.setCreatedBy(moderator);
            sanction.setCreatedAt(now);
            if (dto.getType() == SanctionType.TEMP_LOCK) {
                sanction.setExpiresAt(now.plusDays(TEMP_LOCK_DAYS));
            }
        } else {
            sanction = Sanction.builder()
                    .user(target)
                    .type(dto.getType())
                    .status(SanctionStatus.ACTIVE)
                    .reason(reason)
                    .createdBy(moderator)
                    .createdAt(now)
                    .expiresAt(dto.getType() == SanctionType.TEMP_LOCK ? now.plusDays(TEMP_LOCK_DAYS) : null)
                    .build();
        }
        SanctionDto saved;
        try {
            saved = toDto(sanctionRepository.save(sanction));
            applicationEventPublisher.publishEvent(new SanctionChangedEvent(
                    sanction.getId(), target.getUsername(), sanction.getType(), sanction.getReason(), false));
            return saved;
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi áp dụng hình thức xử phạt: " + e.getMessage(), e);
        }
    }

    /** Moderator/Admin gỡ bỏ hình thức xử phạt đang hiệu lực. */
    @Transactional
    public SanctionDto revoke(Long id, Principal principal) {
        validationUtils.checkPrincipal(principal);
        checkModerator(principal);
        Sanction sanction = validationUtils.checkExists(id, sanctionRepository, "Không tìm thấy hình thức xử phạt: " + id);
        if (sanction.getStatus() != SanctionStatus.ACTIVE) {
            throw new IllegalArgumentException("Hình thức xử phạt này không còn hiệu lực để gỡ bỏ");
        }
        sanction.setStatus(SanctionStatus.REVOKED);
        try {
            SanctionDto saved = toDto(sanctionRepository.save(sanction));
            if (sanction.getUser() != null) {
                applicationEventPublisher.publishEvent(new SanctionChangedEvent(
                        sanction.getId(),
                        sanction.getUser().getUsername(),
                        sanction.getType(),
                        sanction.getReason(),
                        true));
            }
            return saved;
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi gỡ bỏ hình thức xử phạt: " + e.getMessage(), e);
        }
    }

    /** Danh sách xử phạt (có thể lọc theo username hoặc trạng thái). */
    @Transactional
    public List<SanctionDto> list(String username, SanctionStatus status, Principal principal) {
        checkModerator(principal);
        List<Sanction> list;
        if (username != null && !username.isBlank()) {
            list = sanctionRepository.findByUser_UsernameOrderByCreatedAtDesc(username);
        } else if (status != null) {
            list = sanctionRepository.findByStatusOrderByCreatedAtDescIdDesc(status);
        } else {
            list = sanctionRepository.findAllByOrderByCreatedAtDescIdDesc();
        }
        // Tự động đánh dấu những khóa tạm thời đã hết hạn
        LocalDateTime now = LocalDateTime.now();
        for (Sanction s : list) {
            if (s.getStatus() == SanctionStatus.ACTIVE && isExpired(s, now)) {
                s.setStatus(SanctionStatus.EXPIRED);
                try {
                    sanctionRepository.save(s);
                } catch (Exception e) {
                    throw new RuntimeException("Lỗi khi cập nhật trạng thái xử phạt đã hết hạn: " + e.getMessage(), e);
                }
            }
        }
        return list.stream().map(this::toDto).toList();
    }

    /** Chặn hành động tạo nội dung nếu người dùng đang bị phạt tương ứng. */
    public void ensureAllowed(String username, ReportContentType action) {
        if (username == null) {
            return;
        }
        findBlocking(username, action).ifPresent(s -> {
            throw new IllegalArgumentException(blockMessage(s));
        });
    }

    /** Kiểm tra tài khoản có bị khóa tạm thời / vô hiệu hóa không (dùng cho đăng nhập & xác thực). */
    public boolean blocksLogin(String username) {
        return loginBlockMessage(username) != null;
    }

    /** Trả về thông báo nếu tài khoản đang bị khóa/vô hiệu hóa, ngược lại null. */
    public String loginBlockMessage(String username) {
        if (username == null) {
            return null;
        }
        LocalDateTime now = LocalDateTime.now();
        for (Sanction s : sanctionRepository.findByUser_UsernameAndStatus(username, SanctionStatus.ACTIVE)) {
            if (isExpired(s, now)) {
                continue;
            }
            SanctionType t = s.getType();
            if (t == SanctionType.TEMP_LOCK || t == SanctionType.DISABLE_ACCOUNT) {
                return blockMessage(s);
            }
        }
        return null;
    }

    private Optional<Sanction> findBlocking(String username, ReportContentType action) {
        LocalDateTime now = LocalDateTime.now();
        for (Sanction s : sanctionRepository.findByUser_UsernameAndStatus(username, SanctionStatus.ACTIVE)) {
            if (isExpired(s, now)) {
                continue;
            }
            SanctionType t = s.getType();
            boolean blocks = switch (action) {
                case TRADE_POST -> t == SanctionType.BAN_TRADE_POST
                        || t == SanctionType.TEMP_LOCK
                        || t == SanctionType.DISABLE_ACCOUNT;
                case MESSAGE -> t == SanctionType.BAN_MESSAGE
                        || t == SanctionType.TEMP_LOCK
                        || t == SanctionType.DISABLE_ACCOUNT;
                case FORUM_POST -> t == SanctionType.BAN_FORUM_POST
                        || t == SanctionType.TEMP_LOCK
                        || t == SanctionType.DISABLE_ACCOUNT;
                case COMMENT -> t == SanctionType.BAN_COMMENT
                        || t == SanctionType.TEMP_LOCK
                        || t == SanctionType.DISABLE_ACCOUNT;
                // Tố cáo trade/bài đăng không phải hành động tạo nội dung bị cấm
                default -> false;
            };
            if (blocks) {
                return Optional.of(s);
            }
        }
        return Optional.empty();
    }

    private boolean isExpired(Sanction s, LocalDateTime now) {
        return s.getExpiresAt() != null && !s.getExpiresAt().isAfter(now);
    }

    private String blockMessage(Sanction s) {
        return switch (s.getType()) {
            case TEMP_LOCK -> "Tài khoản của bạn đang bị khóa tạm thời"
                    + (s.getExpiresAt() == null ? "" : " đến " + s.getExpiresAt().format(FMT));
            case DISABLE_ACCOUNT -> "Tài khoản của bạn đã bị vô hiệu hóa";
            case BAN_TRADE_POST -> "Tài khoản của bạn đang bị cấm đăng bài trao đổi";
            case BAN_MESSAGE -> "Tài khoản của bạn đang bị cấm gửi tin nhắn";
            case BAN_FORUM_POST -> "Tài khoản của bạn đang bị cấm đăng bài diễn đàn";
            case BAN_COMMENT -> "Tài khoản của bạn đang bị cấm bình luận";
            default -> "Tài khoản của bạn đang bị hạn chế hoạt động";
        };
    }

    private void checkModerator(Principal principal) {
        validationUtils.checkPrincipal(principal);
        if (!validationUtils.isAdminOrModerator(principal.getName())) {
            throw new IllegalArgumentException("Bạn không có quyền quản lý xử phạt");
        }
    }

    private String defaultReason(SanctionType type) {
        return switch (type) {
            case WARNING -> "Vi phạm quy định cộng đồng";
            case TEMP_LOCK -> "Vi phạm nghiêm trọng, khóa tài khoản tạm thời";
            case DISABLE_ACCOUNT -> "Vi phạm rất nghiêm trọng, vô hiệu hóa tài khoản";
            default -> "Bị cấm hoạt động theo quy định";
        };
    }
}
