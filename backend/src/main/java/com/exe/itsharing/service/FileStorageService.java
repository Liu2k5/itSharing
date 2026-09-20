package com.exe.itsharing.service;

import java.io.InputStream;
import java.security.Principal;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.exe.itsharing.enums.StorageBucket;
import com.exe.itsharing.util.ValidationUtils;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import software.amazon.awssdk.core.ResponseInputStream;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;
import software.amazon.awssdk.services.s3.model.ListObjectsV2Request;
import software.amazon.awssdk.services.s3.model.ListObjectsV2Response;

@Service
@RequiredArgsConstructor
@Slf4j
public class FileStorageService {
    private final S3Client s3Client;
    private final ValidationUtils validationUtils;

    public void upload(String bucketName, String key, InputStream data) {
        log.error("Bucket: {}, key: {}", bucketName, key);
        try {
            s3Client.putObject(builder -> builder.bucket(bucketName.toLowerCase()).key(key).build(),
                    RequestBody.fromInputStream(data, (long) data.available()));
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi tải tệp lên S3", e);
        }
    }

    public ResponseInputStream<GetObjectResponse> download(String bucketName, String key) {
        return s3Client.getObject(
            GetObjectRequest.builder()
                .bucket(bucketName.toLowerCase())
                .key(key)
            .build());
    }

    public void delete(String bucketName, String key) {
        try {
            s3Client.deleteObject(builder -> builder.bucket(bucketName.toLowerCase()).key(key).build());
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi xóa tệp trên S3: " + e.getMessage(), e);
        }
    }

    public List<S3ObjectSummary> listObjects(String bucketName) {
        ListObjectsV2Request req = ListObjectsV2Request.builder()
                .bucket(bucketName.toLowerCase())
                .build();
        ListObjectsV2Response res = s3Client.listObjectsV2(req);
        return res.contents().stream()
                .map(obj -> new S3ObjectSummary(obj.key(), obj.size(), obj.lastModified()))
                .collect(Collectors.toList());
    }

    // ─── Thao tác quản trị tệp: kiểm tra tham số + vai trò tại service ───

    private static final String FILE_STORAGE_FORBIDDEN = "Bạn không có quyền quản lý tệp";

    /**
     * Chuẩn hoá tên bucket về TÊN BUCKET THẬT đã cấu hình trong {@link StorageBucket}.
     *
     * <p>Chấp nhận cả ba cách viết:
     * <ul>
     *   <li>mã enum viết hoa — {@code EVIDENCE} (UI gửi lên như vậy)</li>
     *   <li>tên bucket thật — {@code itsharing-evidence} (các service nội bộ dùng)</li>
     *   <li>chữ thường — {@code evidence}</li>
     * </ul>
     * Nếu không khớp bucket nào (tên tuỳ biến) thì giữ nguyên tên người gọi ở dạng chữ thường.
     */
    public static String resolveBucketName(String bucketName) {
        if (bucketName == null || bucketName.isBlank()) {
            return bucketName;
        }
        String raw = bucketName.trim();
        for (StorageBucket bucket : StorageBucket.values()) {
            if (bucket.name().equalsIgnoreCase(raw) || bucket.getName().equalsIgnoreCase(raw)) {
                return bucket.getName();
            }
        }
        return raw.toLowerCase();
    }

    /** Liệt kê object trong bucket (chỉ admin/moderator). */
    public List<S3ObjectSummary> listObjects(Principal principal, String bucketName) {
        validationUtils.checkAdminOrModerator(principal, FILE_STORAGE_FORBIDDEN);
        validationUtils.checkStringNotEmpty(bucketName, "Bucket không được để trống");
        return listObjects(resolveBucketName(bucketName));
    }

    /** Xóa object khỏi bucket (chỉ admin/moderator). */
    public void delete(Principal principal, String bucketName, String key) {
        validationUtils.checkAdminOrModerator(principal, FILE_STORAGE_FORBIDDEN);
        validationUtils.checkStringNotEmpty(bucketName, "Bucket không được để trống");
        validationUtils.checkStringNotEmpty(key, "Khóa tệp không được để trống");
        delete(resolveBucketName(bucketName), key);
    }

    public record S3ObjectSummary(String key, long size, java.time.Instant lastModified) {}
}
