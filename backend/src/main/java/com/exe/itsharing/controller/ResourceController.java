package com.exe.itsharing.controller;

import java.io.IOException;
import java.time.LocalDateTime;
import java.security.Principal;
import java.util.List;

import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.resource.ResourceDto;
import com.exe.itsharing.entity.resource.Resource;
import com.exe.itsharing.enums.StorageBucket;
import com.exe.itsharing.service.FileStorageService;
import com.exe.itsharing.service.resource.ResourceService;
import com.exe.itsharing.util.ValidationUtils;

import lombok.RequiredArgsConstructor;
import software.amazon.awssdk.core.ResponseInputStream;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.RESOURCE)
public class ResourceController {
    private final ResourceService resourceService;
    private final FileStorageService fileStorageService;
    private final ValidationUtils validationUtils;

    @GetMapping
    public List<ResourceDto> getAll() {
        return resourceService.findAll().stream()
                .map(resourceService::toDto)
                .toList();
    }

    @GetMapping("/{id}")
    public ResourceDto get(@PathVariable Long id) {
        return resourceService.toDto(resourceService.findById(id));
    }

    @PostMapping("/upload/{bucketString}")
    public ResourceDto upload(
            @PathVariable String bucketString,
            @RequestParam("file") MultipartFile file,
            Principal principal) throws IOException {
        validationUtils.checkPrincipal(principal);
        validationUtils.checkNotNull(file, "Tệp không được để trống");
        if (file.isEmpty()) {
            throw new IllegalArgumentException("Tệp không được rỗng");
        }

        String originalName = file.getOriginalFilename();
        String mimeType = file.getContentType();
        long size = file.getSize();
        StorageBucket bucket = StorageBucket.valueOf(bucketString);

        // Create Resource first then assign bucket info
        com.exe.itsharing.entity.resource.Resource res = com.exe.itsharing.entity.resource.Resource.builder()
                .name(originalName)
                .mimeType(mimeType != null ? mimeType : "application/octet-stream")
                .size(size)
                .bucket(bucket)
                .key(String.valueOf(originalName + System.currentTimeMillis()))
                .createdAt(LocalDateTime.now())
                .build();
        res = resourceService.save(res);

        // Assign bucket after save, then upload to S3
        res.setBucket(bucket);
        res.setKey(String.valueOf(res.getId()));
        resourceService.save(res);
        fileStorageService.upload(bucket.getName().toLowerCase(), res.getKey(), file.getInputStream());

        return resourceService.toDto(res);
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<InputStreamResource> download(@PathVariable Long id) throws IOException {
        Resource resource = resourceService.findById(id);
        if (resource == null) {
            return ResponseEntity.notFound().build();
        }

        String bucket = resource.getBucket().getName().toLowerCase();
        String key = resource.getKey();
        
        ResponseInputStream<GetObjectResponse> s3Stream = fileStorageService.download(bucket, key);

        InputStreamResource body = new InputStreamResource(s3Stream);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(resource.getMimeType()))
                .contentLength(s3Stream.response().contentLength())
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + resource.getName() + "\"")
                .body(body);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id, Principal principal) {
        validationUtils.checkPrincipal(principal);
        com.exe.itsharing.entity.resource.Resource resource = resourceService.findById(id);
        if (resource != null) {
            String bucket = resource.getBucket().getName().toLowerCase();
            String key = resource.getKey();
            fileStorageService.delete(bucket, key);
            resourceService.delete(id);
        }
    }
}
