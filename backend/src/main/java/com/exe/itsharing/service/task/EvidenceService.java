package com.exe.itsharing.service.task;

import java.security.Principal;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.task.EvidenceDto;
import com.exe.itsharing.entity.task.Evidence;
import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.entity.user.Role;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.entity.RoleEnum;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.task.EvidenceRepository;
import com.exe.itsharing.service.trade.TradePostService;
import com.exe.itsharing.service.user.RoleService;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.Utils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class EvidenceService implements DtoMapping<Evidence, EvidenceDto> {
    private final EvidenceRepository evidenceRepository;
    private final TradePostService tradePostService;
    private final UserService userService;
    private final RoleService roleService;
    private final Utils utils;

    public EvidenceDto toDto(Evidence entity) {
        if (entity == null) {
            return null;
        }

        return EvidenceDto.builder()
                .id(entity.getId())
                .postId(utils.safe(() -> entity.getPost().getId()))
                .submitterUsername(utils.safe(() -> entity.getSubmitter().getUsername()))
                .resourceUrl(entity.getResourceUrl())
                .submittedAt(entity.getSubmittedAt())
                .postTitle(utils.safe(() -> entity.getPost().getTitle()))
                .submitterFullname(utils.safe(() -> entity.getSubmitter().getFullname()))
                .build();
    }

    @Override
    public Evidence toEntity(EvidenceDto dto) {
        if (dto == null) {
            return null;
        }

        TradePost post = tradePostService.findById(dto.getPostId());
        User submitter = userService.findById(dto.getSubmitterUsername());

        return Evidence.builder()
                .id(dto.getId())
                .post(post)
                .submitter(submitter)
                .resourceUrl(dto.getResourceUrl())
                .submittedAt(dto.getSubmittedAt())
                .build();
    }

    @Transactional
    public void submit(Long tradePostId, EvidenceDto evidence, Principal principal) {
        if (principal == null) {
            throw new IllegalArgumentException("User must be authenticated to submit evidence.");
        }

        TradePost post = tradePostService.findById(tradePostId);

        if (post == null) {
            throw new IllegalArgumentException("Trade post not found.");
        }

        try {
            Evidence entity = toEntity(evidence);
            entity.setPost(post);
            evidenceRepository.save(entity);
        } catch (Exception e) {
            throw new RuntimeException("Failed to submit evidence: " + e.getMessage(), e);
        }
    }

    public List<EvidenceDto> findByPost_Id(Long tradePostId, Principal principal) {
        if (principal == null) {
            throw new IllegalArgumentException("User must be authenticated to view evidence.");
        }

        TradePost post = tradePostService.findById(tradePostId);

        if (post == null) {
            throw new IllegalArgumentException("Trade post not found.");
        }

        User user = userService.findById(principal.getName());

        if (user == null) {
            throw new IllegalArgumentException("User not found.");
        }

        Role admin = roleService.get(RoleEnum.ADMIN.name());
        Role moderator = roleService.get(RoleEnum.MODERATOR.name());
        Role member = roleService.get(RoleEnum.MEMBER.name());

        if (post.getUser().getUsername().equals(principal.getName()) || user.getRole().contains(admin) || user.getRole().contains(moderator)) {
            return evidenceRepository.findByPost_Id(post.getId()).stream().map(this::toDto).toList();
        } else {
            if (user.getRole().contains(member)) {
                return evidenceRepository.findByPost_IdAndSubmitter_Username(post.getId(), user.getUsername()).stream().map(this::toDto).toList();
            }
        }

        List<Evidence> evidences = evidenceRepository.findByPost_Id(post.getId());
        return evidences.stream().map(this::toDto).toList();
    }

    @Transactional
    public void deleteById(Long evidenceId, Principal principal) {
        if (principal == null) {
            throw new RuntimeException("Unauthorised");
        }
        if (!evidenceRepository.existsById(evidenceId)) {
            throw new RuntimeException("Evidence not exist");
        }
        try {
            evidenceRepository.deleteById(evidenceId);
        } catch (Exception e) {
            throw new RuntimeException("Error deleting evidence: " + e.getMessage());
        }
    }

}
