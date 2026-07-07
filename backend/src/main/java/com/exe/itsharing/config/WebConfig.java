package com.exe.itsharing.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.core.convert.converter.Converter;
import org.springframework.format.FormatterRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import com.exe.itsharing.entity.task.ApplicationId;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addFormatters(FormatterRegistry registry) {
        registry.addConverter(new Converter<String, ApplicationId>() {
            @Override
            public ApplicationId convert(String source) {
                // Format: username_postId (e.g., "john_123")
                int underscoreIndex = source.lastIndexOf('_');
                if (underscoreIndex < 1) {
                    throw new IllegalArgumentException("Invalid ApplicationId format. Expected: username_postId");
                }
                String username = source.substring(0, underscoreIndex);
                Long postId = Long.parseLong(source.substring(underscoreIndex + 1));
                return ApplicationId.builder()
                        .username(username)
                        .postId(postId)
                        .build();
            }
        });
    }
}
