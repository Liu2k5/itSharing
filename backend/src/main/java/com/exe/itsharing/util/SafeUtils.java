package com.exe.itsharing.util;

import java.util.function.Supplier;

import org.springframework.stereotype.Component;

@Component
public final class SafeUtils {
    public <T> T safe(Supplier<T> supplier, T defaultValue) {
        try {
            return supplier.get();
        } catch (Exception e) {
            return defaultValue;
        }
    }

    public <T> T safe(Supplier<T> supplier) {
        return safe(supplier, null);
    }

    public <T> T orGet(T value, T defaultValue) {
        return value != null ? value : defaultValue;
    }
}
