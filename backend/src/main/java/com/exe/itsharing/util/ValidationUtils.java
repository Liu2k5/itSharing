package com.exe.itsharing.util;

import java.security.Principal;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Component;

import com.exe.itsharing.entity.project.Project;
import com.exe.itsharing.entity.project.ProjectMember;
import com.exe.itsharing.entity.trade.Trade;
import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.TradeBusinessStep;
import com.exe.itsharing.enums.entity.Role;
import com.exe.itsharing.repository.project.ProjectMemberRepository;
import com.exe.itsharing.repository.trade.TradePostRepository;
import com.exe.itsharing.repository.trade.TradeRepository;
import com.exe.itsharing.repository.user.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public final class ValidationUtils {
    private final ProjectMemberRepository projectMemberRepository;
    private final UserRepository userRepository;
    private final TradeRepository tradeRepository;
    private final TradePostRepository tradePostRepository;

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
        User user = userRepository.findById(principal.getName()).orElse(null);
        if (user == null) {
            throw new RuntimeException("User not found: " + principal.getName());
        }
        return principal;
    }

    public Principal checkPrincipal(Principal principal) {
        return checkPrincipal(principal, "Unauthorised");
    }

    /** Kiểm tra entity tồn tại qua repository */
    public <T, ID> T checkExists(ID id, JpaRepository<T, ID> repository, String message) {
        if (id == null) {
            throw new RuntimeException(message);
        }
        return repository.findById(id).orElseThrow(() -> new RuntimeException(message));
    }

    /** Kiểm tra entity không trùng khi tạo mới */
    public <T, ID> void checkNotDuplicate(ID id, JpaRepository<T, ID> repository, String message) {
        if (id == null) {
            throw new RuntimeException(message);
        }
        if (repository.existsById(id)) {
            throw new RuntimeException(message);
        }
    }

    public boolean isTradePostOwner(TradePost tradePost, Principal principal) {
        checkNotNull(tradePost, "TradePost not found");
        checkPrincipal(principal);
        return tradePost.getUser() != null
            && tradePost.getUser().getUsername() != null
            && tradePost.getUser().getUsername().equals(principal.getName());
    }

    /** Kiểm tra quyền sở hữu */
    public void checkTradePostOwner(TradePost tradePost, Principal principal, String message) {
        checkNotNull(tradePost, "TradePost not found");
        checkPrincipal(principal);
        if (!isTradePostOwner(tradePost, principal)) {
            throw new RuntimeException(message);
        }
    }

    public void checkProjectOwner(Project project, Principal principal, String message) {
        checkNotNull(project, "Project not found");
        checkPrincipal(principal);
        ProjectMember projectMember = projectMemberRepository.findByProject_IdAndUser_Username(project.getId(), principal.getName())
                .orElseThrow(() -> new RuntimeException(message));
        if (!Boolean.TRUE.equals(projectMember.getIsOwner())) {
            throw new RuntimeException(message);
        }
    }

    public void checkProjectMember(Project project, Principal principal, String message) {
        checkNotNull(project, "Project not found");
        checkPrincipal(principal);
        projectMemberRepository.findByProject_IdAndUser_Username(project.getId(), principal.getName())
                .orElseThrow(() -> new RuntimeException(message));
    }

    public boolean isAdminOrModerator(String username) {
        User user = userRepository.findById(username).orElse(null);
        checkNotNull(user, "User not found");
        return user.getRole().contains(Role.ADMIN) || user.getRole().contains(Role.MODERATOR);
    }

    public boolean hasMoreInteractions(Long tradePostId) {
        checkNotNull(tradePostId, "TradePost ID must not be null");
        TradePost tradePost = tradePostRepository.findById(tradePostId).orElseThrow(() -> new RuntimeException("TradePost not found: " + tradePostId));
        checkNotNull(tradePost, "TradePost not found");
        if (tradePost.getApplicationLimit() == null || tradePost.getApplicationLimit() < 0) {
            throw new RuntimeException("TradePost application limit is invalid");
        }
        return countValidTrades(tradePostId) < tradePost.getApplicationLimit();
    }

    public int countValidTrades(Long tradePostId) {
        checkNotNull(tradePostId, "TradePost ID must not be null");
        TradePost tradePost = tradePostRepository.findById(tradePostId).orElseThrow(() -> new RuntimeException("TradePost not found: " + tradePostId));
        checkNotNull(tradePost, "TradePost not found");
        List<Trade> validTrades = tradeRepository.findByTradePost_Id(tradePostId).stream()
                .filter(trade -> trade.getBusinessStep() != null && trade.getBusinessStep().compareTo(TradeBusinessStep.APPLICATION_PENDING) > 0 )
                .toList();
        return validTrades.size();
    }

    public void checkUrl(String website, String errorMessage) {
        if (website == null || !website.matches("^(https?://)?([\\da-z\\.-]+)\\.([a-z\\.]{2,6})([\\w \\.-]*)*[/]?.*$")) {
            throw new RuntimeException(errorMessage);
        }
    }

    public void checkPositive(Number value, String message) {
        if (value == null || value.doubleValue() <= 0) {
            throw new RuntimeException(message);
        }
    }
}
