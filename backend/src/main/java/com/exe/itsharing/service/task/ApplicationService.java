package com.exe.itsharing.service.task;

import java.security.Principal;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.task.ApplicationDto;
import com.exe.itsharing.entity.task.Application;
import com.exe.itsharing.entity.task.ApplicationId;
import com.exe.itsharing.entity.trade.Trade;
import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.TradeBusinessAction;
import com.exe.itsharing.enums.TradeBusinessStep;
import com.exe.itsharing.enums.entity.Role;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.task.ApplicationRepository;
import com.exe.itsharing.repository.trade.TradePostRepository;
import com.exe.itsharing.repository.user.UserRepository;
import com.exe.itsharing.service.trade.TradePostService;
import com.exe.itsharing.service.trade.TradeService;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.SafeUtils;
import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ApplicationService implements DtoMapping<Application, ApplicationDto> {
    private final ValidationUtils validationUtils;
    private final ApplicationRepository applicationRepository;
    private final UserService userService;
    private final TradePostService tradePostService;
    private final TradeService tradeService;
    private final TradePostRepository tradePostRepository;
    private final UserRepository userRepository;
    private final SafeUtils safeUtils;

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
                .deadline(safeUtils.safe(() -> entity.getDeadline()))
                .approved(safeUtils.safe(() -> entity.getApproved()))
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
                .deadline(dto.getDeadline())
                .approved(dto.getApproved())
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
                "TradePost not found: " + tradePostId
        );
        User user = validationUtils.checkExists(
                principal.getName(),
                userRepository,
                "User not found"
        );

        if (post.getUser().getUsername().equals(user.getUsername()) ||
            user.getRole().contains(Role.ADMIN) || 
            user.getRole().contains(Role.MODERATOR)) {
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
        User user = validationUtils.checkExists(principal.getName(), userRepository, "User not found");

        if (user.getRole().contains(Role.ADMIN) || user.getRole().contains(Role.MODERATOR)) {
            return applicationRepository.findAll();
        } else if (user.getRole().contains(Role.MEMBER)) {
            return applicationRepository.findByApplicant_Username(user.getUsername()).stream()
                    .filter(application -> 
                        application.getPost().getUser().getUsername().equals(user.getUsername()) ||
                        application.getApplicant().getUsername().equals(user.getUsername())
                    )
                    .toList();
        }
        return List.of();
    }

    @Transactional
    public void send(Long tradePostId, ApplicationDto applicationDto, Principal principal) {
        validationUtils.checkPrincipal(principal);
        TradePost tradePost = validationUtils.checkExists(
                tradePostId,
                tradePostRepository,
                "TradePost not found: " + tradePostId
        );
        
        validationUtils.checkNotNull(applicationDto, "Đơn ứng tuyển không được null");

        if (tradePost.getApplicationCount() >= tradePost.getApplicationLimit()) {
            throw new RuntimeException("Het so luong ung tuyen");
        }

        try {
            Application application = toEntity(applicationDto);
            application.setApproved(null);
            applicationRepository.save(application);
            tradePost.setApplicationCount(tradePost.getApplicationCount() + 1);
            tradePostService.save(tradePost);

            Trade trade = tradeService.createIfYetAndReturn(tradePostId, principal);
            TradeBusinessStep currentStep = trade.getBusinessStep();

            tradeService.updateTradeBusinessStep(
                tradePostId, 
                currentStep, 
                TradeBusinessAction.SEND_APPLICATION
            );

        } catch (Exception e) {
            throw new RuntimeException("Loi khi ung tuyen: " + e.getMessage());
        }
    }

    @Transactional
    public void approve(ApplicationId applicationId, boolean yesOrNo, Principal principal) {
        validationUtils.checkPrincipal(principal);
        Application application = validationUtils.checkExists(
                applicationId,
                applicationRepository,
                "Application not found: " + applicationId
        );
        User user = validationUtils.checkExists(
                principal.getName(),
                userRepository,
                "User not found"
        );

        if (!application.getPost().getUser().getUsername().equals(user.getUsername())) {
            throw new RuntimeException("Unauthorized: Only the post owner can approve or reject applications");
        }

        if (application.getApproved()) {
            throw new RuntimeException("Application has already been approved");
        }

        try {
            application.setApproved(yesOrNo);
            applicationRepository.save(application);
            TradePost tradePost = application.getPost();
            tradePost.setApplicationCount(yesOrNo ? tradePost.getApplicationCount() - 1 : tradePost.getApplicationCount());
            tradePostService.save(tradePost);

            Trade trade = tradeService.createIfYetAndReturn(tradePost.getId(), principal);
            TradeBusinessStep currentStep = trade.getBusinessStep();

            tradeService.updateTradeBusinessStep(
                tradePost.getId(), 
                currentStep, 
                (yesOrNo ? TradeBusinessAction.APPROVE_APPLICATION : TradeBusinessAction.REJECT_APPLICATION)
            );

        } catch (Exception e) {
            throw new RuntimeException("Loi khi chap nhan/ tu choi application: " + e.getMessage());
        }
    }

}
