package com.exe.itsharing.service.trade;

import java.security.Principal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.resource.ResourceDto;
import com.exe.itsharing.dto.trade.TradePostDto;
import com.exe.itsharing.dto.task.ApplicationDto;
import com.exe.itsharing.dto.task.EvidenceDto;
import com.exe.itsharing.dto.task.TaskDto;
import com.exe.itsharing.dto.trade.TradePostDetailDto;
import com.exe.itsharing.dto.trade.TradePostDetailDto.TradeParticipantDto;
import com.exe.itsharing.entity.message.Conversation;
import com.exe.itsharing.entity.message.ConversationParticipant;
import com.exe.itsharing.entity.project.Project;
import com.exe.itsharing.entity.project.ProjectTask;
import com.exe.itsharing.entity.resource.Resource;
import com.exe.itsharing.entity.review.MemberReview;
import com.exe.itsharing.entity.skill.Skill;
import com.exe.itsharing.entity.task.Application;
import com.exe.itsharing.entity.task.ApplicationId;
import com.exe.itsharing.entity.task.Evidence;
import com.exe.itsharing.entity.task.Task;
import com.exe.itsharing.entity.trade.Trade;
import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.TradeBusinessStep;
import com.exe.itsharing.enums.entity.ReportContentType;
import com.exe.itsharing.enums.entity.TradePostType;
import com.exe.itsharing.enums.entity.TradeType;
import com.exe.itsharing.event.trade.TradePostModeratedEvent;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.message.ConversationParticipantRepository;
import com.exe.itsharing.repository.message.ConversationRepository;
import com.exe.itsharing.repository.review.MemberReviewRepository;
import com.exe.itsharing.repository.trade.TradePostRepository;
import com.exe.itsharing.repository.trade.TradeRepository;
import com.exe.itsharing.repository.user.UserRepository;
import com.exe.itsharing.repository.task.ApplicationRepository;
import com.exe.itsharing.repository.task.EvidenceRepository;
import com.exe.itsharing.repository.task.TaskRepository;
import com.exe.itsharing.service.FileStorageService;
import com.exe.itsharing.service.notification.NotificationService;
import com.exe.itsharing.service.project.ProjectService;
import com.exe.itsharing.service.project.ProjectTaskService;
import com.exe.itsharing.service.resource.ResourceService;
import com.exe.itsharing.service.sanction.SanctionService;
import com.exe.itsharing.service.skill.SkillService;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.SafeUtils;
import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class TradePostService implements DtoMapping<TradePost, TradePostDto> {
    private final TradePostRepository tradePostRepository;
    private final UserService userService;
    private final SkillService skillService;
    private final ProjectService projectService;
    private final ProjectTaskService projectTaskService;
    private final ValidationUtils validationUtils;
    private final ResourceService resourceService;
    private final ConversationRepository conversationRepository;
    private final ConversationParticipantRepository conversationParticipantRepository;
    private final TradeRepository tradeRepository;
    private final TaskRepository taskRepository;
    private final EvidenceRepository evidenceRepository;
    private final ApplicationRepository applicationRepository;
    private final TradeService tradeService;
    private final FileStorageService fileStorageService;
    private final UserRepository userRepository;
    private final SafeUtils safeUtils;
    private final SanctionService sanctionService;
    private final ApplicationEventPublisher applicationEventPublisher;
    private final com.exe.itsharing.service.payment.PaymentService paymentService;
    private final NotificationService notificationService;
    private final BillService billService;
    private final com.exe.itsharing.service.message.ConversationService conversationService;
    private final com.exe.itsharing.service.user.MembershipService membershipService;
    private final MemberReviewRepository memberReviewRepository;

    @Override
    @Transactional
    public TradePostDto toDto(TradePost entity) {
        if (entity == null) {
            return null;
        }
        return toDto(entity, validationUtils.countValidTrades(entity.getId()));
    }

    /**
     * Như {@link #toDto(TradePost)} nhưng nhận sẵn applicationCount đã đếm theo lô
     * (xem {@link #toDtoPage(Page)}) để KHÔNG phát sinh 1 truy vấn COUNT cho mỗi bài đăng.
     */
    public TradePostDto toDto(TradePost entity, int applicationCount) {
        return toDto(entity, applicationCount, null);
    }

    /**
     * Như trên nhưng kèm {@code myTradeId} — giao dịch của người đang xem trên bài đăng,
     * nạp theo lô ở {@link #toDtoPage(Page, String)}.
     */
    public TradePostDto toDto(TradePost entity, int applicationCount, Long myTradeId) {
        if (entity == null) {
            return null;
        }

        List<Skill> skills = entity.getSkill();

        ResourceDto resourceDto = resourceService.toDto(entity.getResource());
        return TradePostDto.builder()
                .id(entity.getId())
                .postType(safeUtils.safe(() -> entity.getPostType()))
                .username(entity.getUser().getUsername())
                .tradeType(safeUtils.safe(() -> entity.getType()))
                .skillId(skills.stream().map(skill -> safeUtils.safe(() -> skill.getId())).toList())
                .minutes(entity.getMinutes())
                .title(entity.getTitle())
                .content(entity.getContent())
                .url(entity.getUrl())
                .resultUrl(entity.getResultUrl())
                .projectTaskId(safeUtils.safe(() -> entity.getProjectTask().getId()))
                .deadline(entity.getDeadline())
                .applicationLimit(entity.getApplicationLimit())
                .price(entity.getPrice())
                .resource(resourceDto)
                .conversationId(safeUtils.safe(() -> entity.getConversation().getId()))
                .approved(entity.getApproved())
                .closed(entity.getClosed())
                .createdAt(entity.getCreatedAt())
                .userFullName(safeUtils.safe(() -> entity.getUser().getFullname()))
                .postTypeString(safeUtils.safe(() -> entity.getPostType().name()))
                .tradeTypeString(safeUtils.safe(() -> entity.getType().name()))
                .skillName(skills.stream().map(skill -> safeUtils.safe(() -> skill.getName())).toList())
                .projectName(safeUtils.safe(() -> entity.getProjectTask().getProject().getName()))
                .projectDescription(safeUtils.safe(() -> entity.getProjectTask().getProject().getDescription()))
                .projectWebsite(safeUtils.safe(() -> entity.getProjectTask().getProject().getWebsite()))
                .projectType(safeUtils.safe(() -> entity.getProjectTask().getProject().getType()))
                .projectTaskTitle(safeUtils.safe(() -> entity.getProjectTask().getTitle()))
                .projectTaskStatus(safeUtils.safe(() -> entity.getProjectTask().getStatus()))
                .applicationCount(applicationCount)
                .myTradeId(myTradeId)
                .imageId(safeUtils.safe(() -> entity.getImage().getId()))
                .imageName(safeUtils.safe(() -> entity.getImage().getName()))
                .build();
    }

    /**
     * Map cả TRANG bài đăng sang DTO bằng cách đếm applicationCount theo LÔ:
     * 1 câu GROUP BY cho toàn bộ bài đăng trong trang thay vì 1 câu cho mỗi bài.
     * Đồng thời nạp theo lô {@code myTradeId} (giao dịch của người xem trên từng bài) để thẻ ở
     * trang danh sách truyền được tradeId cho các nút nghiệp vụ — giống trang chi tiết.
     */
    private Page<TradePostDto> toDtoPage(Page<TradePost> page, String viewerUsername) {
        List<Long> ids = page.getContent().stream()
                .map(TradePost::getId)
                .filter(java.util.Objects::nonNull)
                .toList();
        Map<Long, Integer> counts = validationUtils.countValidTradesByPostIds(ids);
        Map<Long, Long> myTradeIds = myTradeIdsOf(ids, viewerUsername);
        return page.map(entity -> toDto(entity,
                counts.getOrDefault(entity.getId(), 0),
                myTradeIds.get(entity.getId())));
    }

    /**
     * Giao dịch của người xem trên từng bài đăng trong danh sách (1 truy vấn cho cả trang).
     * Ưu tiên giao dịch CHƯA hoàn tất, cũ nhất trước — để nút ở trang danh sách hiển thị đúng
     * bước đang xử lý (khớp cách trang chi tiết truyền tradeId cho từng người tham gia).
     */
    private Map<Long, Long> myTradeIdsOf(List<Long> postIds, String username) {
        if (username == null || postIds.isEmpty()) {
            return Map.of();
        }
        Map<Long, Long> openTrades = new java.util.HashMap<>();
        Map<Long, Long> completedTrades = new java.util.HashMap<>();
        for (Object[] row : tradeRepository.findMyTradeIdsByPostIds(postIds, username)) {
            Long postId = (Long) row[0];
            Long tradeId = (Long) row[1];
            // Truy vấn sắp theo trade.id ASC ⇒ putIfAbsent giữ giao dịch cũ nhất
            if (row[2] == TradeBusinessStep.COMPLETION) {
                completedTrades.putIfAbsent(postId, tradeId);
            } else {
                openTrades.putIfAbsent(postId, tradeId);
            }
        }
        // Chỉ dùng giao dịch đã hoàn tất khi người xem không còn giao dịch nào đang xử lý
        completedTrades.forEach(openTrades::putIfAbsent);
        return openTrades;
    }

    @Override
    public TradePost toEntity(TradePostDto dto) {
        if (dto == null) {
            return null;
        }
        TradePostType postType = dto.getPostType();
        User user = userService.findById(dto.getUsername());
        TradeType type = dto.getTradeType();
        List<Skill> skills = dto.getSkillId() == null
                ? List.of()
                : dto.getSkillId()
                        .stream()
                        .map(skillService::findById)
                        .toList();
        ProjectTask projectTask = dto.getProjectTaskId() != null 
            ? projectTaskService.findById(dto.getProjectTaskId()) 
            : null;
        Resource resource = dto.getResource() == null 
                                ? null 
                                : resourceService.toEntity(dto.getResource());
        // Ảnh minh họa: FE upload trước rồi gửi imageId (xem TradePostForm)
        Resource image = dto.getImageId() == null
                                ? null
                                : resourceService.findById(dto.getImageId());

        return TradePost.builder()
                .postType(postType)
                .user(user)
                .type(type)
                .skill(skills)
                .title(dto.getTitle())
                .content(dto.getContent())
                .url(dto.getUrl())
                .resultUrl(dto.getResultUrl())
                .minutes(dto.getMinutes())
                .projectTask(projectTask)
                .deadline(dto.getDeadline())
                .applicationLimit(dto.getApplicationLimit())
                .price(dto.getPrice())
                .resource(resource)
                .image(image)
                .approved(dto.getApproved())
                .closed(dto.getClosed())
                .createdAt(dto.getCreatedAt())
                .build();
    }

    public void init() {
        if (tradePostRepository.count() == 0) {
            User member = userService.findById("member");
            User member2 = userService.findById("member2");
            User moderator = userService.findById("moderator");

            Skill java = skillService.findByName("Java");
            Skill python = skillService.findByName("Python");
            Skill js = skillService.findByName("JavaScript");
            Skill ml = skillService.findByName("Machine Learning");
            Skill dl = skillService.findByName("Deep Learning");
            Skill nlp = skillService.findByName("Natural Language Processing");
            Skill networkSec = skillService.findByName("Network Security");
            Skill penTest = skillService.findByName("Penetration Testing");
            Skill photoshop = skillService.findByName("Adobe Photoshop");
            Project project1 = projectService.findByName("Dự án quản lý bán hàng");
            Project project2 = projectService.findByName("Dự án mẫu");
            Project project3 = projectService.findByName("Dự án mẫu 3");
            ProjectTask projectTask1 = projectTaskService.findFirstByProjectId(project1.getId());
            ProjectTask projectTask2 = projectTaskService.findFirstByProjectId(project2.getId());
            ProjectTask projectTask3 = projectTaskService.findFirstByProjectId(project3.getId());

            // ===== 1. SURVEY =====
            // REQUEST: Cần người điền khảo sát
            TradePost surveyRequest = TradePost.builder()
                    .postType(TradePostType.REQUEST)
                    .user(member)
                    .type(TradeType.SURVEY)
                    .skill(List.of(java))
                    .title("Khảo sát thị trường cho việc thuê dịch vụ viết phần mềm Java")
                    .content("Tôi cần khảo sát thị trường để thuê dịch vụ viết phần mềm Java. Ai có kinh nghiệm trong lĩnh vực này và có thể cung cấp dịch vụ chất lượng, vui lòng liên hệ với tôi.")
                    .minutes(60)
                    .price(50L)
                    .applicationLimit(100)
                    .approved(true)
                    .projectTask(projectTask1)
                    .build();

            // OFFER: Cung cấp dịch vụ khảo sát
            TradePost surveyOffer = TradePost.builder()
                    .postType(TradePostType.OFFER)
                    .user(member2)
                    .type(TradeType.SURVEY)
                    .skill(List.of(python, ml))
                    .title("Cung cấp panel khảo sát 500+ sinh viên CNTT")
                    .content("Nhóm mình có network 500+ sinh viên ngành công nghệ thông tin, sẵn sàng tham gia làm khảo sát chất lượng. Cam kết phản hồi có tâm, không spam. Hỗ trợ thiết kế biểu đồ kết quả.")
                    .minutes(120)
                    .price(200L)
                    .applicationLimit(50)
                    .approved(true)
                    .closed(true)
                    .projectTask(projectTask2)
                    .build();

            // ===== 2. RESOURCE =====
            // REQUEST: Yêu cầu tài nguyên
            TradePost resourceRequest = TradePost.builder()
                    .postType(TradePostType.REQUEST)
                    .user(member)
                    .type(TradeType.RESOURCE)
                    .skill(List.of(ml, dl))
                    .title("Cần bộ dữ liệu ảnh nhận diện biển báo giao thông Việt Nam")
                    .content("Mình đang làm đồ án về nhận diện biển báo giao thông bằng YOLO. Cần bộ dataset ảnh có annotation (XML/YOLO format) khoảng 5000+ ảnh biển báo thực tế tại Việt Nam. Sẵn sàng trả phí.")
                    .minutes(0)
                    .price(300L)
                    .applicationLimit(5)
                    .approved(true)
                    .closed(true)
                    .projectTask(projectTask1)
                    .build();

            // OFFER: Cung cấp tài nguyên — kèm attachments (file có thể tải về)
            TradePost resourceOffer = TradePost.builder()
                    .postType(TradePostType.OFFER)
                    .user(member2)
                    .type(TradeType.RESOURCE)
                    .skill(List.of(python, nlp))
                    .title("Dataset khảo sát lương IT Việt Nam 2025 - 2000+ mẫu")
                    .content("Bộ dữ liệu khảo sát chi tiết về thu nhập, ngôn ngữ lập trình chính, framework sử dụng và các chế độ phúc lợi tại thị trường Việt Nam. Định dạng CSV, đã được làm sạch và ẩn danh.")
                    .minutes(0)
                    .price(150L)
                    .applicationLimit(10)
                    .approved(true)
                    .closed(true)
                    .projectTask(projectTask2)
                    .resource(null)
                    .build();

            // ===== 3. SUPPORT =====
            // REQUEST: Cần hỗ trợ kỹ thuật
            TradePost supportRequest = TradePost.builder()
                    .postType(TradePostType.REQUEST)
                    .user(member)
                    .type(TradeType.SUPPORT)
                    .skill(List.of(js))
                    .title("Sửa lỗi Infinite Render khi dùng useEffect trong React")
                    .content("Mình đang làm chức năng fetch dữ liệu phân trang, nhưng khi chuyển page thì bị gọi API liên tục không dừng. Cần tìm dev hỗ trợ debug gấp qua TeamViewer. Code đang dùng Next.js + React Query.")
                    .minutes(120)
                    .price(300L)
                    .applicationLimit(3)
                    .approved(true)
                    .closed(true)
                    .projectTask(projectTask1)
                    .build();

            // OFFER: Cung cấp dịch vụ hỗ trợ
            TradePost supportOffer = TradePost.builder()
                    .postType(TradePostType.OFFER)
                    .user(moderator)
                    .type(TradeType.SUPPORT)
                    .skill(List.of(java, js, python))
                    .title("Senior Fullstack hỗ trợ debug & tối ưu hiệu năng")
                    .content("Mình là senior fullstack với 7 năm kinh nghiệm. Nhận hỗ trợ debug, tối ưu hiệu năng ứng dụng (React/Spring Boot/Node.js), fix bug CSS/Layout khó, cấu hình Docker CI/CD. Phục vụ nhiệt tình.")
                    .minutes(180)
                    .price(400L)
                    .applicationLimit(5)
                    .approved(true)
                    .closed(true)
                    .projectTask(projectTask2)
                    .build();

            // ===== 4. CONSULTATION =====
            // REQUEST: Cần tư vấn chuyên môn
            TradePost consultationRequest = TradePost.builder()
                    .postType(TradePostType.REQUEST)
                    .user(member2)
                    .type(TradeType.CONSULTATION)
                    .skill(List.of(java, networkSec))
                    .title("Tư vấn thiết kế hệ thống microservices cho E-commerce")
                    .content("Team mình đang chuyển đổi từ monolithic Spring Boot sang microservices. Cần chuyên gia tư vấn về cách phân tách service, xử lý distributed transaction, message queue và bảo mật giữa các service.")
                    .minutes(90)
                    .price(500L)
                    .applicationLimit(2)
                    .approved(true)
                    .closed(true)
                    .projectTask(projectTask3)
                    .build();

            // OFFER: Cung cấp dịch vụ tư vấn
            TradePost consultationOffer = TradePost.builder()
                    .postType(TradePostType.OFFER)
                    .user(moderator)
                    .type(TradeType.CONSULTATION)
                    .skill(List.of(python, ml, dl))
                    .title("Chuyên gia AI/ML tư vấn giải pháp học máy cho doanh nghiệp")
                    .content("Tiến sĩ AI với 10 năm kinh nghiệm. Nhận tư vấn 1-1 về: lựa chọn mô hình ML phù hợp, pipeline xử lý dữ liệu lớn, triển khai model lên production (MLOps), tối ưu chi phí cloud cho training.")
                    .minutes(60)
                    .price(600L)
                    .applicationLimit(3)
                    .approved(true)
                    .closed(true)
                    .projectTask(projectTask2)
                    .build();

            // ===== 5. TESTING =====
            // REQUEST: Cần kiểm thử
            TradePost testingRequest = TradePost.builder()
                    .postType(TradePostType.REQUEST)
                    .user(member)
                    .type(TradeType.TESTING)
                    .skill(List.of(js, java))
                    .title("Cần kiểm thử bảo mật cho ứng dụng Web Spring Boot")
                    .content("Ứng dụng web thương mại điện tử sắp ra mắt. Cần pentest và kiểm tra các lỗ hổng bảo mật: XSS, SQL Injection, CSRF, Authentication Bypass. Báo cáo chi tiết kèm cách khắc phục.")
                    .minutes(0)
                    .price(500L)
                    .applicationLimit(3)
                    .approved(true)
                    .closed(true)
                    .projectTask(projectTask1)
                    .build();

            // OFFER: Cung cấp dịch vụ kiểm thử
            TradePost testingOffer = TradePost.builder()
                    .postType(TradePostType.OFFER)
                    .user(member2)
                    .type(TradeType.TESTING)
                    .skill(List.of(penTest, networkSec))
                    .title("Cung cấp dịch vụ kiểm thử bảo mật & pentest chuyên nghiệp")
                    .content("Nhóm bảo mật với các chứng chỉ OSCP, CEH. Nhận kiểm thử: web app, mobile app, API, hạ tầng cloud. Báo cáo chi tiết lỗ hổng theo chuẩn OWASP Top 10 kèm video POC.")
                    .minutes(0)
                    .price(800L)
                    .applicationLimit(5)
                    .approved(true)
                    .closed(true)
                    .projectTask(projectTask2)
                    .build();

            // ===== 6. COLLABORATION =====
            // REQUEST: Tìm đối tác hợp tác
            TradePost collaborationRequest = TradePost.builder()
                    .postType(TradePostType.REQUEST)
                    .user(member)
                    .type(TradeType.COLLABORATION)
                    .skill(List.of(js, python, ml))
                    .title("Tìm Co-founder kỹ thuật cho ứng dụng AI học Tiếng Anh")
                    .content("Mình có ý tưởng app luyện nói Tiếng Anh sử dụng AI Speech Recognition. Cần tìm bạn đồng hành có kinh nghiệm về React Native (frontend), Python FastAPI (backend) và integrate model ASR. Chia sẻ 50% equity.")
                    .minutes(0)
                    .price(1000L)
                    .applicationLimit(3)
                    .approved(true)
                    .closed(true)
                    .projectTask(projectTask3)
                    .build();

            // OFFER: Đăng hồ sơ tìm dự án hợp tác
            TradePost collaborationOffer = TradePost.builder()
                    .postType(TradePostType.OFFER)
                    .user(member2)
                    .type(TradeType.COLLABORATION)
                    .skill(List.of(js, java, photoshop))
                    .title("Frontend Developer + UI/UX Designer tìm team làm dự án")
                    .content("Mình là Frontend Developer với 4 năm kinh nghiệm (React/Next.js/TypeScript) kiêm UI/UX Designer. Đang tìm team hoặc dự án open-source để đóng góp. Ưu tiên các dự án có tác động xã hội. Có thể làm part-time.")
                    .minutes(0)
                    .price(200L)
                    .applicationLimit(5)
                    .approved(true)
                    .closed(true)
                    .projectTask(projectTask2)
                    .build();

            tradePostRepository.saveAll(List.of(
                    surveyRequest, surveyOffer,
                    resourceRequest, resourceOffer,
                    supportRequest, supportOffer,
                    consultationRequest, consultationOffer,
                    testingRequest, testingOffer,
                    collaborationRequest, collaborationOffer
            ));

            log.info("Initialized {} trade posts with examples for all types", 12);
        }
    }

    @Transactional
    public List<TradePostDto> findAll() {
        return tradePostRepository.findAll().stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public TradePostDto create(TradePostDto tradePostDto, Principal principal) {
        validationUtils.checkPrincipal(principal);
        // Người dùng đang bị cấm đăng bài / khóa / vô hiệu hóa không được tạo bài mới
        sanctionService.ensureAllowed(principal.getName(), ReportContentType.TRADE_POST);
        validationUtils.checkNotNull(tradePostDto, "Dữ liệu bài đăng không được để trống");
        validationUtils.checkNotNull(tradePostDto.getPostType(), "Loại bài đăng không được để trống");
        validationUtils.checkNotNull(tradePostDto.getTradeType(), "Loại giao dịch không được để trống");
        if (tradePostDto.getUrl() != null || tradePostDto.getResultUrl() != null) {
            validationUtils.checkUrl(tradePostDto.getUrl(), "Đường dẫn URL không hợp lệ");
            validationUtils.checkUrl(tradePostDto.getResultUrl(), "Đường dẫn URL không hợp lệ");
        }

        if (tradePostDto.getPrice() == null) {
            throw new IllegalArgumentException("Chi phí không được để trống");
        }
        if (tradePostDto.getPrice() <= 0) {
            throw new IllegalArgumentException("Chi phí phải là số nguyên dương");
        }
        if (tradePostDto.getApplicationLimit() == null) {
            throw new IllegalArgumentException("Giới hạn tham gia không được để trống");
        }
        if (tradePostDto.getApplicationLimit() <= 0) {
            throw new IllegalArgumentException("Giới hạn tham gia phải là số nguyên dương");
        }

        // ─── Hạn mức theo GÓI người dùng (FREE / Bạc / Vàng) ───
        membershipService.checkTradePostQuota(principal.getName());
        membershipService.checkMaxTransactionValue(principal.getName(), tradePostDto.getPrice());

        // Chủ bài đăng LUÔN là người đang đăng nhập (không tin username do client gửi lên)
        tradePostDto.setUsername(principal.getName());

        try {
            TradePost tradePost = toEntity(tradePostDto);
            tradePost.setId(null);
            tradePost.setClosed(false);
            // Thời điểm tạo do BACKEND quyết định (dùng cho hạn mức "bài giao dịch/tháng" của gói)
            tradePost.setCreatedAt(java.time.LocalDateTime.now());
            // Gói Bạc/Vàng (và nhân viên): KHÔNG cần chờ duyệt — duyệt tự động.
            // Gói Free: giữ approved = false để vào hàng chờ Moderator duyệt.
            tradePost.setApproved(membershipService.canAutoApprove(principal.getName()) ? Boolean.TRUE : Boolean.FALSE);

            TradePost saved = tradePostRepository.save(tradePost);

            // Gắn ProjectTask: assignee = người tạo TradePost, status = PROCESSING
            projectTaskService.assignToCreator(tradePostDto.getProjectTaskId(), principal.getName());

            // Nội dung thông báo do BACKEND quyết định (không phụ thuộc frontend).
            String content = buildCreatedNotificationContent(
                    tradePostDto.getPostType(),
                    tradePostDto.getTradeType(),
                    tradePostDto.getTitle(),
                    tradePostDto.getPrice(),
                    tradePostDto.getApplicationLimit());
            try {
                notificationService.create(
                        principal.getName(), content,
                        com.exe.itsharing.enums.NotificationUrl.TRADE_POST.getPath(),
                        String.valueOf(saved.getId()));
            } catch (Exception ex) {
                log.warn("Không tạo được notification khi đăng bài #{}: {}", saved.getId(), ex.getMessage());
            }
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi tạo bài đăng: " + e.getMessage());
        }
        return tradePostDto;
    }

    /**
     * Quy định NỘI DUNG THÔNG BÁO khi tạo bài đăng — theo loại giao dịch (TradeType)
     * và chiều REQUEST/OFFER. Toàn bộ logic này nằm ở BACKEND.
     */
    private String buildCreatedNotificationContent(TradePostType postType, TradeType tradeType,
            String title, Long price, Integer applicationLimit) {
        boolean isOffer = postType == TradePostType.OFFER;
        long cost = (price == null ? 0 : price)
                * ((!isOffer && tradeType == TradeType.SURVEY && applicationLimit != null) ? applicationLimit : 1);
        String t = title != null ? title : "bài đăng";
        String costTxt = String.format("%,d", cost).replace(',', '.');

        if (tradeType == TradeType.SURVEY) {
            return isOffer
                    ? "Bạn đã đăng tin cung cấp dịch vụ khảo sát \"" + t + "\" thành công."
                    : "Bạn đã tạo thành công yêu cầu khảo sát \"" + t + "\" với tổng chi phí " + costTxt + "đ.";
        }
        if (tradeType == TradeType.SUPPORT) {
            return isOffer
                    ? "Bạn đã đăng tin cung cấp dịch vụ \"" + t + "\" với mức phí " + costTxt + "đ."
                    : "Yêu cầu \"" + t + "\" đã được đăng tuyển. Giá thanh toán: " + costTxt + "đ.";
        }
        if (tradeType == TradeType.CONSULTATION) {
            return isOffer
                    ? "Gói tư vấn chuyên gia \"" + t + "\" của bạn đã được đăng với giá " + costTxt + "đ."
                    : "Yêu cầu tư vấn \"" + t + "\" đã được đăng. Giá thanh toán: " + costTxt + "đ.";
        }
        if (tradeType == TradeType.COLLABORATION) {
            return isOffer
                    ? "Hồ sơ cộng tác \"" + t + "\" đã được đăng thành công."
                    : "Dự án tuyển đối tác \"" + t + "\" đã đăng tuyển. Giá thanh toán khi hoàn thành: " + costTxt + "đ.";
        }
        if (tradeType == TradeType.RESOURCE) {
            return isOffer
                    ? "Bạn đã chia sẻ tài nguyên \"" + t + "\" thành công."
                    : "Bạn đã đăng yêu cầu \"" + t + "\" với giá thanh toán " + costTxt + "đ.";
        }
        return "Bạn đã đăng bài \"" + t + "\" thành công.";
    }

    /**
     * Chủ bài viết cập nhật nội dung bài đăng.
     * Sau khi cập nhật: bài được mở lại (closed = false) và đặt approved = null
     * để đưa vào hàng chờ Moderator duyệt lại.
     */
    @Transactional
    public TradePostDto update(Long id, TradePostDto tradePostDto, Principal principal) {
        validationUtils.checkPrincipal(principal);
        TradePost existing = validationUtils.checkExists(id, tradePostRepository, "Không tìm thấy bài đăng: " + id);
        // Chỉ chủ bài đăng (hoặc quản trị viên/kiểm duyệt) được cập nhật
        if (!validationUtils.isTradePostOwner(existing, principal)
                && !validationUtils.isAdminOrModerator(principal.getName())) {
            throw new IllegalStateException("Bạn không có quyền cập nhật bài đăng này");
        }

        // Chỉ áp dụng những trường người dùng chỉnh sửa, giữ nguyên các trường còn lại
        if (tradePostDto.getTitle() != null) {
            existing.setTitle(tradePostDto.getTitle());
        }
        if (tradePostDto.getContent() != null) {
            existing.setContent(tradePostDto.getContent());
        }
        if (tradePostDto.getPrice() != null) {
            existing.setPrice(tradePostDto.getPrice());
        }
        if (tradePostDto.getMinutes() != null) {
            existing.setMinutes(tradePostDto.getMinutes());
        }
        if (tradePostDto.getApplicationLimit() != null) {
            existing.setApplicationLimit(tradePostDto.getApplicationLimit());
        }
        if (tradePostDto.getDeadline() != null) {
            existing.setDeadline(tradePostDto.getDeadline());
        }
        if (tradePostDto.getUrl() != null) {
            existing.setUrl(tradePostDto.getUrl());
        }
        if (tradePostDto.getResultUrl() != null) {
            existing.setResultUrl(tradePostDto.getResultUrl());
        }
        if (tradePostDto.getSkillId() != null) {
            // Dùng ArrayList (mutable) — gán immutable (Stream.toList()) vào @ManyToMany
            // của entity đang quản lí sẽ gây UnsupportedOperationException khi Hibernate flush.
            List<Skill> updatedSkills = tradePostDto.getSkillId().stream()
                    .map(skillService::findById)
                    .toList();
            existing.setSkill(new java.util.ArrayList<>(updatedSkills));
        }
        // Ảnh minh họa mới (FE upload rồi gửi imageId); không gửi ⇒ giữ ảnh cũ
        if (tradePostDto.getImageId() != null) {
            existing.setImage(resourceService.findById(tradePostDto.getImageId()));
        }

        // Cập nhật nội dung → quay lại trạng thái chờ duyệt
        existing.setClosed(false);
        existing.setApproved(null);
        try {
            return toDto(tradePostRepository.save(existing));
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi cập nhật bài đăng #" + id + ": " + e.getMessage(), e);
        }
    }

    @Transactional
    public void delete(Long id, Principal principal) {
        validationUtils.checkPrincipal(principal);
        try {
            tradePostRepository.deleteById(id);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi xóa bài đăng #" + id + ": " + e.getMessage(), e);
        }
    }

    /** Danh sách bài đăng chờ Moderator duyệt. */
    @Transactional
    public List<TradePostDto> findPending() {
        return tradePostRepository.findPendingByOrderByCreatedAtDescIdDesc().stream()
                .map(this::toDto)
                .toList();
    }

    /** Các bài đăng chính user đã đăng theo một loại giao dịch (cả REQUEST và OFFER). */
    @Transactional
    public List<TradePostDto> findMineByType(TradeType type, Principal principal) {
        validationUtils.checkPrincipal(principal);
        if (type == null) {
            return List.of();
        }
        return tradePostRepository.findByUser_UsernameAndTypeOrderByCreatedAtDescIdDesc(principal.getName(), type).stream()
                .map(this::toDto)
                .toList();
    }

    /**
     * Các bài đăng của chính user theo MÃ loại giao dịch (chuỗi từ URL, ví dụ "survey").
     * Việc chuyển đổi và kiểm tra tham số được thực hiện tại service.
     */
    @Transactional
    public List<TradePostDto> findMineByType(String typeCode, Principal principal) {
        validationUtils.checkPrincipal(principal);
        validationUtils.checkStringNotEmpty(typeCode, "Loại giao dịch không được để trống");
        TradeType type;
        try {
            type = TradeType.valueOf(typeCode.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Loại giao dịch không hợp lệ: " + typeCode);
        }
        return findMineByType(type, principal);
    }

    /**
     * Tạo cuộc trò chuyện giữa người dùng hiện tại và chủ bài đăng, sau đó liên kết vào bài đăng.
     * Toàn bộ việc kiểm tra tham số + nghiệp vụ được thực hiện tại service.
     */
    @Transactional
    public Conversation createAndConnectConversation(Long tradePostId, String conversationName, Principal principal) {
        validationUtils.checkPrincipal(principal);
        validationUtils.checkStringNotEmpty(conversationName, "Tên cuộc trò chuyện không được để trống");
        TradePost post = validationUtils.checkNotNull(findById(tradePostId),
                "Không tìm thấy bài đăng: " + tradePostId);
        User currentUser = userService.findRequired(principal.getName());
        User postOwner = validationUtils.checkNotNull(post.getUser(), "Bài đăng không có người đăng");

        try {
            Conversation conversation = conversationService.create(conversationName, List.of(postOwner), currentUser);
            connectConversation(tradePostId, conversation.getId(), principal);
            return conversation;
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi tạo và liên kết cuộc trò chuyện cho bài đăng #" + tradePostId + ": " + e.getMessage(), e);
        }
    }

    /** Moderator duyệt bài đăng → hiển thị công khai. */
    @Transactional
    public TradePostDto approve(Long id, Principal principal) {
        validationUtils.checkPrincipal(principal);
        TradePost post = validationUtils.checkExists(id, tradePostRepository, "Không tìm thấy bài đăng: " + id);
        if (Boolean.TRUE.equals(post.getApproved())) {
            throw new IllegalArgumentException("Bài đăng #" + id + " đã được duyệt trước đó.");
        }
        post.setApproved(true);
        post.setClosed(false);
        try {
            TradePostDto saved = toDto(tradePostRepository.save(post));
            // Phát sự kiện để listener thông báo cho tác giả bài đăng
            applicationEventPublisher.publishEvent(new TradePostModeratedEvent(
                    post.getId(),
                    safeUtils.safe(() -> post.getUser().getUsername()),
                    post.getTitle(),
                    true));
            return saved;
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi duyệt bài đăng #" + id + ": " + e.getMessage(), e);
        }
    }

    /** Moderator từ chối bài đăng → đóng (không hiển thị công khai). */
    @Transactional
    public TradePostDto reject(Long id, Principal principal) {
        validationUtils.checkPrincipal(principal);
        TradePost post = validationUtils.checkExists(id, tradePostRepository, "Không tìm thấy bài đăng: " + id);
        post.setApproved(false);
        post.setClosed(true);
        try {
            TradePostDto saved = toDto(tradePostRepository.save(post));
            // Phát sự kiện để listener thông báo cho tác giả bài đăng
            applicationEventPublisher.publishEvent(new TradePostModeratedEvent(
                    post.getId(),
                    safeUtils.safe(() -> post.getUser().getUsername()),
                    post.getTitle(),
                    false));
            return saved;
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi từ chối bài đăng #" + id + ": " + e.getMessage(), e);
        }
    }

    @Transactional
    public Page<TradePostDto> findByPostType_CodeAndType_Code(
            String postTypeCode, String typeCode, String q, Pageable pageable, Principal principal) {
        TradePostType postType = TradePostType.valueOf(postTypeCode.toUpperCase());
        TradeType type = TradeType.valueOf(typeCode.toUpperCase());
        String viewerUsername = principal == null ? null : principal.getName();
        // Có từ khóa → tìm kiếm theo tên/nội dung (chỉ bài đã duyệt)
        if (q != null && !q.isBlank()) {
            return toDtoPage(tradePostRepository.searchByPostTypeAndType(postType, type, q.trim(), pageable),
                    viewerUsername);
        }
        if (principal == null) {
            return toDtoPage(
                    tradePostRepository.findByPostTypeAndTypeAndApprovedTrueWithRelations(postType, type, pageable),
                    null);
        }
        String username = principal.getName();
        // ƯU TIÊN BÀI ĐĂNG THEO KỸ NĂNG là QUYỀN LỢI CỦA GÓI TRẢ PHÍ (Bạc/Vàng — nhân viên được coi là Vàng).
        // Tài khoản Free (hoặc gói trả phí đã hết hạn) xem danh sách thông thường (mới nhất trước).
        if (!membershipService.effectivePackage(username).isPaid()) {
            return toDtoPage(
                    tradePostRepository.findByPostTypeAndTypeAndApprovedTrueWithRelations(postType, type, pageable),
                    username);
        }
        return toDtoPage(
                tradePostRepository.findByPostTypeAndTypePrioritized(postType, type, username, pageable),
                username);
    }

    @Transactional
    public TradePost findById(Long postId) {
        return tradePostRepository.findById(postId).orElse(null);
    }

    /** Ảnh minh họa của bài đăng (null nếu bài không có ảnh hoặc không tồn tại). */
    @Transactional
    public Resource findImage(Long tradePostId) {
        if (tradePostId == null) {
            return null;
        }
        return tradePostRepository.findById(tradePostId)
                .map(TradePost::getImage)
                .orElse(null);
    }

    @Transactional
    public TradePostDto findDtoById(Long postId) {
        TradePost entity = tradePostRepository.findById(postId).orElse(null);
        return toDto(entity);
    }

    public void save(TradePost tradePost) {
        try {
            tradePostRepository.save(tradePost);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi lưu bài đăng: " + e.getMessage(), e);
        }
    }

    public boolean existsById(Long tradePostId) {
        return tradePostRepository.existsById(tradePostId);
    }

    @Transactional
    public TradePostDetailDto getDetail(Long tradePostId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        String currentUsername = principal.getName();
        TradePost post = validationUtils.checkExists(tradePostId, tradePostRepository, "Không tìm thấy bài đăng: " + tradePostId);
        TradePostDto postDto = toDto(post);
        String postOwnerUsername = post.getUser().getUsername();
        boolean isOwner = postOwnerUsername.equals(currentUsername);

        // Chủ bài đăng: lấy danh sách TẤT CẢ các trade đã được tạo trong bài đăng.
        // Người tương tác: chỉ lấy các trade của chính họ (vai trò from hoặc to).
        List<Trade> trades;
        if (isOwner) {
            trades = tradeRepository.findByTradePost_Id(tradePostId);
        } else {
            Trade unique = switch (post.getPostType()) {
                case REQUEST -> tradeRepository.findByTradePost_IdAndFromUser_UsernameAndToUser_Username(tradePostId, postOwnerUsername, currentUsername).orElse(null);
                case OFFER -> tradeRepository.findByTradePost_IdAndFromUser_UsernameAndToUser_Username(tradePostId, currentUsername, postOwnerUsername).orElse(null);
            };
            trades = unique != null ? List.of(unique) : new ArrayList<>();
        }
        // lấy danh sách người tham gia (TradeParticipantDto) từ danh sách trade
        List<TradeParticipantDto> participants = trades.stream().map(trade -> {
            User participantUser = switch (post.getPostType()) {
                case REQUEST -> trade.getToUser();
                case OFFER -> trade.getFromUser();
            };
            
            Application app = applicationRepository.findById(
                ApplicationId.builder()
                    .username(participantUser.getUsername())
                    .postId(tradePostId)
                    .build()
            ).orElse(null);

            ApplicationDto appDto = null;
            if (app != null) {
                appDto = ApplicationDto.builder()
                    .applicantUsername(app.getApplicant().getUsername())
                    .postId(app.getPost().getId())
                    .message(app.getMessage())
                    .price(app.getPrice())
                    .approved(app.getApproved())                    .rejectedReason(app.getRejectedReason())                    .createdAt(app.getCreatedAt())
                    .applicantFullname(app.getApplicant().getFullname())
                    .postTitle(app.getPost().getTitle())
                    .build();
            }

            Task task = taskRepository.findByTrade_Id(trade.getId()).orElse(null);
            Evidence evidence = evidenceRepository.findByTrade_Id(trade.getId()).orElse(null);

            // ─── Đánh giá giao dịch: HAI BÊN của giao dịch (bên thuê = fromUser, nhà cung cấp =
            // toUser) đánh giá lẫn nhau sau khi giao dịch đã hoàn thành, mỗi bên 1 lần.
            User renter = trade.getFromUser();
            User provider = trade.getToUser();
            boolean isRenter = renter != null && currentUsername.equals(renter.getUsername());
            boolean isProvider = provider != null && currentUsername.equals(provider.getUsername());
            boolean completed = trade.getBusinessStep() == TradeBusinessStep.COMPLETION;
            MemberReview myReview = memberReviewRepository
                    .findByTrade_IdAndReviewer_Username(trade.getId(), currentUsername)
                    .orElse(null);
            boolean reviewedByMe = myReview != null;
            // Người được đánh giá là BÊN CÒN LẠI của giao dịch
            User reviewTarget = isRenter ? provider : (isProvider ? renter : null);

            return TradeParticipantDto.builder()
                .username(participantUser.getUsername())
                .userFullName(participantUser.getFullname())
                .tradeId(trade.getId())
                .businessStep(trade.getBusinessStep())
                .canReview((isRenter || isProvider) && completed && !reviewedByMe)
                .reviewedByMe(reviewedByMe)
                .myRating(myReview != null ? myReview.getRating() : null)
                .reviewTargetUsername(reviewTarget != null ? reviewTarget.getUsername() : null)
                .reviewTargetFullname(reviewTarget != null ? reviewTarget.getFullname() : null)
                .application(appDto)
                .tasks(
                    task != null ? TaskDto.builder()
                        .id(task.getId())
                        .tradeId(trade.getId())
                        .description(task.getDescription())
                        .deadline(task.getDeadline())
                        .approved(task.getApproved())
                        .createdAt(task.getCreatedAt())
                        .resource(task.getResource() != null ? ResourceDto.builder()
                            .id(task.getResource().getId())
                            .mimeType(task.getResource().getMimeType())
                            .bucket(task.getResource().getBucket())
                            .key(task.getResource().getKey())
                            .name(task.getResource().getName())
                            .size(task.getResource().getSize())
                            .createdAt(task.getResource().getCreatedAt())
                            .build() : null)
                        .build() : null
                )
                .evidence(evidence != null ? List.of(EvidenceDto.builder()
                    .id(evidence.getId())
                    .tradeId(trade.getId())
                    .description(evidence.getDescription())
                    .resourceId(evidence.getResource() != null ? evidence.getResource().getId() : null)
                    .approved(evidence.getApproved())
                    .rejectedReason(evidence.getRejectedReason())
                    .submittedAt(evidence.getSubmittedAt())
                    .build()) : List.of())
                .build();
        }).toList();

        return TradePostDetailDto.builder()
            .tradePost(postDto)
            .participants(participants)
            .isOwner(isOwner)
            .currentUsername(currentUsername)
            .build();
    }

    @Transactional
    public Conversation connectConversation(Long tradePostId, Long conversationId, Principal principal) {
        TradePost tradePost = validationUtils.checkExists(
                tradePostId, tradePostRepository, "Không tìm thấy bài đăng: " + tradePostId);
        validationUtils.checkTradePostOwner(tradePost, principal, "Chỉ chủ bài đăng mới được liên kết cuộc trò chuyện");
        Conversation conversation = validationUtils.checkExists(
                conversationId, conversationRepository, "Không tìm thấy cuộc trò chuyện: " + conversationId);
        List<ConversationParticipant> conversationParticipants = conversationParticipantRepository.findByConversation_Id(conversation.getId());
        List<User> participants = conversationParticipants.stream()
                .map(ConversationParticipant::getUser)
                .toList();
        User tradePostOwner = tradePost.getUser();
        try {
            if (!participants.contains(tradePostOwner)) {
                conversationParticipantRepository.save(ConversationParticipant.builder()
                        .conversation(conversation)
                        .user(tradePostOwner)
                        .build());
            }
            tradePost.setConversation(conversation);
            tradePostRepository.save(tradePost);
            return conversation;
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi liên kết cuộc trò chuyện vào bài đăng #" + tradePostId + ": " + e.getMessage(), e);
        }
    }

    @Transactional
    public void disconnectConversation(Long tradePostId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        TradePost tradePost = validationUtils.checkExists(
                tradePostId, tradePostRepository, "Không tìm thấy bài đăng: " + tradePostId);
        if (!validationUtils.isTradePostOwner(tradePost, principal)
                && !validationUtils.isAdminOrModerator(principal.getName())) {
            throw new IllegalStateException("Bạn không có quyền gỡ liên kết cuộc trò chuyện của bài đăng");
        }
        try {
            tradePost.setConversation(null);
            tradePostRepository.save(tradePost);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi gỡ liên kết cuộc trò chuyện của bài đăng #" + tradePostId + ": " + e.getMessage(), e);
        }
    }

    @Transactional
    public Resource downloadAttachment(Long tradePostId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        TradePost tradePost = validationUtils.checkExists(
                tradePostId, tradePostRepository, "Không tìm thấy bài đăng: " + tradePostId);
        if (tradePost.getPostType() != TradePostType.OFFER || tradePost.getType() != TradeType.RESOURCE) {
            throw new IllegalStateException("Bài đăng #" + tradePostId + " không phải là tài nguyên được cung cấp nên không thể tải tệp.");
        }
        validationUtils.checkNotNull(tradePost.getResource(), "Bài đăng #" + tradePostId + " không có tệp đính kèm để tải.");

        String postUser = tradePost.getUser().getUsername();
        String principalUsername = principal.getName();

        boolean isOwnerOrAdmin = postUser.equals(principalUsername)
                || validationUtils.isAdminOrModerator(principalUsername);
        if (isOwnerOrAdmin) {
            // Chủ bài đăng / admin / moderator được tải trực tiếp (xem lại file của chính mình).
            return tradePost.getResource();
        }

        // Kể từ phiên bản "file = bằng chứng": giao dịch RESOURCE OFFER không còn được
        // auto-complete khi bấm tải xuống nữa. Thay vào đó bên mua phải vào luồng
        // ứng tuyển → duyệt → nộp bằng chứng → thanh toán → hoàn tất (COMPLETION + PAID)
        // rồi mới được nhận file. Bên mua chỉ được tải tệp gốc nếu giao dịch đã COMPLETION
        // (và đã PAID) — file giao thực tế thường được bên bán gửi qua bằng chứng.
        Trade trade = tradeRepository.findByTradePost_IdAndFromUser_UsernameAndToUser_Username(
                        tradePostId, principalUsername, postUser)
                .orElse(null);
        if (trade == null || trade.getBusinessStep() != TradeBusinessStep.COMPLETION
                || !paymentService.isPaid(trade.getId())) {
            throw new IllegalStateException(
                    "Tài nguyên này được giao dịch qua luồng: bên mua gửi đơn ứng tuyển → chủ bài duyệt → "
                    + "bên bán nộp tệp (bằng chứng) → bên mua thanh toán & xác nhận. Chỉ sau khi giao dịch "
                    + "hoàn tất (COMPLETION + đã xác nhận nhận tiền) bạn mới tải được tệp của bài đăng này.");
        }
        return tradePost.getResource();
    }

    @Transactional
    public TradePostDto closeTradePost(Long tradePostId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        TradePost tradePost = validationUtils.checkExists(
                tradePostId, tradePostRepository, "Không tìm thấy bài đăng: " + tradePostId);
        if (!validationUtils.isTradePostOwner(tradePost, principal) &&
            !validationUtils.isAdminOrModerator(principal.getName())) {
            throw new IllegalStateException("Người dùng không có quyền đóng bài đăng #" + tradePostId);
        }
        try {
            // hoàn lại kí quỹ cho bài đăng REQUEST chưa giao dịch
            // Đánh dấu bài đăng là đã đóng
            tradePost.setClosed(true);
            return toDto(tradePostRepository.save(tradePost));
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi đóng bài đăng #" + tradePostId + ": " + e.getMessage(), e);
        }
    }

}