package com.exe.itsharing.service.resource;

import java.io.IOException;
import java.io.InputStream;
import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.exe.itsharing.dto.resource.ResourceDto;
import com.exe.itsharing.entity.resource.Resource;
import com.exe.itsharing.enums.StorageBucket;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.forum.CommentRepository;
import com.exe.itsharing.repository.forum.ForumPostRepository;
import com.exe.itsharing.repository.message.MessageRepository;
import com.exe.itsharing.repository.resource.ResourceDownloadRepository;
import com.exe.itsharing.repository.resource.ResourceRepository;
import com.exe.itsharing.repository.task.EvidenceRepository;
import com.exe.itsharing.repository.task.TaskRepository;
import com.exe.itsharing.repository.trade.TradePostRepository;
import com.exe.itsharing.repository.user.UserRepository;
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
    private final TradePostRepository tradePostRepository;
    private final TaskRepository taskRepository;
    private final EvidenceRepository evidenceRepository;
    private final UserRepository userRepository;
    private final ResourceDownloadRepository resourceDownloadRepository;
    private final ForumPostRepository forumPostRepository;
    private final CommentRepository commentRepository;
    private final MessageRepository messageRepository;
    private final com.exe.itsharing.service.user.MembershipService membershipService;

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
                .ownerUsername(entity.getOwnerUsername())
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
                .ownerUsername(dto.getOwnerUsername())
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

    /**
     * Tạo tài nguyên mới: lưu bản ghi DB trước, lấy id làm key, rồi upload nội dung lên S3.
     * ownerUsername là người dùng đã tải tệp lên (dùng cho trang "nội dung của tôi").
     */
    @Transactional
    public Resource upload(String originalName, String mimeType, long size,
            StorageBucket bucket, String ownerUsername, InputStream data) {
        // Hạn mức theo GÓI người dùng: dung lượng 1 tệp + tổng dung lượng lưu trữ
        if (ownerUsername != null) {
            membershipService.checkFileSize(ownerUsername, size);
            membershipService.checkTotalStorage(ownerUsername, size);
        }
        Resource res = Resource.builder()
                .name(originalName)
                .mimeType(mimeType != null ? mimeType : "application/octet-stream")
                .size(size)
                .bucket(bucket)
                .ownerUsername(ownerUsername)
                .key(String.valueOf(System.currentTimeMillis()))
                .createdAt(LocalDateTime.now())
                .build();
        try {
            res = save(res);
            res.setKey(String.valueOf(res.getId()));
            save(res);
            fileStorageService.upload(bucket.getName().toLowerCase(), res.getKey(), data);
            return res;
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi tải tài nguyên lên: " + e.getMessage(), e);
        }
    }

    /** Các tài nguyên mà một người dùng đã tải lên (trang "nội dung của tôi"). */
    @Transactional
    public List<ResourceDto> findMine(String username) {
        if (username == null) {
            return List.of();
        }
        return resourceRepository.findByOwnerUsernameOrderByCreatedAtDesc(username).stream()
                .map(this::toDto)
                .toList();
    }

    // ─── Thao tác của chính người dùng đang đăng nhập: kiểm tra tham số tại service ───

    /** Các tài nguyên do chính người dùng đang đăng nhập tải lên. */
    @Transactional
    public List<ResourceDto> findMine(Principal principal) {
        validationUtils.checkPrincipal(principal);
        return findMine(principal.getName());
    }

    /** Kiểm tra hạn mức tải xuống của người dùng trước khi trả tệp (theo gói). */
    public void checkDownloadQuota(String username, Long resourceId) {
        if (username == null) {
            return;
        }
        Resource resource = findById(resourceId);
        if (resource == null) {
            return;
        }
        membershipService.checkDownloadQuota(username, resource.getSize() == null ? 0L : resource.getSize());
    }

    /** Ghi nhận một lượt tải xuống (để tính hạn mức "download/tháng" của gói). */
    public void recordDownload(String username, Long resourceId) {
        membershipService.recordDownload(username, findById(resourceId));
    }

    /** Chuyển chuỗi bucket từ URL thành enum, báo lỗi rõ ràng nếu không hợp lệ. */
    public StorageBucket parseBucket(String bucketString) {
        if (bucketString == null || bucketString.isBlank()) {
            throw new IllegalArgumentException("Bucket không được để trống");
        }
        String raw = bucketString.trim();
        for (StorageBucket bucket : StorageBucket.values()) {
            // Chấp nhận cả mã enum (OFFER) và tên bucket thật (itsharing-offer), không phân biệt hoa/thường
            if (bucket.name().equalsIgnoreCase(raw) || bucket.getName().equalsIgnoreCase(raw)) {
                return bucket;
            }
        }
        throw new IllegalArgumentException("Bucket không hợp lệ: " + bucketString);
    }

    /**
     * Tải tài nguyên lên: kiểm tra người dùng, kiểm tra tệp rỗng/thiếu và bucket hợp lệ
     * ngay tại service (controller không cần kiểm tra tham số).
     */
    @Transactional
    public Resource upload(MultipartFile file, String bucketString, Principal principal) throws IOException {
        validationUtils.checkPrincipal(principal);
        validationUtils.checkNotNull(file, "Tệp không được để trống");
        if (file.isEmpty()) {
            throw new IllegalArgumentException("Tệp không được rỗng");
        }
        StorageBucket bucket = parseBucket(bucketString);
        return upload(
                file.getOriginalFilename(),
                file.getContentType(),
                file.getSize(),
                bucket,
                principal.getName(),
                file.getInputStream());
    }

    /** Tải tài nguyên lên một bucket đã biết (không cần parse chuỗi). */
    @Transactional
    public Resource upload(MultipartFile file, StorageBucket bucket, Principal principal) throws IOException {
        validationUtils.checkPrincipal(principal);
        validationUtils.checkNotNull(file, "Tệp không được để trống");
        if (file.isEmpty()) {
            throw new IllegalArgumentException("Tệp không được rỗng");
        }
        validationUtils.checkNotNull(bucket, "Bucket không được để trống");
        return upload(
                file.getOriginalFilename(),
                file.getContentType(),
                file.getSize(),
                bucket,
                principal.getName(),
                file.getInputStream());
    }

    /** Xóa tài nguyên: chỉ chủ sở hữu hoặc admin/moderator mới được xóa. */
    @Transactional
    public void delete(Principal principal, Long id) {
        validationUtils.checkPrincipal(principal);
        Resource resource = findById(id);
        if (resource == null) {
            return;
        }
        boolean isOwner = resource.getOwnerUsername() != null
                && resource.getOwnerUsername().equals(principal.getName());
        if (!isOwner && !validationUtils.isAdminOrModerator(principal.getName())) {
            throw new IllegalArgumentException("Bạn chỉ có thể xóa tài nguyên do chính mình tải lên");
        }
        delete(id);
    }

    /** Xóa tài nguyên: trước tiên đặt tham chiếu null / gỡ khỏi danh sách ở các thực thể
     * liên quan (bài đăng trao đổi, công việc, bằng chứng, avatar/banner, bài viết diễn đàn,
     * bình luận, tin nhắn...), sau đó xóa object trên S3 và bản ghi trong DB.
     */
    @Transactional
    public void delete(Long id) {
        if (id == null) {
            return;
        }
        Resource resource = resourceRepository.findById(id).orElse(null);
        if (resource == null) {
            return;
        }
        StorageBucket bucket = resource.getBucket();
        String key = resource.getKey();

        try {
            detachReferences(id);
            resourceRepository.flush();
            if (resourceRepository.existsById(id)) {
                resourceRepository.deleteById(id);
                resourceRepository.flush();
            }
            deleteFromStorage(bucket, key);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi xóa tài nguyên #" + id + ": " + e.getMessage(), e);
        }
    }

    /** Đặt null các @OneToOne/@ManyToOne và gỡ phần tử khỏi danh sách @OneToMany trỏ tới resource. */
    private void detachReferences(Long resourceId) {
        // Quan hệ một-một / nhiều-một: gán null
        for (var tp : tradePostRepository.findByResource_Id(resourceId)) {
            tp.setResource(null);
            tradePostRepository.save(tp);
        }
        for (var task : taskRepository.findByResource_Id(resourceId)) {
            task.setResource(null);
            taskRepository.save(task);
        }
        for (var ev : evidenceRepository.findByResource_Id(resourceId)) {
            ev.setResource(null);
            evidenceRepository.save(ev);
        }
        for (var u : userRepository.findByAvatar_Id(resourceId)) {
            u.setAvatar(null);
            userRepository.save(u);
        }
        for (var u : userRepository.findByBanner_Id(resourceId)) {
            u.setBanner(null);
            userRepository.save(u);
        }
        // Quan hệ một-nhiều một chiều (join table): gỡ khỏi danh sách
        for (var fp : forumPostRepository.findByResources_Id(resourceId)) {
            if (fp.getResources() != null) {
                fp.getResources().removeIf(r -> resourceId.equals(safeUtils.safe(() -> r.getId())));
                forumPostRepository.save(fp);
            }
        }
        for (var c : commentRepository.findByResources_Id(resourceId)) {
            if (c.getResources() != null) {
                c.getResources().removeIf(r -> resourceId.equals(safeUtils.safe(() -> r.getId())));
                commentRepository.save(c);
            }
        }
        for (var m : messageRepository.findByResource_Id(resourceId)) {
            if (m.getResource() != null) {
                m.getResource().removeIf(r -> resourceId.equals(safeUtils.safe(() -> r.getId())));
                messageRepository.save(m);
            }
        }
        // Lịch sử tải xuống của tệp bị xóa
        resourceDownloadRepository.deleteByResource_Id(resourceId);
    }

    private void deleteFromStorage(StorageBucket bucket, String key) {
        if (bucket == null || key == null) {
            return;
        }
        try {
            fileStorageService.delete(bucket.getName(), key);
        } catch (Exception ex) {
            log.warn("Could not delete object {}/{} from S3: {}", bucket, key, ex.getMessage());
        }
    }

    public Resource save(Resource resource) {
        return resourceRepository.save(resource);
    }

    public List<Resource> findAll() {
        return resourceRepository.findAll();
    }



}
