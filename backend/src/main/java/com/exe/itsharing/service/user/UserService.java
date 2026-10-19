package com.exe.itsharing.service.user;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;

import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.resource.ResourceDto;
import com.exe.itsharing.dto.user.UserDto;
import com.exe.itsharing.dto.user.UserSuggestionDto;
import com.exe.itsharing.entity.resource.Resource;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.TradeBusinessStep;
import com.exe.itsharing.enums.entity.Role;
import com.exe.itsharing.event.user.UserRegisteredEvent;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.resource.ResourceRepository;
import com.exe.itsharing.repository.trade.TradeRepository;
import com.exe.itsharing.repository.user.UserRepository;
import com.exe.itsharing.service.bank.BankService;
import com.exe.itsharing.service.sanction.SanctionService;
import com.exe.itsharing.util.SafeUtils;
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
    private final ValidationUtils validationUtils;
    private final EmailService emailService;
    private final SanctionService sanctionService;
    private final BankService bankService;
    private final MembershipService membershipService;
    private final SafeUtils safeUtils;
    private final TradeRepository tradeRepository;
    private final ApplicationEventPublisher eventPublisher;
    private final UserDeletionService userDeletionService;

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
                .bankBin(entity.getBankBin())
                .bankAccountNumber(entity.getBankAccountNumber())
                .bankAccountName(entity.getBankAccountName())
                .bankVerified(entity.getBankVerified())
                .createdAt(entity.getCreatedAt())
                .roles(entity.getRole())
                // Gói người dùng hiệu lực (gói hết hạn ⇒ Free; nhân viên ⇒ Vàng)
                .packageCode(membershipService.effectivePackage(entity).name())
                .packageLabel(membershipService.effectivePackage(entity).getLabel())
                .packageExpiresAt(entity.getPackageExpiresAt())
                .permissions(entity.getRole().stream()
                        .flatMap(role -> rolePermissionService.permissionsOf(role).stream())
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
                .bankBin(dto.getBankBin())
                .bankAccountNumber(dto.getBankAccountNumber())
                .bankAccountName(dto.getBankAccountName())
                .bankVerified(dto.getBankVerified())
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
                    .bankBin("970422")
                    .bankAccountNumber("1234567801")
                    .bankVerified(true)
                    .build();
            userRepository.save(member);
            User member2 = User.builder()
                    .username("member2")
                    .password(passwordEncoder.encode("member2"))
                    .role(List.of(Role.MEMBER))
                    .fullname("Donald Duck")
                    .email("member2@example.com")
                    .enabled(true)
                    .bankBin("970422")
                    .bankAccountNumber("1234567802")
                    .bankVerified(true)
                    .build();
            userRepository.save(member2);
            User member3 = User.builder()
                    .username("member3")
                    .password(passwordEncoder.encode("member3"))
                    .role(List.of(Role.MEMBER))
                    .fullname("Megahard")
                    .email("member3@example.com")
                    .enabled(true)
                    .bankBin("970422")
                    .bankAccountNumber("1234567803")
                    .bankVerified(true)
                    .build();
            userRepository.save(member3);
            User moderator = User.builder()
                    .username("moderator")
                    .password(passwordEncoder.encode("moderator@2048"))
                    .role(List.of(Role.MODERATOR))
                    .fullname("Nguyễn van Dijk")
                    .email("moderator@example.com")
                    .enabled(true)
                    .bankBin("970436")
                    .bankAccountNumber("3456789012")
                    .bankVerified(true)
                    .build();
            userRepository.save(moderator);
        }
    }

    /**
     * Backfill NH + số TK mẫu cho các user demo đã có sẵn trong DB (member/member2/member3/moderator)
     * nếu chưa có — để luồng thanh toán COMPLETION không bị chặn vì người nhận thiếu tài khoản.
     */
    @Transactional
    public void ensureDemoBankAccounts() {
        String[][] demo = {
            { "member", "970422", "1234567801" },
            { "member2", "970422", "1234567802" },
            { "member3", "970422", "1234567803" },
            { "moderator", "970436", "3456789012" },
        };
        for (String[] row : demo) {
            User user = userRepository.findById(row[0]).orElse(null);
            if (user != null && (user.getBankAccountNumber() == null || user.getBankAccountNumber().isBlank())) {
                user.setBankBin(row[1]);
                user.setBankAccountNumber(row[2]);
                user.setBankAccountName(null);
                user.setBankVerified(true);
                userRepository.save(user);
                log.info("UserService.ensureDemoBankAccounts: gán NH mẫu cho '{}'", row[0]);
            }
        }
    }


    /**
     * Gán GÓI MẪU cho các user demo để thấy rõ khác biệt giữa 3 gói:
     * member = FREE, member2 = Bạc (180 ngày), member3 = Vàng (365 ngày).
     * Chỉ gán khi user chưa có gói (không ghi đè dữ liệu đã thiết lập).
     */
    @Transactional
    public void ensureDemoPackages() {
        Object[][] demo = {
            { "member2", com.exe.itsharing.enums.entity.MembershipPackage.SILVER },
            { "member3", com.exe.itsharing.enums.entity.MembershipPackage.GOLD },
        };
        for (Object[] row : demo) {
            User user = userRepository.findById((String) row[0]).orElse(null);
            if (user != null && user.getMembershipPackage() == null) {
                com.exe.itsharing.enums.entity.MembershipPackage pkg =
                        (com.exe.itsharing.enums.entity.MembershipPackage) row[1];
                user.setMembershipPackage(pkg);
                user.setPackageExpiresAt(java.time.LocalDateTime.now().plusDays(pkg.getDurationDays()));
                userRepository.save(user);
                log.info("UserService.ensureDemoPackages: gán gói {} cho '{}'", pkg, row[0]);
            }
        }
    }

    @Value("${system.username}")
    private String systemUsername;

    @Value("${system.password}")
    private String systemPassword;

    @Value("${spring.mail.username}")
    private String systemEmail;

    /**
     * Chế độ dev/demo: khi không gửi được email đặt lại mật khẩu, vẫn giữ token và ghi liên kết
     * vào log. Mặc định FALSE — không được bật trên production vì log sẽ chứa token.
     */
    @Value("${app.mail.log-reset-link-on-failure:false}")
    private boolean logResetLinkOnFailure;

    public void initAdmin() {
        if (!userRepository.existsById(systemUsername)) {
            User admin = User.builder()
                    .username(systemUsername)
                    .password(passwordEncoder.encode(systemPassword))
                    .role(List.of(Role.ADMIN))
                    .fullname("Nguyễn Thành Nam")
                    .email(systemEmail)
                    .enabled(true)
                    .build();
            userRepository.save(admin);
        }
    }

    /**
     * Nạp thông tin xác thực cho MỌI request có JWT (JwtAuthenticationFilter).
     * Đặt trong 1 transaction readOnly để các truy vấn dùng CHUNG một connection,
     * và quyền theo vai trò được lấy từ cache (RolePermissionService.permissionsOf).
     */
    @Override
    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user = userRepository
        .findById(username)
        .orElseThrow(() -> new UsernameNotFoundException("Không tìm thấy tên đăng nhập: " + username));

        List<String> permissions = user.getRole().stream()
                .flatMap(role -> rolePermissionService.permissionsOf(role).stream())
                .map(permission -> permission.name())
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

    /** Tìm người dùng theo username, ném IllegalArgumentException nếu không tồn tại. */
    public User findRequired(String username) {
        return validationUtils.checkExists(username, userRepository,
                "Không tìm thấy người dùng: " + username);
    }

    /**
     * Trả về thông báo chặn đăng nhập nếu tài khoản đang bị khóa/vô hiệu hóa,
     * ngược lại trả về null. Việc kiểm tra nằm ở service (không ở controller).
     */
    public String loginBlockMessage(String username) {
        if (username == null) {
            return null;
        }
        User existing = findById(username);
        return existing == null ? null : sanctionService.loginBlockMessage(existing.getUsername());
    }

    /**
     * Chuẩn hoá email đã có trong DB về CHỮ THƯỜNG (một lần khi khởi động) để ràng buộc
     * {@code UNIQUE(email)} chặn được cả trường hợp trùng email khác kiểu chữ.
     */
    @Transactional
    public void normalizeEmails() {
        List<User> toUpdate = new java.util.ArrayList<>();
        for (User user : userRepository.findAll()) {
            String email = user.getEmail();
            if (email == null) {
                continue;
            }
            String normalized = email.trim().toLowerCase(java.util.Locale.ROOT);
            if (normalized.equals(email)) {
                continue;
            }
            // bỏ qua nếu email chuẩn hoá đã thuộc về người khác (dữ liệu cũ bất thường)
            if (userRepository.existsByEmailIgnoreCaseAndUsernameNot(normalized, user.getUsername())) {
                log.warn("normalizeEmails: bỏ qua '{}' vì email '{}' đã thuộc người dùng khác",
                        user.getUsername(), normalized);
                continue;
            }
            user.setEmail(normalized);
            toUpdate.add(user);
        }
        if (toUpdate.isEmpty()) {
            return;
        }
        try {
            userRepository.saveAll(toUpdate);
            log.info("normalizeEmails: đã chuẩn hoá email của {} người dùng", toUpdate.size());
        } catch (RuntimeException e) {
            log.warn("normalizeEmails: không chuẩn hoá được email: {}", e.getMessage());
        }
    }

    public Boolean existsByUsername(String username) {
        return userRepository.existsById(username);
    }

    public List<User> findAll() {
        return userRepository.findAll();
    }

    // ─── Các thao tác yêu cầu đăng nhập: kiểm tra Principal tại service ───

    /** Lấy profile của chính người dùng đang đăng nhập. */
    public User getProfile(Principal principal) {
        validationUtils.checkPrincipal(principal);
        return findRequired(principal.getName());
    }

    /** Cập nhật profile của chính người dùng đang đăng nhập. */
    public User updateProfile(Principal principal, UserDto userDto) {
        validationUtils.checkPrincipal(principal);
        return updateProfile(principal.getName(), userDto);
    }

    /** Cập nhật thông tin ngân hàng của chính người dùng đang đăng nhập. */
    public User updateBankInfo(Principal principal, String bankBin, String bankAccountNumber) {
        validationUtils.checkPrincipal(principal);
        return updateBankInfo(principal.getName(), bankBin, bankAccountNumber);
    }

    /** Xóa thông tin ngân hàng của chính người dùng đang đăng nhập. */
    public User clearBankInfo(Principal principal) {
        validationUtils.checkPrincipal(principal);
        return clearBankInfo(principal.getName());
    }

    /** Đổi mật khẩu của chính người dùng đang đăng nhập. */
    public void changePassword(Principal principal, String oldPassword, String newPassword) {
        validationUtils.checkPrincipal(principal);
        changePassword(principal.getName(), oldPassword, newPassword);
    }

    // ─── Các thao tác quản trị người dùng: kiểm tra vai trò tại service ───

    private static final String USER_MANAGEMENT_FORBIDDEN = "Bạn không có quyền quản lý người dùng";

    /** Số gợi ý tối đa mặc định trả về cho ô nhập tên đăng nhập. */
    private static final int SUGGESTION_DEFAULT_LIMIT = 8;

    /** Giới hạn cứng số gợi ý (tránh client yêu cầu quá nhiều). */
    private static final int SUGGESTION_MAX_LIMIT = 20;

    /**
     * Gợi ý NGƯỜI DÙNG theo từ khoá (tên đăng nhập hoặc họ tên) — dùng cho ô nhập
     * "thêm thành viên dự án" và "thêm thành viên cuộc hội thoại".
     *
     * <p>Chỉ trả về tài khoản đang hoạt động, KHÔNG gồm chính người đang tìm, và chỉ
     * gồm thông tin công khai tối thiểu (username, họ tên, có avatar hay không).
     *
     * @param keyword từ khoá người dùng gõ (rỗng ⇒ không gợi ý gì)
     * @param limit   số gợi ý tối đa (mặc định 8, tối đa 20)
     */
    public List<UserSuggestionDto> searchSuggestions(String keyword, Integer limit, Principal principal) {
        validationUtils.checkPrincipal(principal, "Bạn cần đăng nhập để tìm người dùng.");
        if (keyword == null || keyword.trim().isEmpty()) {
            return List.of();
        }
        int size = limit == null || limit <= 0
                ? SUGGESTION_DEFAULT_LIMIT
                : Math.min(limit, SUGGESTION_MAX_LIMIT);
        try {
            return userRepository
                    .searchSuggestions(keyword.trim(), principal.getName(), PageRequest.of(0, size))
                    .stream()
                    .map(UserSuggestionDto::from)
                    .toList();
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi tìm người dùng theo từ khoá: " + e.getMessage(), e);
        }
    }

    public List<User> findAllForAdmin(Principal principal) {
        validationUtils.checkAdminOrModerator(principal, USER_MANAGEMENT_FORBIDDEN);
        return findAll();
    }

    public User findForAdmin(String username, Principal principal) {
        validationUtils.checkAdminOrModerator(principal, USER_MANAGEMENT_FORBIDDEN);
        return findById(username);
    }

    public User createForAdmin(UserDto userDto, Principal principal) {
        validationUtils.checkAdminOrModerator(principal, USER_MANAGEMENT_FORBIDDEN);
        return create(userDto);
    }

    public User updateForAdmin(String username, UserDto userDto, Principal principal) {
        validationUtils.checkAdminOrModerator(principal, USER_MANAGEMENT_FORBIDDEN);
        return update(username, userDto);
    }

    public void deleteForAdmin(String username, Principal principal) {
        validationUtils.checkAdminOrModerator(principal, USER_MANAGEMENT_FORBIDDEN);
        // Không cho tự xóa tài khoản đang đăng nhập (tránh admin tự khóa mình)
        if (principal != null && username.equals(principal.getName())) {
            throw new IllegalArgumentException("Không thể xóa tài khoản đang đăng nhập. Hãy dùng một tài khoản quản trị khác.");
        }
        delete(username);
    }

    public User setEnabledForAdmin(String username, boolean enabled, Principal principal) {
        validationUtils.checkAdminOrModerator(principal, USER_MANAGEMENT_FORBIDDEN);
        return enabled ? enable(username) : disable(username);
    }

    @Transactional
    public User enable(String username) {
        User user = userRepository.findById(username).orElse(null);
        if (user != null) {
            user.setEnabled(true);
            try {
                return userRepository.save(user);
            } catch (Exception e) {
                throw new RuntimeException("Lỗi khi kích hoạt người dùng: " + e.getMessage(), e);
            }
        }
        return null;
    }

    @Transactional
    public User disable(String username) {
        User user = userRepository.findById(username).orElse(null);
        if (user != null) {
            user.setEnabled(false);
            try {
                return userRepository.save(user);
            } catch (Exception e) {
                throw new RuntimeException("Lỗi khi vô hiệu hóa người dùng: " + e.getMessage(), e);
            }
        }
        return null;
    }

    @Transactional
    public User create(UserDto userDto) {
        validationUtils.checkNotNull(userDto, "Dữ liệu người dùng không được để trống");
        validationUtils.checkNotDuplicate(userDto.getUsername(), userRepository, "Tên đăng nhập đã tồn tại: " + userDto.getUsername());
        // Email (nếu có) cũng phải duy nhất
        String normalizedEmail = validationUtils.checkEmailAvailable(userDto.getEmail(), null);
        User user = toEntity(userDto);
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(userDto.getPassword() != null ? userDto.getPassword() : "default"));
        if (user.getEnabled() == null) {
            user.setEnabled(true);
        }
        if (user.getRole() == null || user.getRole().isEmpty()) {
            user.setRole(List.of(Role.MEMBER));
        }
        try {
            return userRepository.save(user);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi tạo người dùng: " + e.getMessage(), e);
        }
    }

    /** Đăng ký user mới (tự động gán role MEMBER). NH + số TK là BẮT BUỘC. */
    @Transactional
    public User register(String username, String password, String fullname, String email,
            String bankBin, String bankAccountNumber) {
        validationUtils.checkStringNotEmpty(username, "Tên đăng nhập không được để trống");
        validationUtils.checkStringNotEmpty(password, "Mật khẩu không được để trống");
        validationUtils.checkStringNotEmpty(fullname, "Họ tên không được để trống");
        validationUtils.checkStringNotEmpty(email, "Email không được để trống");
        validationUtils.checkStringNotEmpty(bankBin, "Ngân hàng không được để trống");
        validationUtils.checkStringNotEmpty(bankAccountNumber, "Số tài khoản không được để trống");
        validationUtils.checkStringInRange(username, 3, 20, "Tên đăng nhập phải có từ 3 đến 20 ký tự");
        validationUtils.checkStringInRange(password, 8, 100, "Mật khẩu phải có từ 8 đến 100 ký tự");
        validationUtils.checkStringInRange(bankAccountNumber, 8, 20, "Số tài khoản phải có từ 8 đến 20 ký tự");
        validationUtils.checkNotDuplicate(username, userRepository, "Tên đăng nhập đã tồn tại: " + username);
        // Email phải là DUY NHẤT (so sánh không phân biệt hoa/thường).
        // LƯU Ý: KHÔNG dùng checkNotDuplicate(email, userRepository, …) vì khoá chính của User là
        // `username` — cách đó chỉ kiểm tra trùng TÊN ĐĂNG NHẬP chứ không kiểm tra email.
        String normalizedEmail = validationUtils.checkEmailAvailable(email, null);

        // Kiểm tra cú pháp số TK (chữ số + chữ cái, 8–20) — không gọi API xác minh chủ tài khoản.
        bankService.validateAccount(bankBin, bankAccountNumber);
        String normalizedAccount = bankAccountNumber.trim().toUpperCase();

        String verificationToken = UUID.randomUUID().toString();
        User user = User.builder()
                .username(username)
                .password(passwordEncoder.encode(password))
                .fullname(fullname != null ? fullname : "")
                .email(normalizedEmail)
                .enabled(false)
                .verificationToken(verificationToken)
                .verificationTokenExpiresAt(LocalDateTime.now().plusHours(24))
                .role(List.of(Role.MEMBER))
                .bankBin(bankBin)
                .bankAccountNumber(normalizedAccount)
                .bankAccountName(null)
                .bankVerified(true)
                .build();

        try {
            User savedUser = userRepository.save(user);
            emailService.sendAccountActivationEmail(savedUser.getEmail(), savedUser.getUsername(), verificationToken);
            // Thông báo CHÀO MỪNG: phát event để UserWelcomeListener tạo Notification sau khi commit.
            // KHÔNG inject NotificationService vào đây (NotificationService đã inject UserService → vòng lặp bean).
            eventPublisher.publishEvent(new UserRegisteredEvent(savedUser.getUsername(), savedUser.getFullname()));
            return savedUser;
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi đăng ký người dùng: " + e.getMessage(), e);
        }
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

        try {
            userRepository.save(user);
            return true;
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi xác nhận tài khoản: " + e.getMessage(), e);
        }
    }

    @Transactional
    public void forgotPassword(String email) {
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Email không được để trống");
        }

        User user = userRepository.findByEmailIgnoreCase(email.trim())
                .orElse(null);
        if (user == null) {
            return;
        }

        String resetToken = UUID.randomUUID().toString();
        user.setVerificationToken(resetToken);
        user.setVerificationTokenExpiresAt(LocalDateTime.now().plusHours(1));
        userRepository.save(user);

        try {
            emailService.sendPasswordResetEmail(user.getEmail(), user.getUsername(), resetToken);
        } catch (RuntimeException e) {
            if (!logResetLinkOnFailure) {
                // Không gửi được email nghĩa là người dùng không thể hoàn tất đặt lại mật khẩu.
                // Dùng IllegalStateException để controller trả về thông báo thân thiện (503)
                // thay vì 500 kèm chi tiết SMTP.
                throw new IllegalStateException("Không gửi được email đặt lại mật khẩu", e);
            }
            // Chế độ dev (app.mail.log-reset-link-on-failure=true): vẫn giữ token đã lưu
            // và ghi liên kết vào log để test được luồng đặt lại khi chưa có SMTP.
            log.warn("Không gửi được email đặt lại mật khẩu cho @{}. Liên kết (chỉ dùng khi dev): {}",
                    user.getUsername(), emailService.buildResetLink(resetToken));
        }
    }

    @Transactional
    public boolean resetPassword(String token, String newPassword) {
        validationUtils.checkStringNotEmpty(token, "Token không được để trống");
        validationUtils.checkStringNotEmpty(newPassword, "Mật khẩu mới không được để trống");
        validationUtils.checkStringInRange(newPassword, 8, 100, "Mật khẩu mới phải có từ 8 đến 100 ký tự");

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

        try {
            userRepository.save(user);
            return true;
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi đặt lại mật khẩu: " + e.getMessage(), e);
        }
    }

    @Transactional
    public User update(String username, UserDto userDto) {
        validationUtils.checkNotNull(userDto, "Dữ liệu người dùng không được để trống");
        User user = validationUtils.checkExists(
                username, userRepository, "Không tìm thấy người dùng: " + username);

        // Email mới (nếu có đổi) phải chưa bị người khác dùng
        if (userDto.getEmail() != null && !userDto.getEmail().isBlank()) {
            user.setEmail(validationUtils.checkEmailAvailable(userDto.getEmail(), username));
        }
        user.setFullname(safeUtils.orGet(userDto.getFullname(), user.getFullname()));
        user.setAvatar(safeUtils.orGet(toResourceEntity(userDto.getAvatar()), user.getAvatar()));
        user.setBanner(safeUtils.orGet(toResourceEntity(userDto.getBanner()), user.getBanner()));
        user.setRole(safeUtils.orGet(userDto.getRoles(), user.getRole()));
        try {
            return userRepository.save(user);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi cập nhật thông tin người dùng: " + e.getMessage(), e);
        }
    }

    /**
     * Xóa người dùng cùng dữ liệu liên quan.
     * Dữ liệu không thể tự dọn (bài đăng giao dịch, giao dịch) sẽ khiến thao tác bị chặn —
     * xem {@link UserDeletionService}.
     */
    @Transactional
    public void delete(String username) {
        User user = validationUtils.checkExists(
                username, userRepository, "Không tìm thấy người dùng: " + username);
        // Tài khoản ADMIN không xóa được qua API (tránh tự khóa hệ thống) — dùng "Vô hiệu hóa" nếu cần
        if (user.getRole() != null && user.getRole().contains(Role.ADMIN)) {
            throw new IllegalArgumentException("Không thể xóa tài khoản ADMIN: " + username
                    + ". Hãy dùng chức năng \"Vô hiệu hóa\" nếu cần khóa tài khoản này.");
        }
        userDeletionService.deleteUser(username);
    }

    @Transactional
    public void changePassword(String username, String oldPassword, String newPassword) {
        User user = validationUtils.checkExists(
                username, userRepository, "Không tìm thấy người dùng: " + username);
        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            throw new RuntimeException("Mật khẩu cũ không đúng");
        }
        user.setPassword(passwordEncoder.encode(newPassword));
        try {
            userRepository.save(user);          
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi thay đổi mật khẩu: " + e.getMessage(), e);
        }
    }

    @Transactional
    public User updateProfile(String username, UserDto userDto) {
        User user = validationUtils.checkExists(
                username, userRepository, "Không tìm thấy người dùng: " + username);
        validationUtils.checkNotNull(userDto, "Dữ liệu người dùng không được để trống");
        // Email mới (nếu có đổi) phải chưa bị người khác dùng
        if (userDto.getEmail() != null && !userDto.getEmail().isBlank()) {
            user.setEmail(validationUtils.checkEmailAvailable(userDto.getEmail(), username));
        }
        user.setFullname(safeUtils.orGet(userDto.getFullname(), user.getFullname()));
        user.setAvatar(safeUtils.orGet(toResourceEntity(userDto.getAvatar()), user.getAvatar()));
        user.setBanner(safeUtils.orGet(toResourceEntity(userDto.getBanner()), user.getBanner()));
        try {
            return userRepository.save(user);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi cập nhật thông tin người dùng: " + e.getMessage(), e);
        }
    }

    /**
     * Cập nhật thông tin tài khoản ngân hàng của người dùng (chỉ lưu ngân hàng + số tài khoản).
     * Không xác minh chủ tài khoản qua dịch vụ bên ngoài nữa.
     */
    @Transactional
    public User updateBankInfo(String username, String bankBin, String bankAccountNumber) {
        User user = validationUtils.checkExists(
                username, userRepository, "Không tìm thấy người dùng: " + username);

        // Không cho đổi thông tin khi còn giao dịch đang chờ xử lý (COMPLETION_PENDING) → tránh rủi ro tiền gửi nhầm.
        boolean hasPending = tradeRepository.hasInStatus(username, TradeBusinessStep.COMPLETION_PENDING);
        if (hasPending) {
            throw new RuntimeException("Không thể thay đổi thông tin ngân hàng khi còn giao dịch đang chờ xử lý. Vui lòng hoàn tất hoặc huỷ các giao dịch trước khi thay đổi thông tin ngân hàng.");
        }

        // Kiểm tra xem có thay đổi nào không
        boolean changed = (bankBin != null && !bankBin.equals(user.getBankBin()))
                || (bankAccountNumber != null && !bankAccountNumber.equals(user.getBankAccountNumber()));
        if (!changed) {
            return user;
        }
        validationUtils.checkStringNotEmpty(bankBin, "Ngân hàng không được để trống");
        validationUtils.checkStringNotEmpty(bankAccountNumber, "Số tài khoản không được để trống");
        validationUtils.checkStringInRange(bankAccountNumber, 8, 20, "Số tài khoản phải có từ 8 đến 20 ký tự");

        // Kiểm tra cú pháp số TK (chữ số + chữ cái, 8–20) — không gọi API xác minh chủ tài khoản.
        bankService.validateAccount(bankBin, bankAccountNumber);
        String normalizedAccount = bankAccountNumber.trim().toUpperCase();

        user.setBankBin(bankBin);
        user.setBankAccountNumber(normalizedAccount);
        // Không còn xác minh chủ tài khoản bên ngoài → chỉ đánh dấu đã lưu, xoá tên cũ nếu có.
        user.setBankAccountName(null);
        user.setBankVerified(true);
        try {
            return userRepository.save(user);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi cập nhật thông tin ngân hàng: " + e.getMessage(), e);
        }
    }

    /** Xóa thông tin tài khoản ngân hàng đã lưu của người dùng. */
    @Transactional
    public User clearBankInfo(String username) {
        User user = validationUtils.checkExists(
                username, userRepository, "Không tìm thấy người dùng: " + username);
        user.setBankBin(null);
        user.setBankAccountNumber(null);
        user.setBankAccountName(null);
        user.setBankVerified(false);
        try {
            return userRepository.save(user);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi xoá thông tin ngân hàng: " + e.getMessage(), e);
        }
    }

    public User findByUsername(String string) {
        return userRepository.findById(string).orElse(null);
    }
}
