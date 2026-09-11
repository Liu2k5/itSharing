package com.exe.itsharing.service.report;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.report.ReportDto;
import com.exe.itsharing.entity.forum.Comment;
import com.exe.itsharing.entity.forum.ForumPost;
import com.exe.itsharing.entity.message.Message;
import com.exe.itsharing.entity.report.Report;
import com.exe.itsharing.entity.trade.Trade;
import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.entity.ReportContentType;
import com.exe.itsharing.enums.entity.ReportStatus;
import com.exe.itsharing.event.report.ReportHandledEvent;
import com.exe.itsharing.repository.forum.CommentRepository;
import com.exe.itsharing.repository.forum.ForumPostRepository;
import com.exe.itsharing.repository.message.MessageRepository;
import com.exe.itsharing.repository.report.ReportRepository;
import com.exe.itsharing.repository.trade.TradePostRepository;
import com.exe.itsharing.repository.trade.TradeRepository;
import com.exe.itsharing.repository.user.UserRepository;
import com.exe.itsharing.util.SafeUtils;
import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ReportService {
    private static final int SNAPSHOT_MAX = 500;

    private final ReportRepository reportRepository;
    private final UserRepository userRepository;
    private final TradePostRepository tradePostRepository;
    private final TradeRepository tradeRepository;
    private final MessageRepository messageRepository;
    private final ForumPostRepository forumPostRepository;
    private final CommentRepository commentRepository;
    private final ValidationUtils validationUtils;
    private final ApplicationEventPublisher applicationEventPublisher;
    private final SafeUtils safeUtils;

    public ReportDto toDto(Report report) {
        if (report == null) {
            return null;
        }
        return ReportDto.builder()
                .id(report.getId())
                .reporterUsername(safeUtils.safe(() -> report.getReporter().getUsername()))
                .contentType(report.getContentType())
                .contentId(report.getContentId())
                .contentSnapshot(report.getContentSnapshot())
                .targetUrl(report.getTargetUrl())
                .targetUsername(report.getTargetUsername())
                .reason(report.getReason())
                .note(report.getNote())
                .status(report.getStatus())
                .handledByUsername(safeUtils.safe(() -> report.getHandledBy().getUsername()))
                .createdAt(report.getCreatedAt())
                .resolvedAt(report.getResolvedAt())
                .build();
    }

    /** Thành viên gửi báo cáo nội dung (contentType + contentId). */
    @Transactional
    public ReportDto create(ReportDto dto, Principal principal) {
        validationUtils.checkPrincipal(principal);
        if (dto == null || dto.getContentType() == null) {
            throw new IllegalArgumentException("Vui lòng chọn loại nội dung cần báo cáo");
        }
        if (dto.getContentId() == null || dto.getContentId() <= 0) {
            throw new IllegalArgumentException("Không tìm thấy nội dung cần báo cáo");
        }
        User reporter = validationUtils.checkExists(
                principal.getName(), userRepository, "Không tìm thấy người dùng");

        if (reportRepository.existsByReporterUsernameAndContentTypeAndContentIdAndStatus(
                reporter.getUsername(), dto.getContentType(), dto.getContentId(), ReportStatus.PENDING)) {
            throw new IllegalArgumentException("Bạn đã báo cáo nội dung này và đang chờ xử lý.");
        }

        ContentRef ref = resolveContent(dto.getContentType(), dto.getContentId(), reporter.getUsername());
        String reason = (dto.getReason() == null || dto.getReason().isBlank())
                ? "Nội dung vi phạm quy định"
                : dto.getReason().trim();
        String note = (dto.getNote() == null || dto.getNote().isBlank()) ? null : dto.getNote().trim();

        Report report = Report.builder()
                .reporter(reporter)
                .contentType(dto.getContentType())
                .contentId(dto.getContentId())
                .contentSnapshot(ref.snapshot)
                .targetUrl(ref.targetUrl)
                .targetUsername(ref.username)
                .reason(reason)
                .note(note)
                .status(ReportStatus.PENDING)
                .createdAt(LocalDateTime.now())
                .build();
        return toDto(reportRepository.save(report));
    }

    /** Danh sách báo cáo (Moderator/Admin). status = null → tất cả. */
    public List<ReportDto> list(ReportStatus status, Principal principal) {
        checkModerator(principal);
        List<Report> reports = (status == null)
                ? reportRepository.findAllByOrderByCreatedAtDescIdDesc()
                : reportRepository.findByStatusOrderByCreatedAtDescIdDesc(status);
        return reports.stream().map(this::toDto).toList();
    }

    /** Số báo cáo đang chờ xử lý. */
    public long countPending() {
        return reportRepository.countByStatus(ReportStatus.PENDING);
    }

    /** Moderator/Admin xử lý báo cáo: RESOLVED (chấp nhận) hoặc REJECTED (từ chối). */
    @Transactional
    public ReportDto handle(Long reportId, ReportStatus status, Principal principal) {
        checkModerator(principal);
        if (status == null || status == ReportStatus.PENDING) {
            throw new IllegalArgumentException("Trạng thái xử lý không hợp lệ");
        }
        Report report = validationUtils.checkExists(reportId, reportRepository, "Không tìm thấy báo cáo: " + reportId);
        if (report.getStatus() != ReportStatus.PENDING) {
            throw new IllegalArgumentException("Báo cáo này đã được xử lý trước đó.");
        }
        User handler = validationUtils.checkExists(
                principal.getName(), userRepository, "Không tìm thấy người dùng");
        report.setStatus(status);
        report.setHandledBy(handler);
        report.setResolvedAt(LocalDateTime.now());
        ReportDto saved;
        try {
            saved = toDto(reportRepository.save(report));
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi xử lý báo cáo #" + reportId + ": " + e.getMessage(), e);
        }

        // Phát sự kiện để listener thông báo kết quả xử lý cho người gửi báo cáo
        if (report.getReporter() != null) {
            applicationEventPublisher.publishEvent(new ReportHandledEvent(
                    report.getId(),
                    report.getReporter().getUsername(),
                    status == ReportStatus.RESOLVED));
        }
        return saved;
    }

    private void checkModerator(Principal principal) {
        validationUtils.checkPrincipal(principal);
        if (!validationUtils.isAdminOrModerator(principal.getName())) {
            throw new IllegalArgumentException("Bạn không có quyền xem hoặc xử lý báo cáo");
        }
    }

    /** Lấy trích đoạn + đường dẫn + username chủ nội dung bị báo cáo. */
    private ContentRef resolveContent(ReportContentType type, Long contentId, String reporterUsername) {
        return switch (type) {
            case TRADE -> {
                Trade trade = validationUtils.checkExists(
                        contentId, tradeRepository, "Không tìm thấy giao dịch cần báo cáo");
                String from = safeUtils.safe(() -> trade.getFromUser().getUsername());
                String to = safeUtils.safe(() -> trade.getToUser().getUsername());
                // Người vi phạm = bên còn lại của giao dịch (không phải người gửi báo cáo)
                String target = (from != null && from.equals(reporterUsername)) ? to : from;
                String postTitle = safeUtils.safe(() -> trade.getTradePost().getTitle());
                String snapshot = "Giao dịch #" + contentId
                        + (postTitle == null || postTitle.isBlank() ? "" : " — " + postTitle);
                yield new ContentRef(snapshot,
                        "/trade-post/detail?id=" + (safeUtils.safe(() -> trade.getTradePost().getId())),
                        target);
            }
            case TRADE_POST -> {
                TradePost tp = validationUtils.checkExists(
                        contentId, tradePostRepository, "Không tìm thấy bài đăng cần báo cáo");
                String title = safeUtils.orGet(tp.getTitle(), "");
                String body = safeUtils.orGet(tp.getContent(), "");
                yield new ContentRef(join(title, body),
                        "/trade-post/detail?id=" + (safeUtils.safe(() -> tp.getId())),
                        safeUtils.safe(() -> tp.getUser().getUsername()));
            }
            case MESSAGE -> {
                Message msg = validationUtils.checkExists(
                        contentId, messageRepository, "Không tìm thấy tin nhắn cần báo cáo");
                yield new ContentRef(msg.getContent(),
                        "/conversation?id=" + (safeUtils.safe(() -> msg.getConversation().getId())),
                        safeUtils.safe(() -> msg.getUser().getUsername()));
            }
            case FORUM_POST -> {
                ForumPost fp = validationUtils.checkExists(
                        contentId, forumPostRepository, "Không tìm thấy bài viết diễn đàn cần báo cáo");
                String title = safeUtils.orGet(fp.getTitle(), "");
                String body = safeUtils.orGet(fp.getContent(), "");
                yield new ContentRef(join(title, body), "/forum/" + (safeUtils.safe(() -> fp.getId())),
                        safeUtils.safe(() -> fp.getAuthor().getUsername()));
            }
            case COMMENT -> {
                Comment cm = validationUtils.checkExists(
                        contentId, commentRepository, "Không tìm thấy bình luận cần báo cáo");
                Long postId = safeUtils.safe(() -> cm.getPost().getId());
                yield new ContentRef(cm.getContent(), "/forum" + safeUtils.orGet(postId, ""),
                        safeUtils.safe(() -> cm.getUser().getUsername()));
            }
        };
    }

    private String join(String head, String body) {
        if (body == null || body.isBlank()) {
            return head;
        }
        String text = (head == null || head.isBlank()) ? body : head + " — " + body;
        return text.length() > SNAPSHOT_MAX ? text.substring(0, SNAPSHOT_MAX) : text;
    }

    private record ContentRef(String snapshot, String targetUrl, String username) {
    }
}
