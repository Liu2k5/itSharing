package com.exe.itsharing.enums.event;

import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import lombok.extern.slf4j.Slf4j;

@Component
@Slf4j
public class StartListener {
    @EventListener
    public void onApplicationStart(ApplicationReadyEvent event) {
        log.info("Ứng dụng đã khởi động thành công");
    }
}
