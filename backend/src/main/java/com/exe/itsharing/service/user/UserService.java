package com.exe.itsharing.service.user;

import java.util.List;

import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.repository.user.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserService {
    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;
    private final RoleService roleService;

    public void init() {
        if (userRepository.count() == 0) {
            User admin = User.builder()
                    .username("admin")
                    .password(passwordEncoder.encode("admin"))
                    .role(List.of(roleService.findByCode("ADMIN")))
                    .build();
            userRepository.save(admin);
            User member = User.builder()
                    .username("member")
                    .password(passwordEncoder.encode("member"))
                    .role(List.of(roleService.findByCode("MEMBER")))
                    .build();
            userRepository.save(member);
            User moderator = User.builder()
                    .username("moderator")
                    .password(passwordEncoder.encode("moderator"))
                    .role(List.of(roleService.findByCode("MODERATOR")))
                    .build();
            userRepository.save(moderator);
        }
    }

    public User findByUsername(String username) throws UsernameNotFoundException {
        return userRepository
        .findById(username)
        .orElseThrow(() -> new UsernameNotFoundException("Username not found: " + username));
    }

}
