package com.exe.itsharing.util;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.exe.itsharing.repository.project.ProjectMemberRepository;
import com.exe.itsharing.repository.trade.TradePostRepository;
import com.exe.itsharing.repository.trade.TradeRepository;
import com.exe.itsharing.repository.user.UserRepository;

/**
 * Kiểm tra ràng buộc "email không được trùng" dùng cho đăng ký / tạo user / cập nhật hồ sơ.
 */
@ExtendWith(MockitoExtension.class)
class ValidationUtilsEmailUniquenessTest {

    @Mock
    private ProjectMemberRepository projectMemberRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private TradeRepository tradeRepository;

    @Mock
    private TradePostRepository tradePostRepository;

    private ValidationUtils validationUtils;

    @BeforeEach
    void setUp() {
        validationUtils = new ValidationUtils(
                projectMemberRepository, userRepository, tradeRepository, tradePostRepository);
    }

    @Test
    void checkEmailAvailable_shouldReturnNormalizedEmail_whenEmailIsFree() {
        when(userRepository.existsByEmailIgnoreCase("fresh@example.com")).thenReturn(false);

        String result = validationUtils.checkEmailAvailable("fresh@example.com", null);

        assertEquals("fresh@example.com", result);
    }

    @Test
    void checkEmailAvailable_shouldTrimAndLowercase_beforeChecking() {
        when(userRepository.existsByEmailIgnoreCase("member@example.com")).thenReturn(false);

        String result = validationUtils.checkEmailAvailable("  MEMBER@Example.COM  ", null);

        assertEquals("member@example.com", result);
    }

    @Test
    void checkEmailAvailable_shouldThrow_whenEmailAlreadyRegistered() {
        when(userRepository.existsByEmailIgnoreCase("member@example.com")).thenReturn(true);

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> validationUtils.checkEmailAvailable("MEMBER@example.com", null));

        assertTrue(ex.getMessage().contains("member@example.com"), ex.getMessage());
        assertTrue(ex.getMessage().contains("đã được đăng ký"), ex.getMessage());
    }

    @Test
    void checkEmailAvailable_shouldIgnoreNullAndBlankEmail() {
        assertNull(validationUtils.checkEmailAvailable(null, null));
        assertNull(validationUtils.checkEmailAvailable("   ", null));

        verifyNoInteractions(userRepository);
    }

    @Test
    void checkEmailAvailable_shouldIgnoreCurrentUser_whenUpdatingProfile() {
        // member2 giữ nguyên email của chính mình => không được coi là trùng
        when(userRepository.existsByEmailIgnoreCaseAndUsernameNot("member2@example.com", "member2"))
                .thenReturn(false);

        String result = validationUtils.checkEmailAvailable("member2@example.com", "member2");

        assertEquals("member2@example.com", result);
    }

    @Test
    void checkEmailAvailable_shouldThrow_whenUpdatingToAnotherUsersEmail() {
        when(userRepository.existsByEmailIgnoreCaseAndUsernameNot("member@example.com", "member2"))
                .thenReturn(true);

        assertThrows(IllegalArgumentException.class,
                () -> validationUtils.checkEmailAvailable("member@example.com", "member2"));
    }
}
