package com.exe.itsharing.event.sanction;

import com.exe.itsharing.enums.entity.SanctionType;

/**
 * Phát ra khi một hình thức xử phạt được áp dụng (revoked=false)
 * hoặc được gỡ bỏ (revoked=true). Listener tạo Notification cho người bị xử phạt.
 */
public record SanctionChangedEvent(
    Long sanctionId,
    String targetUsername,
    SanctionType type,
    String reason,
    boolean revoked
) {
}
