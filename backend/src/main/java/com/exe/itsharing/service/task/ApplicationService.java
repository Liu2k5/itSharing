package com.exe.itsharing.service.task;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.task.ApplicationDto;
import com.exe.itsharing.entity.task.Application;
import com.exe.itsharing.entity.task.ApplicationId;
import com.exe.itsharing.entity.trade.Trade;
import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.TradeBusinessAction;
import com.exe.itsharing.enums.entity.Role;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.task.ApplicationRepository;
import com.exe.itsharing.repository.trade.TradePostRepository;
import com.exe.itsharing.repository.trade.TradeRepository;
import com.exe.itsharing.repository.user.UserRepository;
import com.exe.itsharing.service.trade.TradePostService;
import com.exe.itsharing.service.trade.TradeService;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.SafeUtils;
import com.exe.itsharing.util.ValidationUtils;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class ApplicationService implements DtoMapping<Application, ApplicationDto> {
    private final ValidationUtils validationUtils;
    private final ApplicationRepository applicationRepository;
    private final UserService userService;
    private final TradePostService tradePostService;
    private final TradeService tradeService;
    private final TradePostRepository tradePostRepository;
    private final UserRepository userRepository;
    private final TradeRepository tradeRepository;
    private final SafeUtils safeUtils;
    private final com.exe.itsharing.service.user.MembershipService membershipService;

    @Override
    @Transactional
    public ApplicationDto toDto(Application entity) {
        if (entity == null) {
            return null;
        }
        return ApplicationDto.builder()
                .applicantUsername(safeUtils.safe(() -> entity.getApplicant().getUsername()))
                .postId(safeUtils.safe(() -> entity.getPost().getId()))
                .message(safeUtils.safe(() -> entity.getMessage()))
                .price(safeUtils.safe(() -> entity.getPrice()))
                .approved(safeUtils.safe(() -> entity.getApproved()))
                .rejectedReason(safeUtils.safe(() -> entity.getRejectedReason()))
                .createdAt(entity.getCreatedAt())
                .applicantFullname(safeUtils.safe(() -> entity.getApplicant().getFullname()))
                .postTitle(safeUtils.safe(() -> entity.getPost().getTitle()))
                .build();
    }

    @Override
    public Application toEntity(ApplicationDto dto) {
        if (dto == null) {
            return null;
        }

        ApplicationId id = ApplicationId.builder()
                .username(dto.getApplicantUsername())
                .postId(dto.getPostId())
                .build();
        User applicant = userService.findById(safeUtils.safe(() -> dto.getApplicantUsername()));
        TradePost post = tradePostService.findById(safeUtils.safe(() -> dto.getPostId()));

        return Application.builder()
                .id(id)
                .applicant(applicant)
                .post(post)
                .message(dto.getMessage())
                .price(dto.getPrice())
                .approved(dto.getApproved())
                .rejectedReason(dto.getRejectedReason())
                .createdAt(dto.getCreatedAt())
                .build();
    }

    public Application findById(Long applicationId) {
        return applicationRepository.findById(applicationId).orElse(null);
    }

    public boolean existsById(ApplicationId applicationId) {
        return applicationRepository.existsById(applicationId);
    }

    public List<Application> findByPost_Id(Long tradePostId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        TradePost post = validationUtils.checkExists(
                tradePostId,
                tradePostRepository,
                "Không tìm thấy bài đăng: " + tradePostId
        );
        User user = validationUtils.checkExists(
                principal.getName(),
                userRepository,
                "Không tìm thấy người dùng"
        );

        if (validationUtils.isTradePostOwner(post, principal) ||
            validationUtils.isAdminOrModerator(user.getUsername())) {
            return applicationRepository.findByPost_Id(tradePostId);
        } else {
            if (user.getRole().contains(Role.MEMBER)) {
                return applicationRepository.findByPost_IdAndApplicant_Username(tradePostId, user.getUsername());
            }
        }
        return List.of();
    }

    public List<Application> findAll(Principal principal) {
        validationUtils.checkPrincipal(principal);
        User user = validationUtils.checkExists(principal.getName(), userRepository, "Không tìm thấy người dùng");

        if (validationUtils.isAdminOrModerator(user.getUsername())) {
            return applicationRepository.findAll();
        } else if (user.getRole().contains(Role.MEMBER)) {
            return applicationRepository.findByApplicant_Username(user.getUsername()).stream()
                    .filter(application -> 
                        validationUtils.isTradePostOwner(application.getPost(), principal) ||
                        application.getApplicant().getUsername().equals(user.getUsername())
                    )
                    .toList();
        }
        return List.of();
    }

    @Transactional
    public void send(Long tradePostId, Long tradeId, ApplicationDto applicationDto, Principal principal) {
        validationUtils.checkPrincipal(principal);
        validationUtils.checkExists(tradePostId, tradePostRepository, "Không tìm thấy bài đăng: " + tradePostId);
        validationUtils.checkNotNull(applicationDto, "Đơn ứng tuyển không được null");
        validationUtils.checkPositive(applicationDto.getPrice(), "Giá ứng tuyển phải lớn hơn 0");

        // truong hop trade chua co, kiem tra xem co vuot qua gioi han ung tuyen hay khong
        if (tradeId == null && !validationUtils.hasMoreInteractions(tradePostId)) {
            throw new RuntimeException("Hết lượt ứng tuyển cho bài đăng này");
        }

        TradeBusinessAction send = TradeBusinessAction.SEND_APPLICATION;
        List<TradeBusinessAction> allowedActions = tradeService.getPermittedActions(tradePostId, tradeId, principal);
        if (!allowedActions.contains(send)) {
            throw new RuntimeException("Bạn không có quyền thực hiện hành động này");
        }

        try {
            Trade trade = tradeService.findById(tradeId);
            if (trade == null) {
                trade = tradeService.createIfYetAndReturn(tradePostId, principal);
            }

            applicationDto.setApplicantUsername(principal.getName());
            applicationDto.setPostId(tradePostId);
            applicationDto.setApproved(null);
            applicationDto.setCreatedAt(LocalDateTime.now());

            Application application = toEntity(applicationDto);
            applicationRepository.save(application);

            log.info("Application sent successfully: \n applicationId: {}\n tradePostId: {} \nsend: {} \ntradeId: {} \nprincipal: {}", 
                application.getId(), tradePostId, send, trade.getId(), principal.getName());

            tradeService.updateTradeBusinessStep(
                tradePostId, 
                trade.getId(),
                send,
                principal
            );

        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi ứng tuyển: " + e.getMessage());
        }
    }

    @Transactional
    public void approve(ApplicationId applicationId, Long tradeId, boolean yesOrNo, String rejectedReason, Principal principal) {
        validationUtils.checkPrincipal(principal);
        Application application = validationUtils.checkExists(applicationId, applicationRepository, "Không tìm thấy đơn ứng tuyển: " + applicationId);
        validationUtils.checkExists(principal.getName(), userRepository, "Không tìm thấy người dùng");
        validationUtils.checkNotNull(application.getPost(), "Không tìm thấy bài đăng của đơn ứng tuyển: " + applicationId);
        if (application.getPost().getId() == null) {
            throw new RuntimeException("Bài đăng không có mã cho đơn ứng tuyển: " + applicationId);
        }
        Long postId = application.getPost().getId();

        // Giao dịch phải là giao dịch CỦA ĐƠN ỨNG TUYỂN NÀY (người nộp đơn là một bên tham gia).
        // Giao diện ở trang danh sách chỉ biết giao dịch của người đang xem — khi bài có nhiều ứng
        // viên, "đơn được chọn" và "giao dịch gửi lên" có thể khác nhau ⇒ suy ra lại theo NGƯỜI NỘP ĐƠN
        // để tránh duyệt đơn A nhưng lại chuyển bước cho giao dịch B.
        String applicantUsername = safeUtils.safe(() -> application.getApplicant().getUsername());
        // Chỉ dùng giao dịch do client gửi lên khi nó ĐÚNG là giao dịch của người nộp đơn;
        // ngược lại suy ra từ người nộp đơn (bài có nhiều ứng viên).
        // Lưu ý: `applicationTrade` chỉ được gán MỘT lần để còn dùng được trong lambda phía dưới.
        Trade tradeById = (tradeId == null || tradeId <= 0)
                ? null
                : tradeRepository.findById(tradeId).orElse(null);
        Trade applicationTrade = isParticipant(tradeById, applicantUsername)
                ? tradeById
                : (applicantUsername == null
                        ? null
                        : tradeRepository.findByTradePost_IdAndParticipant(postId, applicantUsername)
                                .stream().findFirst().orElse(null));
        if (applicationTrade == null || applicationTrade.getTradePost() == null
                || !applicationTrade.getTradePost().getId().equals(postId)) {
            throw new IllegalArgumentException("Giao dịch không thuộc đơn ứng tuyển này");
        }
        Long effectiveTradeId = applicationTrade.getId();

        TradeBusinessAction approveAction = TradeBusinessAction.APPROVE_APPLICATION;
        TradeBusinessAction rejectAction = TradeBusinessAction.REJECT_APPLICATION;
        TradePost tradePost = application.getPost();
        List<TradeBusinessAction> allowedActions = tradeService.getPermittedActions(tradePost.getId(), effectiveTradeId, principal);
        if (!allowedActions.contains(yesOrNo ? approveAction : rejectAction)) {
            throw new RuntimeException("Bạn không có quyền thực hiện hành động này");
        }

        try {
            application.setApproved(yesOrNo);
            application.setRejectedReason(yesOrNo ? null : rejectedReason);
            applicationRepository.save(application);

            if (yesOrNo) {
                // Chốt giá của giao dịch theo đơn ứng tuyển được duyệt (giá mới).
                // Không còn ký quỹ: tiền sẽ được chuyển qua QR ngân hàng khi giao dịch hoàn thành.
                Long newPrice = safeUtils.safe(() -> application.getPrice(), 0L);
                Long currentPrice = safeUtils.safe(() -> applicationTrade.getPrice(),
                        safeUtils.safe(() -> tradePost.getPrice(), 0L));
                if (newPrice == null || !newPrice.equals(currentPrice)) {
                    applicationTrade.setPrice(newPrice);
                    tradeRepository.save(applicationTrade);
                }
            }

            tradeService.updateTradeBusinessStep(
                tradePost.getId(), 
                effectiveTradeId,
                (yesOrNo ? approveAction : rejectAction),
                principal
            );

        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi chấp nhận hoặc từ chối đơn ứng tuyển: " + e.getMessage());
        }
    }

    /** Người dùng có phải một bên của giao dịch (bên trả hoặc bên nhận) hay không. */
    private boolean isParticipant(Trade trade, String username) {
        if (trade == null || username == null) {
            return false;
        }
        return username.equals(safeUtils.safe(() -> trade.getFromUser().getUsername()))
                || username.equals(safeUtils.safe(() -> trade.getToUser().getUsername()));
    }

}
