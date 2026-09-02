package com.exe.itsharing.service.resource;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.resource.ResourceDto;
import com.exe.itsharing.entity.resource.Resource;
import com.exe.itsharing.enums.StorageBucket;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.resource.ResourceRepository;
import com.exe.itsharing.service.FileStorageService;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.SafeUtils;
import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class ResourceService implements DtoMapping<Resource, ResourceDto> {
    private final ResourceRepository resourceRepository;
    private final UserService userService;
    private final SafeUtils safeUtils;
    private final ValidationUtils validationUtils;
    private final FileStorageService fileStorageService;

    @Override
    @Transactional
    public ResourceDto toDto(Resource entity) {
        if (entity == null) {
            return null;
        }
        return ResourceDto.builder()
                .id(entity.getId())
                .mimeType(entity.getMimeType())
                .bucket(entity.getBucket())
                .key(entity.getKey())
                .name(entity.getName())
                .size(entity.getSize())
                .createdAt(entity.getCreatedAt())
                .build();
    }

    @Override
    public Resource toEntity(ResourceDto dto) {
        if (dto == null) {
            return null;
        }
        return Resource.builder()
                .id(dto.getId())
                .mimeType(safeUtils.safe(() -> dto.getMimeType()))
                .bucket(dto.getBucket())
                .key(dto.getKey())
                .name(dto.getName())
                .size(dto.getSize())
                .createdAt(dto.getCreatedAt())
                .build();
    }

    public Resource findById(Long resourceId) {
        if (resourceId == null) {
            return null;
        }
        return resourceRepository.findById(resourceId).orElse(null);
    }

    public void init() {
        if (resourceRepository.count() == 0) {

            Resource csvDataset = Resource.builder()
                    .mimeType("text/csv")
                    .bucket(StorageBucket.OFFER)
                    .name("IT Salary Survey 2025.csv")
                    .size(2_560_000L)
                    .createdAt(LocalDateTime.now().minusDays(5))
                    .build();

            Resource trafficSignDataset = Resource.builder()
                    .mimeType("application/zip")
                    .bucket(StorageBucket.OFFER)
                    .name("Traffic Sign Dataset Vietnam.zip")
                    .size(15_800_000L)
                    .createdAt(LocalDateTime.now().minusDays(3))
                    .build();

            Resource reactGuide = Resource.builder()
                    .mimeType("application/pdf")
                    .bucket(StorageBucket.OFFER)
                    .name("React Performance Optimization Guide.pdf")
                    .size(1_200_000L)
                    .createdAt(LocalDateTime.now().minusDays(7))
                    .build();

            Resource mlPipelineScript = Resource.builder()
                    .mimeType("text/x-python")
                    .bucket(StorageBucket.OFFER)
                    .name("ML Pipeline Training Script.py")
                    .size(45_000L)
                    .createdAt(LocalDateTime.now().minusDays(1))
                    .build();

            Resource penTestReport = Resource.builder()
                    .mimeType("application/pdf")
                    .bucket(StorageBucket.OFFER)
                    .name("Security Pentest Report - Sample.pdf")
                    .size(3_400_000L)
                    .createdAt(LocalDateTime.now().minusDays(2))
                    .build();

            Resource ecommerceDataset = Resource.builder()
                    .mimeType("text/csv")
                    .bucket(StorageBucket.OFFER)
                    .name("E-commerce User Behavior Dataset.csv")
                    .size(8_900_000L)
                    .createdAt(LocalDateTime.now().minusDays(10))
                    .build();

            resourceRepository.save(csvDataset);
            resourceRepository.save(trafficSignDataset);
            resourceRepository.save(reactGuide);
            resourceRepository.save(mlPipelineScript);
            resourceRepository.save(penTestReport);
            resourceRepository.save(ecommerceDataset);
        }
    }

    public void delete(Long id) {
        if (id == null) {
            return;
        }
        Resource resource = resourceRepository.findById(id).orElse(null);
        if (resource != null) {
            String bucket = resource.getBucket().getName();
            String key = resource.getKey();
            try {
                fileStorageService.delete(bucket, key);
            } catch (Exception ex) {
                log.warn("Could not delete resource {} from S3: {}", resource.getId(), ex.getMessage());
            }
        }                
        resourceRepository.deleteById(id);
    }

    public Resource save(Resource resource) {
        return resourceRepository.save(resource);
    }

    public List<Resource> findAll() {
        return resourceRepository.findAll();
    }



}
