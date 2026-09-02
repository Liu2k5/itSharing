package com.exe.itsharing.controller;

import java.util.List;
import java.security.Principal;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.user.RolePermissionDto;
import com.exe.itsharing.enums.entity.Permission;
import com.exe.itsharing.enums.entity.Role;
import com.exe.itsharing.service.user.RolePermissionService;
import com.exe.itsharing.util.ValidationUtils;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.ROLE_PERMISSION)
public class RolePermissionController {
    private final RolePermissionService rolePermissionService;
    private final ValidationUtils validationUtils;

    @GetMapping
    public List<RolePermissionDto> getAllRolePermissions() {
        return rolePermissionService.findAll().stream()
                .map(rolePermissionService::toDto)
                .toList();
    }

    @GetMapping("/role")
    public List<String> getRoles() {
        return rolePermissionService.getRoles();
    }

    @GetMapping("/permission")
    public List<String> getPermissions() {
        return rolePermissionService.getPermissions();
    }

    @GetMapping("/{role}")
    public List<RolePermissionDto> getPermissionsByRole(@PathVariable String role) {
        Role fetchedRole = Role.valueOf(role.toUpperCase());
        return rolePermissionService.findByRole(fetchedRole).stream()
                .map(rolePermissionService::toDto)
                .toList();
    }

    @PostMapping("/{role}/{permission}")
    public RolePermissionDto addPermissionToRole(@PathVariable String role, @PathVariable String permission, Principal principal) {
        checkAdministrator(principal);
        Role fetchedRole = Role.valueOf(role.toUpperCase());
        Permission fetchedPermission = Permission.valueOf(permission.toUpperCase());
        return rolePermissionService.toDto(rolePermissionService.add(fetchedRole, fetchedPermission));
    }

    @DeleteMapping("/{role}/{permission}")
    public void removePermissionFromRole(@PathVariable String role, @PathVariable String permission, Principal principal) {
        checkAdministrator(principal);
        Role fetchedRole = Role.valueOf(role.toUpperCase());
        Permission fetchedPermission = Permission.valueOf(permission.toUpperCase());
        rolePermissionService.remove(fetchedRole, fetchedPermission);
    }

    private void checkAdministrator(Principal principal) {
        validationUtils.checkPrincipal(principal);
        if (!validationUtils.isAdminOrModerator(principal.getName())) {
            throw new IllegalArgumentException("Bạn không có quyền quản lý phân quyền");
        }
    }
}
