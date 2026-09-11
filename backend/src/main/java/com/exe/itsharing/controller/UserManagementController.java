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

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.USER_MANAGEMENT)
public class UserManagementController {
    private final UserService userService;

    @GetMapping
    public List<UserDto> getUsers(Principal principal) {
        return userService.findAllForAdmin(principal).stream()
                .map(userService::toDto)
                .toList();
    }

    @GetMapping("/{username}")
    public UserDto getUser(@PathVariable String username, Principal principal) {
        return userService.toDto(userService.findForAdmin(username, principal));
    }

    @PostMapping
    public UserDto createUser(@RequestBody UserDto userDto, Principal principal) {
        return userService.toDto(userService.createForAdmin(userDto, principal));
    }

    @PutMapping("/{username}")
    public UserDto updateUser(@PathVariable String username, @RequestBody UserDto userDto, Principal principal) {
        return userService.toDto(userService.updateForAdmin(username, userDto, principal));
    }

    @DeleteMapping("/{username}")
    public void deleteUser(@PathVariable String username, Principal principal) {
        userService.deleteForAdmin(username, principal);
    }

    @PutMapping("/enable/{username}")
    public UserDto enableUser(@PathVariable String username, Principal principal) {
        return userService.toDto(userService.setEnabledForAdmin(username, true, principal));
    }

    @PutMapping("/disable/{username}")
    public UserDto disableUser(@PathVariable String username, Principal principal) {
        return userService.toDto(userService.setEnabledForAdmin(username, false, principal));
    }
}
