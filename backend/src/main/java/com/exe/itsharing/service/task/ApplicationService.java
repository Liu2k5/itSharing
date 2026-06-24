package com.exe.itsharing.service.task;

import java.security.Principal;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.task.ApplicationDto;
import com.exe.itsharing.entity.task.Application;
import com.exe.itsharing.entity.task.ApplicationId;
import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.task.ApplicationRepository;
import com.exe.itsharing.service.trade.TradePostService;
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
    private final Utils utils;

    @Override
    public ApplicationDto toDto(Application entity) {
        if (entity == null) {
            return null;
        }
        return ApplicationDto.builder()
                .supporterUsername(utils.safe(() -> entity.getSupporter().getUsername()))
                .postId(entity.getPost().getId())
                .message(entity.getMessage())
                .price(entity.getPrice())
                .deadline(entity.getDeadline())
                .approved(entity.getApproved())
                .createdAt(entity.getCreatedAt())
                .supporterFullname(utils.safe(() -> entity.getSupporter().getFullname()))
                .postTitle(utils.safe(() -> entity.getPost().getTitle()))
                .build();
    }

    @Override
    public Application toEntity(ApplicationDto dto) {
        if (dto == null) {
            return null;
        }

        ApplicationId id = ApplicationId.builder()
                .username(dto.getSupporterUsername())
                .postId(dto.getPostId())
                .build();
        User supporter = userService.findById(utils.safe(() -> dto.getSupporterUsername()));
        TradePost post = tradePostService.findById(utils.safe(() -> dto.getPostId()));

        return Application.builder()
                .id(id)
                .supporter(supporter)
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

        String supporterUsername = principal.getName();
        String supporterUsernameFromDto = applicationDto.getSupporterUsername();

        if (!supporterUsername.equals(supporterUsernameFromDto)) {
            throw new RuntimeException("Unauthorized: Principal username does not match ApplicationDto supporterUsername");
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
            
        } catch (Exception e) {
            throw new RuntimeException("Loi khi ung tuyen: " + e.getMessage());
        }
    }
}
