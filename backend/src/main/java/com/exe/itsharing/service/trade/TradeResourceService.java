package com.exe.itsharing.service.trade;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.trade.TradeResourceDto;
import com.exe.itsharing.entity.trade.TradeResource;
import com.exe.itsharing.enums.entity.AttachmentPaymentType;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.trade.TradeResourceRepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TradeResourceService implements DtoMapping<TradeResource, TradeResourceDto> {
    private final TradeResourceRepository attachmentRepository;

    @Override
    @Transactional
    public TradeResourceDto toDto(TradeResource entity) {
        if (entity == null) {
            return null;
        }
        return TradeResourceDto.builder()
                .id(entity.getId())
                .mimeType(entity.getMimeType())
                .url(entity.getUrl())
                .name(entity.getName())
                .size(entity.getSize())
                .createdAt(entity.getCreatedAt())
                .type(entity.getType())
                .build();
    }

    @Override
    public TradeResource toEntity(TradeResourceDto dto) {
        if (dto == null) {
            return null;
        }
        return TradeResource.builder()
                .id(dto.getId())
                .mimeType(dto.getMimeType())
                .url(dto.getUrl())
                .name(dto.getName())
                .size(dto.getSize())
                .createdAt(dto.getCreatedAt())
                .type(dto.getType())
                .build();
    }

    public List<TradeResource> findAll() {
        return attachmentRepository.findAll();
    }

    public TradeResource findById(Long id) {
        return attachmentRepository.findById(id).orElse(null);
    }

    public TradeResource save(TradeResource resource) {
        return attachmentRepository.save(resource);
    }

    public void delete(Long id) {
        attachmentRepository.deleteById(id);
    }

    public void init() {
        if (attachmentRepository.count() == 0) {
            LocalDateTime now = LocalDateTime.now();

            // ATTACHMENT dành cho bài OFFER + RESOURCE
            // Mỗi attachment là một tài nguyên có thể tải về, kèm loại phí

            // 1. Dataset khảo sát lương IT → PAID
            attachmentRepository.save(TradeResource.builder()
                    .mimeType("text/csv")
                    .url("https://storage.example.com/attachments/it-salary-survey-2025.csv")
                    .name("IT Salary Survey 2025.csv")
                    .size(2_560_000L)
                    .createdAt(now.minusDays(5))
                    .type(AttachmentPaymentType.PAID)
                    .build());

            // 2. Dataset biển báo giao thông → PAID
            attachmentRepository.save(TradeResource.builder()
                    .mimeType("application/zip")
                    .url("https://storage.example.com/attachments/traffic-sign-vn.zip")
                    .name("Traffic Sign Dataset Vietnam.zip")
                    .size(15_800_000L)
                    .createdAt(now.minusDays(3))
                    .type(AttachmentPaymentType.PAID)
                    .build());

            // 3. PDF hướng dẫn React → FREE
            attachmentRepository.save(TradeResource.builder()
                    .mimeType("application/pdf")
                    .url("https://storage.example.com/attachments/react-perf-guide.pdf")
                    .name("React Performance Optimization Guide.pdf")
                    .size(1_200_000L)
                    .createdAt(now.minusDays(7))
                    .type(AttachmentPaymentType.FREE)
                    .build());

            // 4. Script Python ML → FREE
            attachmentRepository.save(TradeResource.builder()
                    .mimeType("text/x-python")
                    .url("https://storage.example.com/attachments/ml-pipeline.py")
                    .name("ML Pipeline Training Script.py")
                    .size(45_000L)
                    .createdAt(now.minusDays(1))
                    .type(AttachmentPaymentType.FREE)
                    .build());

            // 5. Báo cáo pentest → PAID
            attachmentRepository.save(TradeResource.builder()
                    .mimeType("application/pdf")
                    .url("https://storage.example.com/attachments/pentest-report.pdf")
                    .name("Security Pentest Report - Sample.pdf")
                    .size(3_400_000L)
                    .createdAt(now.minusDays(2))
                    .type(AttachmentPaymentType.PAID)
                    .build());

            // 6. Dataset hành vi e-commerce → FREE
            attachmentRepository.save(TradeResource.builder()
                    .mimeType("text/csv")
                    .url("https://storage.example.com/attachments/ecommerce-behavior.csv")
                    .name("E-commerce User Behavior Dataset.csv")
                    .size(8_900_000L)
                    .createdAt(now.minusDays(10))
                    .type(AttachmentPaymentType.FREE)
                    .build());
        }
    }
}
