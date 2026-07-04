package com.exe.itsharing.util;

import java.security.Principal;
import java.util.function.Supplier;

/**
 * Utility methods for common validation checks in services,
 * reducing repetitive null/ existence/ ownership checks.
 */
public final class ValidationUtils {

    private ValidationUtils() {}

    /** Kiểm tra Principal không null */
    public static void checkPrincipal(Principal principal) {
        checkPrincipal(principal, "Unauthorized");
    }

    public static void checkPrincipal(Principal principal, String message) {
        if (principal == null) {
            throw new RuntimeException(message);
        }
    }

    /** Kiểm tra entity không null */
    public static <T> T checkNotNull(T entity, String name) {
        if (entity == null) {
            throw new RuntimeException(name + " not found");
        }
        return entity;
    }

    public static <T> T checkNotNull(T entity, String name, Object id) {
        if (entity == null) {
            throw new RuntimeException(name + " not found: " + id);
        }
        return entity;
    }

    /** Kiểm tra entity tồn tại qua repository */
    public static void checkExists(Supplier<Boolean> existsCheck, String name, Object id) {
        if (!existsCheck.get()) {
            throw new RuntimeException(name + " not found: " + id);
        }
    }

    /** Kiểm tra username không trùng khi tạo mới */
    public static void checkNotDuplicate(Supplier<Boolean> existsCheck, String name, Object id) {
        if (existsCheck.get()) {
            throw new RuntimeException(name + " already exists: " + id);
        }
    }

    /** Kiểm tra quyền sở hữu */
    public static void checkOwner(String ownerUsername, Principal principal, String action) {
        checkPrincipal(principal);
        if (!ownerUsername.equals(principal.getName())) {
            throw new RuntimeException("Only the owner can " + action);
        }
    }
}
