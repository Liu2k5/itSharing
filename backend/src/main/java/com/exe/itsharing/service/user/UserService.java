package com.exe.itsharing.service.user;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.user.UserDto;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.entity.Role;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.user.UserRepository;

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
    private final RolePermissionService rolePermissionService;
    private final ValidationUtils validationUtils;

    @Override
    @Transactional
    public UserDto toDto(User entity) {
        if (entity == null) {
            return null;
        }
        return UserDto.builder()
                .username(entity.getUsername())
                .fullname(entity.getFullname())
                .citizenId(entity.getCitizenId())
                .avatarUrl(entity.getAvatarUrl())
                .bannerUrl(entity.getBannerUrl())
                .enabled(entity.getEnabled())
                .bucket(entity.getBucket())
                .keptBucket(entity.getKeptBucket())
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
                .citizenId(dto.getCitizenId())
                .avatarUrl(dto.getAvatarUrl())
                .bannerUrl(dto.getBannerUrl())
                .enabled(dto.getEnabled())
                .bucket(dto.getBucket())
                .keptBucket(dto.getKeptBucket())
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
                    .citizenId("987654321")
                    .avatarUrl("https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/LeBron_James_%2851959977144%29_%28cropped2%29.jpg/960px-LeBron_James_%2851959977144%29_%28cropped2%29.jpg")
                    .bannerUrl("")
                    .enabled(true)
                    .bucket(1000000L)
                    .keptBucket(0L)
                    .build();
            userRepository.save(member);
            User member2 = User.builder()
                    .username("member2")
                    .password(passwordEncoder.encode("member2"))
                    .role(List.of(Role.MEMBER))
                    .fullname("Donald Duck")
                    .citizenId("361837210")
                    .avatarUrl("https://upload.wikimedia.org/wikipedia/vi/a/a5/Donald_Duck_angry_transparent_background.png")
                    .bannerUrl("")
                    .enabled(true)
                    .bucket(1000000L)
                    .keptBucket(0L)
                    .build();
            userRepository.save(member2);
            User member3 = User.builder()
                    .username("member3")
                    .password(passwordEncoder.encode("member3"))
                    .role(List.of(Role.MEMBER))
                    .fullname("Megahard")
                    .citizenId("123456789")
                    .avatarUrl("https://upload.wikimedia.org/wikipedia/commons/8/88/Bill_Gates_at_the_European_Commission_-_2025_-_P067383-987995_%28cropped%29.jpg")
                    .bannerUrl("")
                    .enabled(true)
                    .bucket(1000000L)
                    .keptBucket(0L)
                    .build();
            userRepository.save(member3);
            User moderator = User.builder()
                    .username("moderator")
                    .password(passwordEncoder.encode("moderator"))
                    .role(List.of(Role.MODERATOR))
                    .fullname("Nguyễn van Dijk")
                    .citizenId("555555555")
                    .avatarUrl("https://upload.wikimedia.org/wikipedia/commons/5/5d/20160604_AUT_NED_8876_%28cropped%29.jpg")
                    .bannerUrl("")
                    .enabled(true)
                    .bucket(1000000L)
                    .keptBucket(0L)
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
                    .citizenId("123456789")
                    .avatarUrl("https://kenh14cdn.com/2018/10/13/3053126712901812711262101418232869508166372n-15394049475731361151997.jpg")
                    .bannerUrl("https://upload.wikimedia.org/wikipedia/vi/7/7d/Bliss.png")
                    .enabled(true)
                    .bucket(1000000L)
                    .keptBucket(0L)
                    .build();
            userRepository.save(admin);
        }
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user = userRepository
        .findById(username)
        .orElseThrow(() -> new UsernameNotFoundException("Username not found: " + username));

        List<String> permissions = user.getRole().stream()
                .map(role -> rolePermissionService.findByRole(role))
                .flatMap(List::stream)
                .map(rolePermission -> rolePermission.getPermission().name())
                .distinct()
                .toList();

        log.debug("User: {}, Permissions: {}", username, permissions);

        return org.springframework.security.core.userdetails.User.builder()
                .username(user.getUsername())
                .password(user.getPassword())
                .authorities(permissions.toArray(new String[0]))
                .accountExpired(false)
                .accountLocked(!user.getEnabled())
                .credentialsExpired(false)
                .disabled(!user.getEnabled())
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
        validationUtils.checkNotDuplicate(userDto.getUsername(), userRepository, "Username already exists: " + userDto.getUsername());
        User user = toEntity(userDto);
        user.setPassword(passwordEncoder.encode(userDto.getPassword() != null ? userDto.getPassword() : "default"));
        if (user.getEnabled() == null) {
            user.setEnabled(true);
        }
        if (user.getBucket() == null) {
            user.setBucket(0L);
        }
        if (user.getKeptBucket() == null) {
            user.setKeptBucket(0L);
        }
        if (user.getRole() == null || user.getRole().isEmpty()) {
            user.setRole(List.of(Role.MEMBER));
        }
        return userRepository.save(user);
    }

    public User update(String username, UserDto userDto) {
        User user = validationUtils.checkExists(
                username, userRepository, "User not found: " + username);
        if (userDto.getFullname() != null) {
            user.setFullname(userDto.getFullname());
        }
        if (userDto.getCitizenId() != null) {
            user.setCitizenId(userDto.getCitizenId());
        }
        if (userDto.getAvatarUrl() != null) {
            user.setAvatarUrl(userDto.getAvatarUrl());
        }
        if (userDto.getRoles() != null) {
            user.setRole(userDto.getRoles());
        }
        if (userDto.getBucket() != null) {
            user.setBucket(userDto.getBucket());
        }
        if (userDto.getKeptBucket() != null) {
            user.setKeptBucket(userDto.getKeptBucket());
        }
        return userRepository.save(user);
    }

    public void delete(String username) {
        validationUtils.checkExists(
                username, userRepository, "User not found: " + username);
        userRepository.deleteById(username);
    }

    public void changePassword(String username, String oldPassword, String newPassword) {
        User user = validationUtils.checkExists(
                username, userRepository, "User not found: " + username);
        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            throw new RuntimeException("Mật khẩu cũ không đúng");
        }
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    public User updateProfile(String username, UserDto userDto) {
        User user = validationUtils.checkExists(
                username, userRepository, "User not found: " + username);
        if (userDto.getFullname() != null) {
            user.setFullname(userDto.getFullname());
        }
        if (userDto.getCitizenId() != null) {
            user.setCitizenId(userDto.getCitizenId());
        }
        if (userDto.getAvatarUrl() != null) {
            user.setAvatarUrl(userDto.getAvatarUrl());
        }
        return userRepository.save(user);
    }

    public User addBucket(String username, Long amount) {
        User user = validationUtils.checkExists(
                username, userRepository, "User not found: " + username);
        if (amount <= 0) {
            throw new RuntimeException("Số lượng bucket cần thêm phải lớn hơn 0");
        }
        user.setBucket(user.getBucket() + amount);
        return userRepository.save(user);
    }

    public User keepBucket(String username, Long amount) {
        User user = validationUtils.checkExists(
                username, userRepository, "User not found: " + username);
        if (amount <= 0) {
            throw new RuntimeException("Số lượng bucket cần giữ phải lớn hơn 0");
        }
        if (user.getBucket() < amount) {
            throw new RuntimeException("Số lượng bucket cần giữ vượt quá số lượng bucket hiện có");
        }
        user.setBucket(user.getBucket() - amount);
        user.setKeptBucket(user.getKeptBucket() + amount);
        return userRepository.save(user);
    }

    public User releaseBucket(String username, Long amount) {
        User user = validationUtils.checkExists(
                username, userRepository, "User not found: " + username);
        if (amount <= 0) {
            throw new RuntimeException("Số lượng bucket cần giải phóng phải lớn hơn 0");
        }
        if (user.getKeptBucket() < amount) {
            throw new RuntimeException("Số lượng bucket cần giải phóng vượt quá số lượng bucket đang giữ");
        }
        user.setBucket(user.getBucket() + amount);
        user.setKeptBucket(user.getKeptBucket() - amount);
        return userRepository.save(user);
    }
}
