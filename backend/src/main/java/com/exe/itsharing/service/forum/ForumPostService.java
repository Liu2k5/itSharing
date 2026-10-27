package com.exe.itsharing.service.forum;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.forum.CommentDto;
import com.exe.itsharing.dto.forum.ForumPostDto;
import com.exe.itsharing.dto.resource.ResourceDto;
import com.exe.itsharing.entity.forum.Comment;
import com.exe.itsharing.entity.forum.ForumPost;
import com.exe.itsharing.entity.resource.Resource;
import com.exe.itsharing.entity.skill.Category;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.StorageBucket;
import com.exe.itsharing.enums.entity.ReportContentType;
import com.exe.itsharing.event.forum.ForumCommentAddedEvent;
import com.exe.itsharing.event.forum.ForumPostCreatedEvent;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.forum.CommentRepository;
import com.exe.itsharing.repository.forum.ForumPostRepository;
import com.exe.itsharing.service.FileStorageService;
import com.exe.itsharing.service.resource.ResourceService;
import com.exe.itsharing.service.sanction.SanctionService;
import com.exe.itsharing.service.skill.CategoryService;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.SafeUtils;
import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ForumPostService implements DtoMapping<ForumPost, ForumPostDto> {
    private final ForumPostRepository forumPostRepository;
    private final CommentRepository commentRepository;
    private final UserService userService;
    private final CategoryService categoryService;
    private final ResourceService resourceService;
    private final FileStorageService fileStorageService;
    private final ValidationUtils validationUtils;
    private final SafeUtils safeUtils;
    private final SanctionService sanctionService;
    private final ApplicationEventPublisher applicationEventPublisher;
    private final com.exe.itsharing.service.user.MembershipService membershipService;

    @Override
    @Transactional
    public ForumPostDto toDto(ForumPost entity) {
        if (entity == null) return null;
        return ForumPostDto.builder()
                .id(entity.getId())
                .authorUsername(entity.getAuthor().getUsername())
                .authorFullName(entity.getAuthor().getFullname())
                .categoryIds(safeUtils.safe(() -> entity.getCategories().stream()
                        .map(Category::getId).toList()))
                .categoryNames(safeUtils.safe(() -> entity.getCategories().stream()
                        .map(Category::getName).toList()))
                .title(entity.getTitle())
                .content(entity.getContent())
                .createdAt(entity.getCreatedAt())
                .approved(entity.getApproved())
                .commentCount(commentRepository.findByPost_Id(entity.getId()).size())
                .resources(safeUtils.safe(() -> entity.getResources().stream()
                        .map(resourceService::toDto).toList()))
                .build();
    }

    @Override
    public ForumPost toEntity(ForumPostDto dto) {
        if (dto == null) return null;
        User author = userService.findById(dto.getAuthorUsername());
        List<Category> categories = dto.getCategoryIds() != null
                ? dto.getCategoryIds().stream()
                        .map(categoryService::findById)
                        .toList()
                : null;
        return ForumPost.builder()
                .id(dto.getId())
                .author(author)
                .categories(categories)
                .title(dto.getTitle())
                .content(dto.getContent())
                .createdAt(dto.getCreatedAt())
                .build();
    }

    @Transactional
    public CommentDto toCommentDto(Comment entity) {
        if (entity == null) return null;
        return CommentDto.builder()
                .id(entity.getId())
                .postId(safeUtils.safe(() -> entity.getPost().getId(), null))
                .username(entity.getUser().getUsername())
                .userFullName(entity.getUser().getFullname())
                .content(entity.getContent())
                .createdAt(entity.getCreatedAt())
                .parentId(safeUtils.safe(() -> entity.getParent().getId(), null))
                .replyCount(commentRepository.findByParent_Id(entity.getId()).size())
                .resources(safeUtils.safe(() -> entity.getResources().stream()
                        .map(resourceService::toDto).toList()))
                .build();
    }

    /**
     * Danh sách bài diễn đàn HIỂN THỊ CÔNG KHAI: chỉ bài đã duyệt, SẮP XẾP MỚI NHẤT TRƯỚC.
     * Gói Free có bài "chờ duyệt" → tác giả vẫn thấy bài của mình; Moderator/Admin thấy tất cả.
     */
    @Transactional
    public List<ForumPostDto> findAll(String q, Principal principal) {
        String username = principal == null ? null : principal.getName();
        boolean staff = username != null && safeUtils.safe(() -> validationUtils.isAdminOrModerator(username), false);
        java.util.stream.Stream<ForumPost> stream = forumPostRepository.findAllByOrderByCreatedAtDescIdDesc().stream()
                .filter(post -> Boolean.TRUE.equals(post.getApproved())
                        || staff
                        || (username != null && post.getAuthor() != null
                                && username.equals(post.getAuthor().getUsername())));
        if (q != null && !q.isBlank()) {
            String term = q.trim().toLowerCase();
            stream = stream.filter(p ->
                    (p.getTitle() != null && p.getTitle().toLowerCase().contains(term))
                    || (p.getContent() != null && p.getContent().toLowerCase().contains(term)));
        }
        return stream.map(this::toDto).toList();
    }

    /** Danh sách bài diễn đàn CHỜ DUYỆT (Moderator/Admin). */
    @Transactional
    public List<ForumPostDto> findPending(Principal principal) {
        validationUtils.checkAdminOrModerator(principal, "Bạn không có quyền duyệt bài diễn đàn");
        return forumPostRepository.findPending().stream()
                .map(this::toDto)
                .toList();
    }

    /** Duyệt / từ chối bài diễn đàn (Moderator/Admin). */
    @Transactional
    public ForumPostDto moderate(Long id, boolean approved, Principal principal) {
        validationUtils.checkAdminOrModerator(principal, "Bạn không có quyền duyệt bài diễn đàn");
        ForumPost post = validationUtils.checkExists(id, forumPostRepository, "Không tìm thấy bài viết: " + id);
        post.setApproved(approved);
        try {
            return toDto(forumPostRepository.save(post));
        } catch (Exception e) {
            throw new RuntimeException("Không thể duyệt bài diễn đàn: " + e.getMessage(), e);
        }
    }

    @Transactional
    public ForumPostDto findById(Long id) {
        return toDto(forumPostRepository.findById(id).orElse(null));
    }

    @Transactional
    public ForumPostDto create(ForumPostDto dto, Principal principal) {
        validationUtils.checkPrincipal(principal);
        // Người dùng bị cấm đăng bài diễn đàn / khóa / vô hiệu hóa không được tạo bài viết
        sanctionService.ensureAllowed(principal.getName(), ReportContentType.FORUM_POST);
        // Hạn mức theo gói người dùng (số bài diễn đàn / tháng)
        membershipService.checkForumPostQuota(principal.getName());
        // Tiêu đề ≤ 256 ký tự, nội dung ≤ 10000 ký tự (dùng chung với bài đăng giao dịch)
        validationUtils.checkPostTitle(dto.getTitle());
        validationUtils.checkPostContent(dto.getContent());

        try {
            dto.setAuthorUsername(principal.getName());
            dto.setCreatedAt(LocalDateTime.now());
            ForumPost post = toEntity(dto);
            post.setId(null);
            // Gói Bạc/Vàng (và nhân viên): không cần chờ duyệt; gói Free: chờ Moderator duyệt
            boolean autoApproved = membershipService.canAutoApprove(principal.getName());
            post.setApproved(autoApproved ? Boolean.TRUE : null);
            forumPostRepository.save(post);
            // Thông báo xác nhận cho CHÍNH tác giả (chủ bài đăng) kèm TRẠNG THÁI KIỂM DUYỆT.
            // Publish trong giao dịch nghiệp vụ → listener chạy ở AFTER_COMMIT
            // (xem ForumNotificationListener.onPostCreated).
            applicationEventPublisher.publishEvent(new ForumPostCreatedEvent(
                    post.getId(), principal.getName(), post.getTitle(), autoApproved));
            return toDto(post);
            
        } catch (Exception e) {
            throw new RuntimeException("Không thể tạo bài đăng: " + e.getMessage(), e);
        }
    }

    @Transactional
    public void delete(Long id, Principal principal) {
        validationUtils.checkPrincipal(principal);
        ForumPost post = forumPostRepository.findById(id).orElse(null);
        if (post == null) return;
        if (!post.getAuthor().getUsername().equals(principal.getName())) {
            throw new RuntimeException("Không có quyền thực hiện thao tác này");
        }
        // Delete associated resources from S3
        try {
            if (post.getResources() != null) {
                for (Resource res : post.getResources()) {
                    try {
                        fileStorageService.delete(res.getBucket().getName().toLowerCase(), res.getKey());
                    } catch (Exception ignored) { }
                }
            }
            forumPostRepository.delete(post);
        } catch (Exception e) {
            throw new RuntimeException("Không thể xóa bài đăng: " + e.getMessage(), e);
        }
    }

    @Transactional
    public ResourceDto uploadResource(Long postId, String originalName, String mimeType, long size,
            java.io.InputStream inputStream, StorageBucket bucket) {
        ForumPost post = validationUtils.checkExists(postId, forumPostRepository, "Bài đăng không tồn tại");

        try {
            Resource res = Resource.builder()
                    .name(originalName)
                    .mimeType(mimeType != null ? mimeType : "application/octet-stream")
                    .size(size)
                    .bucket(bucket)
                    .ownerUsername(safeUtils.safe(() -> post.getAuthor().getUsername(), null))
                    .key(String.valueOf(System.currentTimeMillis()))
                    .createdAt(LocalDateTime.now())
                    .build();
            res = resourceService.save(res);
    
            res.setKey(String.valueOf(res.getId()));
            resourceService.save(res);
    
            fileStorageService.upload(bucket.getName().toLowerCase(), res.getKey(), inputStream);
    
            // Associate with post
            List<Resource> resources = post.getResources();
            if (resources == null) {
                resources = new java.util.ArrayList<>();
            }
            resources.add(res);
            post.setResources(resources);
            forumPostRepository.save(post);
    
            return resourceService.toDto(res);
        } catch (Exception e) {
            throw new RuntimeException("Không thể tải lên tài nguyên: " + e.getMessage(), e);
        }
    }

    @Transactional
    public List<ResourceDto> getResources(Long postId) {
        ForumPost post = validationUtils.checkExists(postId, forumPostRepository, "Bài đăng không tồn tại");
        if (post.getResources() == null) return List.of();
        return post.getResources().stream()
                .map(resourceService::toDto).toList();
    }

    @Transactional
    public void init() {
        if (forumPostRepository.count() == 0) {
            User member = userService.findById("member");
            User member2 = userService.findById("member2");
            User member3 = userService.findById("member3");
            User moderator = userService.findById("moderator");

            Category catSE = categoryService.findById(1L);
            Category catAI = categoryService.findById(2L);
            Category catSecurity = categoryService.findById(3L);
            Category catDesign = categoryService.findById(4L);

            ForumPost p1 = ForumPost.builder()
                    .author(member)
                    .categories(List.of(catSE, catAI))
                    .title("Spring Boot + React: Kinh nghiệm xây dựng full-stack app")
                    .content("Mình đang làm một dự án ITSharing sử dụng Spring Boot 3 + Next.js 16. Có bạn nào từng làm kiểu kiến trúc này chưa? Mình muốn chia sẻ một số kinh nghiệm:\n\n1. Dùng DTO để tránh LazyInitializationException\n2. @Transactional rất quan trọng khi truy cập quan hệ lazy\n3. Nên dùng fetch join cho các truy vấn phức tạp\n\nMọi người có tips gì hay không?")
                    .approved(true)
                    .createdAt(LocalDateTime.now().minusDays(2))
                    .build();

            ForumPost p2 = ForumPost.builder()
                    .author(member2)
                    .categories(List.of(catAI))
                    .title("Học máy cơ bản cho người mới bắt đầu")
                    .content("Chào mọi người! Mình mới bắt đầu học về machine learning. \nMình đang tìm hiểu về:\n- supervised learning\n- neural networks\n- Python với scikit-learn\n\nCó ai có tài liệu hay giới thiệu không? Mình muốn tìm hiểu từ cơ bản đến nâng cao ạ.")
                    .approved(true)
                    .createdAt(LocalDateTime.now().minusDays(1))
                    .build();

            ForumPost p3 = ForumPost.builder()
                    .author(member3)
                    .categories(List.of(catSecurity, catSE))
                    .title("Lỗ hổng bảo mật phổ biến trong Web App 2026")
                    .content("Năm 2026 này, mình thấy vẫn còn rất nhiều web app bị tấn công bởi các lỗ hổng cơ bản:\n\n• SQL Injection - vẫn còn xuất hiện ở nhiều nơi\n• XSS - đặc biệt là các app dùng React mà quên sanitize\n• CSRF - quên implement token\n• Lỗi auth - session không an toàn\n\nMọi người có tools nào để check tự động không?")
                    .approved(true)
                    .createdAt(LocalDateTime.now().minusHours(12))
                    .build();

            ForumPost p4 = ForumPost.builder()
                    .author(moderator)
                    .categories(List.of(catDesign, catSE))
                    .title("UI/UX Tips cho ứng dụng IT Sharing")
                    .content("Xin chào! Mình là moderator. Hôm nay mình muốn chia sẻ một số tips UI/UX:\n\n1. Glassomorphic design đang hot, nhưng đừng lạm dụng\n2. Màu sắc cần có contrast tốt cho accessibility\n3. Animation giúp UX mượt mà hơn\n4. Mobile-first là bắt buộc\n\nCác bạn có feedback gì cho giao diện hiện tại của IT Sharing không?")
                    .approved(true)
                    .createdAt(LocalDateTime.now().minusHours(6))
                    .build();

            ForumPost p5 = ForumPost.builder()
                    .author(member)
                    .categories(List.of(catAI))
                    .title("RAG (Retrieval-Augmented Generation) là gì?")
                    .content("Mình mới tìm hiểu về RAG - một kỹ thuật kết hợp giữa retrieval và generation để cải thiện chất lượng LLM.\n\nCách hoạt động:\n1. Nhận câu hỏi từ user\n2. Truy xuất documents liên quan từ vector database\n3. Đưa context vào prompt cho LLM\n4. LLM sinh câu trả lời dựa trên context\n\nRất hữu ích cho chatbot hỗ trợ khách hàng!")
                    .approved(true)
                    .createdAt(LocalDateTime.now().minusHours(3))
                    .build();

            forumPostRepository.saveAll(List.of(p1, p2, p3, p4, p5));
        }
    }

    /**
     * Thêm bình luận từ body dạng Map ("content", "parentId" tuỳ chọn).
     * Việc phân tích và kiểm tra tham số được thực hiện tại service, không tại controller.
     */
    @Transactional
    public CommentDto addComment(Long postId, Map<String, String> body, Principal principal) {
        validationUtils.checkNotNull(body, "Dữ liệu bình luận không được để trống");
        Long parentId = null;
        String rawParentId = body.get("parentId");
        if (rawParentId != null && !rawParentId.isBlank()) {
            try {
                parentId = Long.valueOf(rawParentId.trim());
            } catch (NumberFormatException e) {
                throw new IllegalArgumentException("parentId không hợp lệ: " + rawParentId);
            }
        }
        return addComment(postId, body.get("content"), parentId, principal);
    }

    @Transactional
    public CommentDto addComment(Long postId, String content, Long parentId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        // Người dùng bị cấm bình luận / khóa / vô hiệu hóa không được bình luận
        sanctionService.ensureAllowed(principal.getName(), ReportContentType.COMMENT);
        if (content == null || content.isBlank()) {
            throw new IllegalArgumentException("Nội dung bình luận không được để trống");
        }
        ForumPost post = validationUtils.checkExists(postId, forumPostRepository, "Bài đăng không tồn tại");
        User user = userService.findById(principal.getName());

        Comment parent = null;
        if (parentId != null) {
            parent = validationUtils.checkExists(parentId, commentRepository, "Không tìm thấy bình luận cần phản hồi");
            if (parent.getPost() == null || !parent.getPost().getId().equals(postId)) {
                throw new IllegalArgumentException("Bình luận phản hồi không thuộc bài đăng này");
            }
            if (parent.getParent() != null) {
                throw new IllegalArgumentException("Chỉ có thể phản hồi bình luận gốc (1 cấp)");
            }
        }

        try {
            Comment comment = Comment.builder()
                    .post(post).user(user).content(content)
                    .parent(parent)
                    .createdAt(LocalDateTime.now()).build();
            commentRepository.save(comment);
    
            // Phát sự kiện để listener tạo thông báo cho chủ bài đăng / người được phản hồi
            String actor = user.getUsername();
            String previewText = preview(content);
            if (parent != null && parent.getUser() != null && !parent.getUser().getUsername().equals(actor)) {
                applicationEventPublisher.publishEvent(new ForumCommentAddedEvent(
                        postId, comment.getId(), actor, parent.getUser().getUsername(), previewText, true));
            } else if (parent == null && post.getAuthor() != null && !post.getAuthor().getUsername().equals(actor)) {
                applicationEventPublisher.publishEvent(new ForumCommentAddedEvent(
                        postId, comment.getId(), actor, post.getAuthor().getUsername(), previewText, false));
            }
            return toCommentDto(comment);
        } catch (Exception e) {
            throw new RuntimeException("Không thể thêm bình luận: " + e.getMessage(), e);
        }
    }

    @Transactional
    public ResourceDto uploadCommentResource(Long commentId, String originalName, String mimeType, long size,
            java.io.InputStream inputStream, StorageBucket bucket) {
        Comment comment = validationUtils.checkExists(commentId, commentRepository, "Không tìm thấy bình luận");

        try {
            Resource res = Resource.builder()
                    .name(originalName)
                    .mimeType(mimeType != null ? mimeType : "application/octet-stream")
                    .size(size)
                    .bucket(bucket)
                    .ownerUsername(safeUtils.safe(() -> comment.getUser().getUsername()))
                    .key(String.valueOf(System.currentTimeMillis()))
                    .createdAt(LocalDateTime.now())
                    .build();
            res = resourceService.save(res);
    
            res.setKey(String.valueOf(res.getId()));
            resourceService.save(res);
    
            fileStorageService.upload(bucket.getName().toLowerCase(), res.getKey(), inputStream);
    
            // Associate with comment
            List<Resource> resources = comment.getResources();
            if (resources == null) {
                resources = new java.util.ArrayList<>();
            }
            resources.add(res);
            comment.setResources(resources);
            commentRepository.save(comment);
    
            return resourceService.toDto(res);
        } catch (Exception e) {
            throw new RuntimeException("Không thể tải lên tài nguyên: " + e.getMessage(), e);
        }
    }

    @Transactional
    public List<ResourceDto> getCommentResources(Long commentId) {
        Comment comment = validationUtils.checkExists(commentId, commentRepository, "Không tìm thấy bình luận");
        if (comment.getResources() == null) return List.of();
        return comment.getResources().stream()
                .map(resourceService::toDto).toList();
    }

    @Transactional
    public void deleteComment(Long commentId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        Comment comment = commentRepository.findById(commentId).orElse(null);
        if (comment == null) return;
        if (!comment.getUser().getUsername().equals(principal.getName())) {
            throw new RuntimeException("Không có quyền thực hiện thao tác này");
        }

        try {
            // Xóa các phản hồi (con) của bình luận trước khi xóa chính nó
            for (Comment reply : commentRepository.findByParent_Id(commentId)) {
                deleteCommentResources(reply);
                commentRepository.delete(reply);
            }
            deleteCommentResources(comment);
            commentRepository.delete(comment);
        } catch (Exception e) {
            throw new RuntimeException("Không thể xóa bình luận: " + e.getMessage(), e);
        }
    }

    private void deleteCommentResources(Comment comment) {
        if (comment.getResources() != null) {
            for (Resource res : comment.getResources()) {
                try {
                    fileStorageService.delete(res.getBucket().getName().toLowerCase(), res.getKey());
                } catch (Exception ignored) { }
            }
        }
    }

    private String preview(String content) {
        String t = content == null ? "" : content.replaceAll("\\s+", " ").trim();
        return t.length() > 80 ? t.substring(0, 80) + "…" : t;
    }

    @Transactional
    public List<CommentDto> getComments(Long postId) {
        return commentRepository.findByPost_Id(postId).stream()
                .map(this::toCommentDto).toList();
    }
}
