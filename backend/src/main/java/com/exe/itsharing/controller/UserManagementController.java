package com.exe.itsharing.controller;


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
    public List<UserDto> getUsers() {
        return userService.findAll().stream()
                .map(userService::toDto)
                .toList();
    }

    @GetMapping("/{username}")
    public UserDto getUser(@PathVariable String username) {
        return userService.toDto(userService.findById(username));
    }

    @PostMapping
    public UserDto createUser(@RequestBody UserDto userDto) {
        return userService.toDto(userService.create(userDto));
    }

    @PutMapping("/{username}")
    public UserDto updateUser(@PathVariable String username, @RequestBody UserDto userDto) {
        return userService.toDto(userService.update(username, userDto));
    }

    @DeleteMapping("/{username}")
    public void deleteUser(@PathVariable String username) {
        userService.delete(username);
    }

    @PutMapping("/enable/{username}")
    public UserDto enableUser(@PathVariable String username) {
        return userService.toDto(userService.enable(username));
    }

    @PutMapping("/disable/{username}")
    public UserDto disableUser(@PathVariable String username) {
        return userService.toDto(userService.disable(username));
    }
}
