package com.exe.itsharing.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.user.UserDto;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.ValidationUtils;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.USER_MANAGEMENT)
public class UserManagementController {
    private final UserService userService;
    private final ValidationUtils validationUtils;

    private void checkAdministrator(Principal principal) {
        validationUtils.checkPrincipal(principal);
        if (!validationUtils.isAdminOrModerator(principal.getName())) {
            throw new IllegalArgumentException("Bạn không có quyền quản lý người dùng");
        }
    }

    @GetMapping
    public List<UserDto> getUsers(Principal principal) {
        checkAdministrator(principal);
        return userService.findAll().stream()
                .map(userService::toDto)
                .toList();
    }

    @GetMapping("/{username}")
    public UserDto getUser(@PathVariable String username, Principal principal) {
        checkAdministrator(principal);
        return userService.toDto(userService.findById(username));
    }

    @PostMapping
    public UserDto createUser(@RequestBody UserDto userDto, Principal principal) {
        checkAdministrator(principal);
        return userService.toDto(userService.create(userDto));
    }

    @PutMapping("/{username}")
    public UserDto updateUser(@PathVariable String username, @RequestBody UserDto userDto, Principal principal) {
        checkAdministrator(principal);
        return userService.toDto(userService.update(username, userDto));
    }

    @DeleteMapping("/{username}")
    public void deleteUser(@PathVariable String username, Principal principal) {
        checkAdministrator(principal);
        userService.delete(username);
    }

    @PutMapping("/enable/{username}")
    public UserDto enableUser(@PathVariable String username, Principal principal) {
        checkAdministrator(principal);
        return userService.toDto(userService.enable(username));
    }

    @PutMapping("/disable/{username}")
    public UserDto disableUser(@PathVariable String username, Principal principal) {
        checkAdministrator(principal);
        return userService.toDto(userService.disable(username));
    }
}
