package com.exe.itsharing.service.user;

import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.user.RolePermissionDto;
import com.exe.itsharing.entity.user.RolePermission;
import com.exe.itsharing.enums.entity.Permission;
import com.exe.itsharing.enums.entity.Role;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.user.RolePermissionRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RolePermissionService implements DtoMapping<RolePermission, RolePermissionDto> {
    private final RolePermissionRepository rolePermissionRepository;

    @Override
    public RolePermissionDto toDto(RolePermission entity) {
        if (entity == null) {
            return null;
        }
        return RolePermissionDto.builder()
                .id(entity.getId())
                .role(entity.getRole())
                .permission(entity.getPermission())
                .build();
    }

    @Override
    public RolePermission toEntity(RolePermissionDto dto) {
        if (dto == null) {
            return null;
        }

        return RolePermission.builder()
                .id(dto.getId())
                .role(dto.getRole())
                .permission(dto.getPermission())
                .build();
    }

    public void init() {
        if (rolePermissionRepository.count() == 0) {
            Permission[] adminPermissions = {
                Permission.DASHBOARD_VIEW, 
                Permission.ROLE_PERMISSION,
                Permission.USER,
                Permission.SETTING,
                Permission.CATEGORY_SKILL,
            };
            Permission[] moderatorPermissions = {
                Permission.DASHBOARD_VIEW,
                Permission.TRADE_POST_APPROVE,
                Permission.TRADE_POST_VIEW,
            };
            Permission[] memberPermissions = {
                Permission.DASHBOARD_VIEW,
                Permission.TRADE_POST_VIEW,
                Permission.TRADE_POST_CREATE,
                Permission.TRADE_POST_UPDATE,
                Permission.TRADE_POST_DELETE,
                Permission.TRADE_POST_APPLY,
                Permission.RESOURCE_DOWNLOAD,
            };
            Role adminRole = Role.ADMIN;
            Role moderatorRole = Role.MODERATOR;
            Role memberRole = Role.MEMBER;
            for (Permission permission : adminPermissions) {
                rolePermissionRepository.save(
                    RolePermission.builder()
                    .role(adminRole)
                    .permission(permission)
                    .build()
                );
            }
            for (Permission permission : moderatorPermissions) {
                rolePermissionRepository.save(
                    RolePermission.builder()
                    .role(moderatorRole)
                    .permission(permission)
                    .build()
                );
            }
            for (Permission permission : memberPermissions) {
                rolePermissionRepository.save(
                    RolePermission.builder()
                    .role(memberRole)
                    .permission(permission)
                    .build()
                );
            }
            for (Permission permission : memberPermissions) {
                rolePermissionRepository.save(
                    RolePermission.builder()
                    .role(memberRole)
                    .permission(permission)
                    .build()
                );
            }
        }
    }

    public List<String> getRoles() {
        return List.of(Role.values()).stream()
                .map(Role::name)
                .toList();
    }

    public List<String> getPermissions() {
        return List.of(Permission.values()).stream()
                .map(Permission::name)
                .toList();
    }

    public List<RolePermission> findAll() {
        return rolePermissionRepository.findAll();
    }

    public List<RolePermission> findByRole(Role role) {
        return rolePermissionRepository.findByRole(role);
    }

    public RolePermission add(Role role, Permission permission) {
        RolePermission rolePermission = RolePermission.builder()
                .role(role)
                .permission(permission)
                .build();
        return rolePermissionRepository.save(rolePermission);
    }

    public void remove(Role role, Permission permission) {
        RolePermission rolePermission = rolePermissionRepository.findByRoleAndPermission(role, permission);
        if (rolePermission != null) {
            rolePermissionRepository.delete(rolePermission);
        }
    }

}
