package com.exe.itsharing.service.user;

import java.util.List;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.user.UserDto;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.entity.RoleEnum;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.user.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserService implements UserDetailsService, DtoMapping<User, UserDto> {
    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;
    private final RoleService roleService;
    private final RolePermissionService rolePermissionService;

    public void init() {
        if (userRepository.count() == 0) {
            User admin = User.builder()
                    .username("admin")
                    .password(passwordEncoder.encode("admin"))
                    .role(List.of(roleService.get(RoleEnum.ADMIN)))
                    .fullname("Nguyễn Thành Nam")
                    .citizenId("123456789")
                    .avatarUrl("https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Nguyen_Thanh_Nam_FPT.jpg/960px-Nguyen_Thanh_Nam_FPT.jpg")
                    .enabled(true)
                    .bucket(1000000L)
                    .keptBucket(0L)
                    .build();
            userRepository.save(admin);
            User member = User.builder()
                    .username("member")
                    .password(passwordEncoder.encode("member"))
                    .role(List.of(roleService.get(RoleEnum.MEMBER)))
                    .fullname("Lê Trung Khoa")
                    .citizenId("987654321")
                    .avatarUrl("https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Le_trung_khoa_2025.jpg/960px-Le_trung_khoa_2025.jpg")
                    .enabled(true)
                    .bucket(1000000L)
                    .keptBucket(0L)
                    .build();
            userRepository.save(member);
            User member2 = User.builder()
            .username("member2")
            .password(passwordEncoder.encode("member2"))
            .role(List.of(roleService.get(RoleEnum.MEMBER)))
            .fullname("Donald Trump")
            .citizenId("361837210")
            .avatarUrl("https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Donald_Trump_official_portrait.jpg/960px-Donald_Trump_official_portrait.jpg")
            .enabled(true)
            .bucket(1000000L)
            .keptBucket(0L)
            .build();
            userRepository.save(member2);
            User moderator = User.builder()
                    .username("moderator")
                    .password(passwordEncoder.encode("moderator"))
                    .role(List.of(roleService.get(RoleEnum.MODERATOR)))
                    .fullname("Nguyễn Văn Đài")
                    .citizenId("555555555")
                    .avatarUrl("https://upload.wikimedia.org/wikipedia/commons/thumb/1/13/NguyenVanDai20180721.jpg/1280px-NguyenVanDai20180721.jpg")
                    .enabled(true)
                    .bucket(1000000L)
                    .keptBucket(0L)
                    .build();
            userRepository.save(moderator);
        }
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user = userRepository
        .findById(username)
        .orElseThrow(() -> new UsernameNotFoundException("Username not found: " + username));

        List<String> permissions = user.getRole().stream()
                .map(role -> rolePermissionService.findByRole_Code(role.getCode()))
                .flatMap(List::stream)
                .map(rolePermission -> rolePermission.getPermission().getCode())
                .distinct()
                .toList();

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

    @Override
    public UserDto toDto(User entity) {
        if (entity == null) {
            return null;
        }
        return UserDto.builder()
                .username(entity.getUsername())
                .fullname(entity.getFullname())
                .citizenId(entity.getCitizenId())
                .avatarUrl(entity.getAvatarUrl())
                .enabled(entity.getEnabled())
                .bucket(entity.getBucket())
                .keptBucket(entity.getKeptBucket())
                .roles(entity.getRole().stream().map(role -> role.getCode()).toList())
                .permissions(entity.getRole().stream()
                        .map(role -> rolePermissionService.findByRole_Code(role.getCode()))
                        .flatMap(List::stream)
                        .map(rolePermission -> rolePermission.getPermission().getCode())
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
                .enabled(dto.getEnabled())
                .bucket(dto.getBucket())
                .keptBucket(dto.getKeptBucket())
                .role(dto.getRoles().stream().map(roleService::get).toList())
                .build();
    }

    public Boolean existsByUsername(String username) {
        return userRepository.existsById(username);
    }
}
