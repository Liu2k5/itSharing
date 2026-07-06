package com.exe.itsharing.util;

import java.security.Principal;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Component;

import com.exe.itsharing.entity.project.Project;
import com.exe.itsharing.entity.project.ProjectMember;
import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.repository.project.ProjectMemberRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public final class ValidationUtils {
    private final ProjectMemberRepository projectMemberRepository;

    /** Kiểm tra entity không null */
    public <T> T checkNotNull(T entity, String message) {
        if (entity == null) {
            throw new RuntimeException(message);
        }
        return entity;
    }

    public Principal checkPrincipal(Principal principal, String message) {
        if (principal == null) {
            throw new RuntimeException(message);
        }
        return principal;
    }

    public Principal checkPrincipal(Principal principal) {
        return checkPrincipal(principal, "Unauthorised");
    }

    /** Kiểm tra entity tồn tại qua repository */
    public <T, ID> T checkExists(ID id, JpaRepository<T, ID> repository, String message) {
        return repository.findById(id).orElseThrow(() -> new RuntimeException(message));
    }

    /** Kiểm tra entity không trùng khi tạo mới */
    public <T, ID> void checkNotDuplicate(ID id, JpaRepository<T, ID> repository, String message) {
        if (repository.existsById(id)) {
            throw new RuntimeException(message);
        }
    }

    /** Kiểm tra quyền sở hữu */
    public void checkTradePostOwner(TradePost tradePost, Principal principal, String message) {
        checkNotNull(tradePost, "TradePost not found");
        checkPrincipal(principal);
        if (!tradePost.getUser().getUsername().equals(principal.getName())) {
            throw new RuntimeException(message);
        }
    }

    public void checkProjectOwner(Project project, Principal principal, String message) {
        checkNotNull(project, "Project not found");
        checkPrincipal(principal);
        ProjectMember projectMember = projectMemberRepository.findByProject_IdAndUser_Username(project.getId(), principal.getName())
                .orElseThrow(() -> new RuntimeException(message));
        if (!projectMember.getIsOwner()) {
            throw new RuntimeException(message);
        }
    }
}
