package com.exe.itsharing.util;

import java.util.function.Supplier;

import org.springframework.stereotype.Component;

import lombok.extern.slf4j.Slf4j;

@Component
@Slf4j
public final class SafeUtils {
    public <T> T safe(Supplier<T> supplier, T defaultValue) {
        try {
            return supplier.get();
        } catch (Exception e) {
            // log.error(e.getMessage(), e);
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
