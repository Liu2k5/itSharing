package com.exe.itsharing.service.user;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.repository.resource.ResourceRepository;
import com.exe.itsharing.repository.user.BudgetHistoryRepository;
import com.exe.itsharing.repository.user.UserRepository;
import com.exe.itsharing.util.ValidationUtils;

@ExtendWith(MockitoExtension.class)
class UserServiceForgotPasswordTest {

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private UserRepository userRepository;

    @Mock
    private ResourceRepository resourceRepository;

    @Mock
    private RolePermissionService rolePermissionService;

    @Mock
    private BudgetHistoryRepository budgetHistoryRepository;

    @Mock
    private ValidationUtils validationUtils;

    @Mock
    private EmailService emailService;

    @InjectMocks
    private UserService userService;

    @BeforeEach
    void setUp() {
        // no-op
    }

    @Test
    void forgotPassword_shouldGenerateResetTokenAndSendEmail() {
        User user = User.builder()
                .username("alice")
                .email("alice@example.com")
                .enabled(true)
                .build();

        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(user));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        userService.forgotPassword("alice@example.com");

        verify(userRepository).save(any(User.class));
        verify(emailService).sendPasswordResetEmail(eq("alice@example.com"), eq("alice"), anyString());
        assertEquals("alice", user.getUsername());
        assertTrue(user.getVerificationToken() != null && !user.getVerificationToken().isBlank());
    }

    @Test
    void resetPassword_shouldUpdatePasswordAndClearToken() {
        User user = User.builder()
                .username("alice")
                .password("old-hash")
                .email("alice@example.com")
                .enabled(true)
                .verificationToken("reset-token")
                .verificationTokenExpiresAt(LocalDateTime.now().plusMinutes(30))
                .build();

        when(userRepository.findByVerificationToken("reset-token")).thenReturn(Optional.of(user));
        when(passwordEncoder.encode("NewPass123")).thenReturn("new-hash");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        boolean result = userService.resetPassword("reset-token", "NewPass123");

        assertTrue(result);
        assertEquals("new-hash", user.getPassword());
        assertTrue(user.getVerificationToken() == null);
        assertTrue(user.getVerificationTokenExpiresAt() == null);
    }
}
