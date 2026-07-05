package com.exe.itsharing.controller;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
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
import com.exe.itsharing.dto.trade.TradeResourceDto;
import com.exe.itsharing.entity.trade.TradeResource;
import com.exe.itsharing.enums.entity.AttachmentPaymentType;
import com.exe.itsharing.service.FileStorageService;
import com.exe.itsharing.service.trade.TradeResourceService;

import lombok.RequiredArgsConstructor;
import software.amazon.awssdk.core.ResponseInputStream;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.TRADE_RESOURCE)
public class TradeResourceController {
    private final TradeResourceService tradeResourceService;
    private final FileStorageService fileStorageService;

    @GetMapping
    public List<TradeResourceDto> getAll() {
        return tradeResourceService.findAll().stream()
                .map(tradeResourceService::toDto)
                .toList();
    }

    @GetMapping("/{id}")
    public TradeResourceDto get(@PathVariable Long id) {
        return tradeResourceService.toDto(tradeResourceService.findById(id));
    }

    @PostMapping("/upload")
    public TradeResourceDto upload(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "type", defaultValue = "FREE") String type,
            @RequestParam(value = "bucket", defaultValue = "itsharing") String bucket) throws IOException {

        String originalName = file.getOriginalFilename();
        String mimeType = file.getContentType();
        long size = file.getSize();

        // Upload to S3
        fileStorageService.upload(bucket, file.getBytes());

        // Create TradeResource
        TradeResource resource = TradeResource.builder()
                .name(originalName)
                .mimeType(mimeType != null ? mimeType : "application/octet-stream")
                .size(size)
                .url(bucket) // store bucket name for download/delete reference
                .createdAt(LocalDateTime.now())
                .type(AttachmentPaymentType.valueOf(type.toUpperCase()))
                .build();
        resource = tradeResourceService.save(resource);
        return tradeResourceService.toDto(resource);
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<Resource> download(@PathVariable Long id) throws IOException {
        TradeResource resource = tradeResourceService.findById(id);
        if (resource == null) {
            return ResponseEntity.notFound().build();
        }

        String bucket = resource.getUrl();
        // The S3 key is the resource id as string
        String key = String.valueOf(resource.getId());
        
        ResponseInputStream<GetObjectResponse> s3Stream = fileStorageService.download(bucket, key);
        byte[] data = s3Stream.readAllBytes();

        ByteArrayResource body = new ByteArrayResource(data);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(resource.getMimeType()))
                .contentLength(data.length)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + resource.getName() + "\"")
                .body(body);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        TradeResource resource = tradeResourceService.findById(id);
        if (resource != null) {
            String bucket = resource.getUrl();
            String key = String.valueOf(resource.getId());
            fileStorageService.delete(bucket, key);
            tradeResourceService.delete(id);
        }
    }
}
