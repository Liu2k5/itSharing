package com.exe.itsharing.service.user;

import java.util.List;

import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.RoleEnum;
import com.exe.itsharing.repository.user.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserService implements UserDetailsService {
    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;
    private final RoleService roleService;

    public void init() {
        if (userRepository.count() == 0) {
            User admin = User.builder()
                    .username("admin")
                    .password(passwordEncoder.encode("admin"))
                    .role(List.of(roleService.get(RoleEnum.ADMIN)))
                    .fullname("Nguyễn Thành Nam")
                    .enabled(true)
                    .build();
            userRepository.save(admin);
            User member = User.builder()
                    .username("member")
                    .password(passwordEncoder.encode("member"))
                    .role(List.of(roleService.get(RoleEnum.MEMBER)))
                    .fullname("Lê Trung Khoa")
                    .enabled(true)
                    .build();
            userRepository.save(member);
            User moderator = User.builder()
                    .username("moderator")
                    .password(passwordEncoder.encode("moderator"))
                    .role(List.of(roleService.get(RoleEnum.MODERATOR)))
                    .fullname("Nguyễn Văn Đài")
                    .enabled(true)
                    .build();
            userRepository.save(moderator);
        }
    }

    @Override
    public User loadUserByUsername(String username) throws UsernameNotFoundException {
        return userRepository
        .findById(username)
        .orElseThrow(() -> new UsernameNotFoundException("Username not found: " + username));
    }

    public User findById(String id) {
        return userRepository.findById(id).orElse(null);
    }

}
