package com.exe.itsharing.service.user;

import java.time.LocalDateTime;
import java.util.List;

import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.resource.ResourceDto;
import com.exe.itsharing.dto.user.UserDto;
import com.exe.itsharing.entity.resource.Resource;
import com.exe.itsharing.entity.user.BudgetHistory;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.entity.Role;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.resource.ResourceRepository;
import com.exe.itsharing.repository.user.BudgetHistoryRepository;
import com.exe.itsharing.repository.user.UserRepository;
import com.exe.itsharing.service.sanction.SanctionService;

import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserService implements UserDetailsService, DtoMapping<User, UserDto> {
    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;
    private final ResourceRepository resourceRepository;
    private final RolePermissionService rolePermissionService;
    private final BudgetHistoryRepository budgetHistoryRepository;
    private final ValidationUtils validationUtils;
    private final EmailService emailService;
    private final SanctionService sanctionService;

    private ResourceDto toResourceDto(Resource resource) {
        if (resource == null) return null;
        return ResourceDto.builder()
                .id(resource.getId())
                .mimeType(resource.getMimeType())
                .bucket(resource.getBucket())
                .key(resource.getKey())
                .name(resource.getName())
                .size(resource.getSize())
                .createdAt(resource.getCreatedAt())
                .build();
    }

    private Resource toResourceEntity(ResourceDto dto) {
        if (dto == null || dto.getId() == null) return null;
        return resourceRepository.findById(dto.getId()).orElse(null);
    }

    @Override
    @Transactional
    public UserDto toDto(User entity) {
        if (entity == null) {
            return null;
        }
        return UserDto.builder()
                .username(entity.getUsername())
                .fullname(entity.getFullname())
                .email(entity.getEmail())
                .avatar(toResourceDto(entity.getAvatar()))
                .banner(toResourceDto(entity.getBanner()))
                .enabled(entity.getEnabled())
                .budget(entity.getBudget())
                .keptBudget(entity.getKeptBudget())
                .createdAt(entity.getCreatedAt())
                .roles(entity.getRole())
                .permissions(entity.getRole().stream()
                        .map(role -> rolePermissionService.findByRole(role))
                        .flatMap(List::stream)
                        .map(rolePermission -> rolePermission.getPermission())
                        .distinct()
                        .toList())
                .build();
    }

    @Override
    public User toEntity(UserDto dto) {
        if (dto == null) {
            return null;
        }
        return User.builder()
                .username(dto.getUsername())
                .fullname(dto.getFullname())
                .email(dto.getEmail())
                .avatar(toResourceEntity(dto.getAvatar()))
                .banner(toResourceEntity(dto.getBanner()))
                .enabled(dto.getEnabled())
                .budget(dto.getBudget())
                .keptBudget(dto.getKeptBudget())
                .createdAt(dto.getCreatedAt())
                .role(dto.getRoles())
                .build();
    }

    public void init() {
        if (userRepository.count() == 0) {
            User member = User.builder()
                    .username("member")
                    .password(passwordEncoder.encode("member"))
                    .role(List.of(Role.MEMBER))
                    .fullname("Lê Bron James")
                    .email("member@example.com")
                    .enabled(true)
                    .budget(1000000L)
                    .keptBudget(0L)
                    .build();
            userRepository.save(member);
            User member2 = User.builder()
                    .username("member2")
                    .password(passwordEncoder.encode("member2"))
                    .role(List.of(Role.MEMBER))
                    .fullname("Donald Duck")
                    .email("member2@example.com")
                    .enabled(true)
                    .budget(1000000L)
                    .keptBudget(0L)
                    .build();
            userRepository.save(member2);
            User member3 = User.builder()
                    .username("member3")
                    .password(passwordEncoder.encode("member3"))
                    .role(List.of(Role.MEMBER))
                    .fullname("Megahard")
                    .email("member3@example.com")
                    .enabled(true)
                    .budget(1000000L)
                    .keptBudget(0L)
                    .build();
            userRepository.save(member3);
            User moderator = User.builder()
                    .username("moderator")
                    .password(passwordEncoder.encode("moderator"))
                    .role(List.of(Role.MODERATOR))
                    .fullname("Nguyễn van Dijk")
                    .email("moderator@example.com")
                    .enabled(true)
                    .budget(1000000L)
                    .keptBudget(0L)
                    .build();
            userRepository.save(moderator);
        }
    }

    @Value("${system.username}")
    private String systemUsername;

    @Value("${system.password}")
    private String systemPassword;

    public void initAdmin() {
        if (!userRepository.existsById(systemUsername)) {
            User admin = User.builder()
                    .username(systemUsername)
                    .password(passwordEncoder.encode(systemPassword))
                    .role(List.of(Role.ADMIN))
                    .fullname("Nguyễn Thành Nam")
                    .email("admin@example.com")
                    .enabled(true)
                    .budget(1000000L)
                    .keptBudget(0L)
                    .build();
            userRepository.save(admin);
        }
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user = userRepository
        .findById(username)
        .orElseThrow(() -> new UsernameNotFoundException("Không tìm thấy tên đăng nhập: " + username));

        List<String> permissions = user.getRole().stream()
                .map(role -> rolePermissionService.findByRole(role))
                .flatMap(List::stream)
                .map(rolePermission -> rolePermission.getPermission().name())
                .distinct()
                .toList();

        log.debug("User: {}, Permissions: {}", username, permissions);

        // Tài khoản bị khóa tạm thời (sanction TEMP_LOCK) hoặc bị vô hiệu hóa sẽ bị chặn đăng nhập & vô hiệu token
        boolean lockedOut = !user.getEnabled() || sanctionService.blocksLogin(user.getUsername());

        return org.springframework.security.core.userdetails.User.builder()
                .username(user.getUsername())
                .password(user.getPassword())
                .authorities(permissions.toArray(new String[0]))
                .accountExpired(false)
                .accountLocked(lockedOut)
                .credentialsExpired(false)
                .disabled(lockedOut)
                .build();
    }

    public User findById(String id) {
        return userRepository.findById(id).orElse(null);
    }


    public Boolean existsByUsername(String username) {
        return userRepository.existsById(username);
    }

    public List<User> findAll() {
        return userRepository.findAll();
    }

    public User enable(String username) {
        User user = userRepository.findById(username).orElse(null);
        if (user != null) {
            user.setEnabled(true);
            return userRepository.save(user);
        }
        return null;
    }

    public User disable(String username) {
        User user = userRepository.findById(username).orElse(null);
        if (user != null) {
            user.setEnabled(false);
            return userRepository.save(user);
        }
        return null;
    }

    @Transactional
    public User create(UserDto userDto) {
        validationUtils.checkNotDuplicate(userDto.getUsername(), userRepository, "Tên đăng nhập đã tồn tại: " + userDto.getUsername());
        User user = toEntity(userDto);
        user.setPassword(passwordEncoder.encode(userDto.getPassword() != null ? userDto.getPassword() : "default"));
        if (user.getEnabled() == null) {
            user.setEnabled(true);
        }
        if (user.getBudget() == null) {
            user.setBudget(0L);
        }
        if (user.getKeptBudget() == null) {
            user.setKeptBudget(0L);
        }
        if (user.getRole() == null || user.getRole().isEmpty()) {
            user.setRole(List.of(Role.MEMBER));
        }
        return userRepository.save(user);
    }

    /** Đăng ký user mới (tự động gán role MEMBER + budget 0) */
    @Transactional
    public User register(String username, String password, String fullname, String email) {
        if (userRepository.existsById(username)) {
            throw new IllegalArgumentException("Username đã được sử dụng");
        }
        if (password == null || password.length() < 8) {
            throw new IllegalArgumentException("Mật khẩu phải có ít nhất 8 ký tự");
        }
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Email không được để trống");
        }

        String verificationToken = UUID.randomUUID().toString();
        User user = User.builder()
                .username(username)
                .password(passwordEncoder.encode(password))
                .fullname(fullname != null ? fullname : "")
                .email(email)
                .enabled(false)
                .budget(0L)
                .keptBudget(0L)
                .verificationToken(verificationToken)
                .verificationTokenExpiresAt(LocalDateTime.now().plusHours(24))
                .role(List.of(Role.MEMBER))
                .build();

        User savedUser = userRepository.save(user);
        emailService.sendAccountActivationEmail(savedUser.getEmail(), savedUser.getUsername(), verificationToken);
        return savedUser;
    }

    @Transactional
    public boolean verifyAccount(String token) {
        User user = userRepository.findByVerificationToken(token)
                .orElse(null);
        if (user == null) {
            return false;
        }
        if (user.getVerificationTokenExpiresAt() == null
                || user.getVerificationTokenExpiresAt().isBefore(LocalDateTime.now())) {
            user.setVerificationToken(null);
            user.setVerificationTokenExpiresAt(null);
            userRepository.save(user);
            return false;
        }

        user.setEnabled(true);
        user.setVerificationToken(null);
        user.setVerificationTokenExpiresAt(null);
        userRepository.save(user);
        return true;
    }

    @Transactional
    public void forgotPassword(String email) {
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Email không được để trống");
        }

        User user = userRepository.findByEmail(email)
                .orElse(null);
        if (user == null) {
            return;
        }

        String resetToken = UUID.randomUUID().toString();
        user.setVerificationToken(resetToken);
        user.setVerificationTokenExpiresAt(LocalDateTime.now().plusHours(1));
        userRepository.save(user);

        emailService.sendPasswordResetEmail(user.getEmail(), user.getUsername(), resetToken);
    }

    @Transactional
    public boolean resetPassword(String token, String newPassword) {
        if (newPassword == null || newPassword.length() < 8) {
            throw new IllegalArgumentException("Mật khẩu mới phải có ít nhất 8 ký tự");
        }

        User user = userRepository.findByVerificationToken(token)
                .orElse(null);
        if (user == null) {
            return false;
        }

        if (user.getVerificationTokenExpiresAt() == null
                || user.getVerificationTokenExpiresAt().isBefore(LocalDateTime.now())) {
            user.setVerificationToken(null);
            user.setVerificationTokenExpiresAt(null);
            userRepository.save(user);
            return false;
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        user.setVerificationToken(null);
        user.setVerificationTokenExpiresAt(null);
        userRepository.save(user);
        return true;
    }

    @Transactional
    public User update(String username, UserDto userDto) {
        User user = validationUtils.checkExists(
                username, userRepository, "Không tìm thấy người dùng: " + username);
        if (userDto.getFullname() != null) {
            user.setFullname(userDto.getFullname());
        }
        if (userDto.getEmail() != null) {
            user.setEmail(userDto.getEmail());
        }
        if (userDto.getAvatar() != null && userDto.getAvatar().getId() != null) {
            user.setAvatar(toResourceEntity(userDto.getAvatar()));
        }
        if (userDto.getBanner() != null && userDto.getBanner().getId() != null) {
            user.setBanner(toResourceEntity(userDto.getBanner()));
        }
        if (userDto.getRoles() != null) {
            user.setRole(userDto.getRoles());
        }
        if (userDto.getBudget() != null) {
            user.setBudget(userDto.getBudget());
        }
        if (userDto.getKeptBudget() != null) {
            user.setKeptBudget(userDto.getKeptBudget());
        }
        return userRepository.save(user);
    }

    @Transactional
    public void delete(String username) {
        validationUtils.checkExists(
                username, userRepository, "Không tìm thấy người dùng: " + username);
        userRepository.deleteById(username);
    }

    @Transactional
    public void changePassword(String username, String oldPassword, String newPassword) {
        User user = validationUtils.checkExists(
                username, userRepository, "Không tìm thấy người dùng: " + username);
        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            throw new RuntimeException("Mật khẩu cũ không đúng");
        }
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    @Transactional
    public User updateProfile(String username, UserDto userDto) {
        User user = validationUtils.checkExists(
                username, userRepository, "Không tìm thấy người dùng: " + username);
        if (userDto.getFullname() != null) {
            user.setFullname(userDto.getFullname());
        }
        // if (userDto.getEmail() != null) {
        //     user.setEmail(userDto.getEmail());
        // }
        if (userDto.getAvatar() != null && userDto.getAvatar().getId() != null) {
            user.setAvatar(toResourceEntity(userDto.getAvatar()));
        }
        if (userDto.getBanner() != null && userDto.getBanner().getId() != null) {
            user.setBanner(toResourceEntity(userDto.getBanner()));
        }
        return userRepository.save(user);
    }

    @Transactional
    public User addBudget(String username, Long amount, String reason) {
        User user = validationUtils.checkExists(
                username, userRepository, "Không tìm thấy người dùng: " + username);
        if (amount <= 0) {
            throw new RuntimeException("Ngân sách cần thêm phải lớn hơn 0");
        }
        user.setBudget(user.getBudget() + amount);
        User saved = userRepository.save(user);
        budgetHistoryRepository.save(BudgetHistory.builder()
                .user(user)
                .amount(amount)
                .reason(reason)
                .createdAt(LocalDateTime.now())
                .build());
        return saved;
    }

    @Transactional
    public User keepBudget(String username, Long amount, String reason) {
        User user = validationUtils.checkExists(
                username, userRepository, "Không tìm thấy người dùng: " + username);
        if (amount <= 0) {
            throw new RuntimeException("Ngân sách cần giữ phải lớn hơn 0");
        }
        if (user.getBudget() < amount) {
            throw new RuntimeException("Ngân sách không đủ");
        }
        user.setBudget(user.getBudget() - amount);
        user.setKeptBudget(user.getKeptBudget() + amount);
        User saved = userRepository.save(user);
        budgetHistoryRepository.save(BudgetHistory.builder()
                .user(user)
                .amount(-amount)
                .reason(reason)
                .createdAt(LocalDateTime.now())
                .build());
        return saved;
    }

    @Transactional
    public User releaseKeptBudget(String username, Long amount) {
        User user = validationUtils.checkExists(
                username, userRepository, "Không tìm thấy người dùng: " + username);
        if (amount <= 0) {
            throw new RuntimeException("Ngân sách cần giải phóng phải lớn hơn 0");
        }
        if (user.getKeptBudget() < amount) {
            throw new RuntimeException("Ngân sách cần giải phóng vượt quá số lượng ngân sách đang giữ");
        }
        user.setKeptBudget(user.getKeptBudget() - amount);
        return userRepository.save(user);
    }

    @Transactional
    public User transferKeptBudget(String fromUsername, String toUsername, Long amount) {
        User fromUser = validationUtils.checkExists(
                fromUsername, userRepository, "Không tìm thấy người dùng: " + fromUsername);
        User toUser = validationUtils.checkExists(
                toUsername, userRepository, "Không tìm thấy người dùng: " + toUsername);
        if (amount <= 0) {
            throw new RuntimeException("Ngân sách cần chuyển phải lớn hơn 0");
        }
        if (fromUser.getKeptBudget() < amount) {
            throw new RuntimeException("Ngân sách cần chuyển vượt quá số lượng ngân sách đang giữ");
        }
        releaseKeptBudget(fromUsername, amount);
        addBudget(toUsername, amount, "Nhận ngân sách" + " từ " + fromUsername);
        userRepository.save(fromUser);
        return userRepository.save(toUser);
    }
}
