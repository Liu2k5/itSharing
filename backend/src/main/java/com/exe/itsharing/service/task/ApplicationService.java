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
import com.exe.itsharing.enums.TradeBusinessStep;
import com.exe.itsharing.enums.entity.Role;
import com.exe.itsharing.enums.entity.TradePostType;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.task.ApplicationRepository;
import com.exe.itsharing.service.trade.TradePostService;
import com.exe.itsharing.service.trade.TradeService;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.Utils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ApplicationService implements DtoMapping<Application, ApplicationDto> {
    private final ApplicationRepository applicationRepository;
    private final UserService userService;
    private final TradePostService tradePostService;
    private final TradeService tradeService;
    private final Utils utils;

    @Override
    public ApplicationDto toDto(Application entity) {
        if (entity == null) {
            return null;
        }
        return ApplicationDto.builder()
                .applicantUsername(utils.safe(() -> entity.getApplicant().getUsername()))
                .postId(entity.getPost().getId())
                .message(entity.getMessage())
                .price(entity.getPrice())
                .deadline(entity.getDeadline())
                .approved(entity.getApproved())
                .createdAt(entity.getCreatedAt())
                .applicantFullname(utils.safe(() -> entity.getApplicant().getFullname()))
                .postTitle(utils.safe(() -> entity.getPost().getTitle()))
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
        User applicant = userService.findById(utils.safe(() -> dto.getApplicantUsername()));
        TradePost post = tradePostService.findById(utils.safe(() -> dto.getPostId()));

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

    @Transactional
    public void createApplication(ApplicationDto applicationDto, Principal principal) {
        if (principal == null) {
            throw new RuntimeException("Unauthorized");
        }

        String applicantUsername = principal.getName();
        String applicantUsernameFromDto = applicationDto.getApplicantUsername();

        if (!applicantUsername.equals(applicantUsernameFromDto)) {
            throw new RuntimeException("Unauthorized: Principal username does not match ApplicationDto applicantUsername");
        }

        Application application = toEntity(applicationDto);
        applicationRepository.save(application);
    }


    @Transactional
    public void apply(Long tradePostId, ApplicationDto applicationDto, Principal principal) {
        if (principal == null) {
            throw new RuntimeException("Unauthorized");
        }
        TradePost tradePost = tradePostService.findById(tradePostId);

        if (tradePost == null) {
            throw new RuntimeException("Bai dang khong ton tai");
        }

        if (tradePost.getApplicationCount() >= tradePost.getApplicationLimit()) {
            throw new RuntimeException("Het so luong ung tuyen");
        }
        
        if (applicationDto == null) {
            throw new RuntimeException("ApplicationDto khong duoc de trong");
        }

        try {
            createApplication(applicationDto, principal);
            tradePost.setApplicationCount(tradePost.getApplicationCount() + 1);
            tradePostService.save(tradePost);

            User fromUser = null;
            User toUser = null;
            if (tradePost.getPostType().equals(TradePostType.OFFER)) {
                fromUser = userService.findById(principal.getName());
                toUser = tradePost.getUser();
            } else if (tradePost.getPostType().equals(TradePostType.REQUEST)) {
                fromUser = tradePost.getUser();
                toUser = userService.findById(principal.getName());
            }
            TradeBusinessStep businessStep = TradeBusinessStep.APPLICATION;

            Trade trade = Trade.builder()
                    .tradePost(tradePost)
                    .fromUser(fromUser)
                    .toUser(toUser)
                    .businessStep(businessStep)
                    .build();
            tradeService.save(trade);

        } catch (Exception e) {
            throw new RuntimeException("Loi khi ung tuyen: " + e.getMessage());
        }
    }

    public List<Application> findByPost_Id(Long tradePostId, Principal principal) {
        if (principal == null) {
            throw new RuntimeException("Unauthorized");
        }

        TradePost post = tradePostService.findById(tradePostId);

        if (post == null) {
            throw new RuntimeException("Bai dang khong ton tai");
        }

        User user = userService.findById(principal.getName());

        if (user == null) {
            throw new RuntimeException("User khong ton tai");
        }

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
        if (principal == null) {
            throw new RuntimeException("Unauthorized");
        }
        User user = userService.findById(principal.getName());
        if (user == null) {
            throw new RuntimeException("User not found");
        }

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

    public void approve(Long applicationId, boolean approve, Principal principal) {
        if (principal == null) {
            throw new RuntimeException("Unauthorized");
        }

        Application application = findById(applicationId);

        if (application == null) {
            throw new RuntimeException("Application not found");
        }

        User user = userService.findById(principal.getName());

        if (user == null) {
            throw new RuntimeException("User not found");
        }

        if (!application.getPost().getUser().getUsername().equals(user.getUsername())) {
            throw new RuntimeException("Unauthorized: Only the post owner can approve or reject applications");
        }

        if (application.getApproved()) {
            throw new RuntimeException("Application has already been approved");
        }

        try {
            application.setApproved(approve);
            applicationRepository.save(application);
        } catch (Exception e) {
            throw new RuntimeException("Error occurred while approving/rejecting application: " + e.getMessage());
        }
    }

    public Application findById(Long applicationId) {
        return applicationRepository.findById(applicationId).orElse(null);
    }

    public boolean existsById(ApplicationId applicationId) {
        return applicationRepository.existsById(applicationId);
    }
}
