package com.exe.itsharing.service.user;

import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.user.RolePermissionDto;
import com.exe.itsharing.entity.user.Role;
import com.exe.itsharing.entity.user.RolePermission;
import com.exe.itsharing.entity.user.RolePermissionId;
import com.exe.itsharing.enums.entity.PermissionEnum;
import com.exe.itsharing.enums.entity.RoleEnum;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.user.RolePermissionRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RolePermissionService implements DtoMapping<RolePermission, RolePermissionDto> {
    private final RolePermissionRepository rolePermissionRepository;
    private final RoleService roleService;
    private final PermissionService permissionService;

    public void init() {
        if (rolePermissionRepository.count() == 0) {
            PermissionEnum[] adminPermissions = {
                PermissionEnum.DASHBOARD_VIEW, 
                PermissionEnum.ROLE,
                PermissionEnum.USER,
                PermissionEnum.SETTING,
            };
            PermissionEnum[] moderatorPermissions = {
                PermissionEnum.DASHBOARD_VIEW,
                PermissionEnum.TRADE_POST_APPROVE,
                PermissionEnum.TRADE_POST_VIEW,
            };
            PermissionEnum[] memberPermissions = {
                PermissionEnum.DASHBOARD_VIEW,
                PermissionEnum.TRADE_POST_VIEW,
                PermissionEnum.TRADE_POST_CREATE,
                PermissionEnum.TRADE_POST_UPDATE,
                PermissionEnum.TRADE_POST_DELETE,
                PermissionEnum.TRADE_POST_APPLY,
                PermissionEnum.RESOURCE_DOWNLOAD,
            };
            Role adminRole = roleService.get(RoleEnum.ADMIN);
            Role moderatorRole = roleService.get(RoleEnum.MODERATOR);
            Role memberRole = roleService.get(RoleEnum.MEMBER);
            for (PermissionEnum permissionEnum : adminPermissions) {
                rolePermissionRepository.save(
                    RolePermission.builder()
                    .role(adminRole)
                    .permission(permissionService.get(permissionEnum))
                    .build()
                );
            }
            for (PermissionEnum permissionEnum : moderatorPermissions) {
                rolePermissionRepository.save(
                    RolePermission.builder()
                    .role(moderatorRole)
                    .permission(permissionService.get(permissionEnum))
                    .build()
                );
            }
            for (PermissionEnum permissionEnum : memberPermissions) {
                rolePermissionRepository.save(
                    RolePermission.builder()
                    .role(memberRole)
                    .permission(permissionService.get(permissionEnum))
                    .build()
                );
            }
        }
    }

    public List<RolePermission> findByRole_Code(String roleCode) {
        return rolePermissionRepository.findByRole_Code(roleCode);
    }

    @Override
    public RolePermissionDto toDto(RolePermission entity) {
        if (entity == null) {
            return null;
        }
        return RolePermissionDto.builder()
                .id(entity.getId())
                .roleId(entity.getRole().getId())
                .permissionId(entity.getPermission().getId())
                .role(roleService.toDto(entity.getRole()))
                .permission(permissionService.toDto(entity.getPermission()))
                .build();
    }

    @Override
    public RolePermission toEntity(RolePermissionDto dto) {
        if (dto == null) {
            return null;
        }
        RolePermissionId id = RolePermissionId.builder()
                .roleId(dto.getRoleId())
                .permissionId(dto.getPermissionId())
                .build();
        return RolePermission.builder()
                .id(id)
                .role(roleService.toEntity(dto.getRole()))
                .permission(permissionService.toEntity(dto.getPermission()))
                .build();
    }
}
