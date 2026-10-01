package com.exe.itsharing.controller;

import java.util.List;
import java.util.Map;
import java.security.Principal;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.service.FileStorageService;
import com.exe.itsharing.service.FileStorageService.S3ObjectSummary;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.FILE_STORAGE)
public class FileStorageController {
    private final FileStorageService fileStorageService;

    /** GET /api/file-storage/buckets — Danh sách bucket có sẵn */
    @GetMapping("/buckets")
    public List<Map<String, Object>> getBuckets() {
        return List.of(
            Map.of("name", "OFFER", "label", "Tài nguyên (Resource Offer)"),
            Map.of("name", "TASK", "label", "Công việc (Task)"),
            Map.of("name", "EVIDENCE", "label", "Bằng chứng (Evidence)"),
            Map.of("name", "FORUM", "label", "Diễn đàn (Forum)"),
            Map.of("name", "PROFILE", "label", "Hồ sơ cá nhân (Profile)"),
            Map.of("name", "MESSAGE", "label", "Tệp đính kèm tin nhắn (Message)"),
            Map.of("name", "TRADE_POST", "label", "Ảnh minh họa bài đăng (Trade Post)")
        );
    }

    /** GET /api/file-storage/{bucket} — Liệt kê object trong bucket (nhận mã bucket: OFFER, TASK…) */
    @GetMapping("/{bucket}")
    public List<S3ObjectSummary> listObjects(@PathVariable String bucket, Principal principal) {
        return fileStorageService.listObjects(principal, bucket);
    }

    /** DELETE /api/file-storage/{bucket}/{key} — Xóa object khỏi S3 */
    @DeleteMapping("/{bucket}/{key}")
    public ResponseEntity<Void> deleteObject(@PathVariable String bucket, @PathVariable String key, Principal principal) {
        fileStorageService.delete(principal, bucket, key);
        return ResponseEntity.noContent().build();
    }
}
