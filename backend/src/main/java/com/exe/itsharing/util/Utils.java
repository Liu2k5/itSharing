package com.exe.itsharing.util;

import java.util.function.Supplier;

import org.springframework.stereotype.Component;

@Component
public final class Utils {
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
}
