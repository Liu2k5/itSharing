package com.exe.itsharing.service.user;

import java.security.Principal;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.user.RolePermissionDto;
import com.exe.itsharing.entity.user.RolePermission;
import com.exe.itsharing.enums.entity.Permission;
import com.exe.itsharing.enums.entity.Role;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.user.RolePermissionRepository;
import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RolePermissionService implements DtoMapping<RolePermission, RolePermissionDto> {
    private final RolePermissionRepository rolePermissionRepository;
    private final ValidationUtils validationUtils;

    @Override
    @Transactional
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
                Permission.ROLE_PERMISSION,
                Permission.USER_MANAGEMENT,
                Permission.SETTING,
                Permission.CATEGORY_SKILL,
                Permission.FILE_STORAGE,
                Permission.ADMIN_NOTIFICATION,
                Permission.MEMBERSHIP,
            };
            Permission[] moderatorPermissions = {
                Permission.TRADE_POST_APPROVE,
                Permission.FILE_STORAGE,
                Permission.ADMIN_NOTIFICATION,
            };
            Permission[] memberPermissions = {
                Permission.TRADE_POST_CREATE,
                Permission.TRADE_POST_UPDATE,
                Permission.TRADE_POST_DELETE,
                Permission.APPLICATION,
                Permission.TASK,
                Permission.EVIDENCE,
                Permission.RESOURCE,
                Permission.FILE_STORAGE,
                Permission.ADMIN_NOTIFICATION,
                Permission.MEMBERSHIP,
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
        }
        // Seed xong ⇒ bỏ cache (nếu có) để lần đọc sau lấy dữ liệu mới
        clearCache();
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

    /**
     * Cache quyền theo vai trò: bảng role_permission gần như không đổi nhưng được đọc ở MỌI request
     * (JwtAuthenticationFilter → UserService.loadUserByUsername) nên đọc DB mỗi lần là lãng phí,
     * đặc biệt khi DB đặt xa. Cache được xoá ngay khi phân quyền thay đổi (add/remove/init).
     */
    private final ConcurrentMap<Role, List<Permission>> permissionCache = new ConcurrentHashMap<>();

    /** Danh sách quyền của một vai trò (đọc từ cache, nạp lần đầu từ DB). */
    public List<Permission> permissionsOf(Role role) {
        if (role == null) {
            return List.of();
        }
        return permissionCache.computeIfAbsent(role, r -> rolePermissionRepository.findByRole(r).stream()
                .map(RolePermission::getPermission)
                .distinct()
                .toList());
    }

    /** Xoá cache quyền — gọi sau mỗi thay đổi bảng role_permission. */
    public void clearCache() {
        permissionCache.clear();
    }

    public RolePermission add(Role role, Permission permission) {
        RolePermission rolePermission = RolePermission.builder()
                .role(role)
                .permission(permission)
                .build();
        try {
            RolePermission saved = rolePermissionRepository.save(rolePermission);
            clearCache();
            return saved;
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi thêm quyền cho vai trò: " + e.getMessage(), e);
        }
    }

    public void remove(Role role, Permission permission) {
        try {
            // Xoá theo (role, permission): dùng truy vấn DELETE để dọn được cả các dòng trùng
            // (dữ liệu cũ do seed lặp) — findByRoleAndPermission sẽ ném lỗi nếu có > 1 dòng.
            rolePermissionRepository.deleteByRoleAndPermission(role, permission);
            clearCache();
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi gỡ quyền khỏi vai trò: " + e.getMessage(), e);
        }
    }

    // ─── Thao tác quản trị phân quyền: kiểm tra tham số + vai trò tại service ───

    private static final String PERMISSION_FORBIDDEN = "Bạn không có quyền quản lý phân quyền";

    /** Chuyển chuỗi role từ URL thành enum, báo lỗi rõ ràng nếu không hợp lệ. */
    public Role parseRole(String role) {
        if (role == null || role.isBlank()) {
            throw new IllegalArgumentException("Vai trò không được để trống");
        }
        try {
            return Role.valueOf(role.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Vai trò không hợp lệ: " + role);
        }
    }

    /** Chuyển chuỗi permission từ URL thành enum, báo lỗi rõ ràng nếu không hợp lệ. */
    public Permission parsePermission(String permission) {
        if (permission == null || permission.isBlank()) {
            throw new IllegalArgumentException("Quyền không được để trống");
        }
        try {
            return Permission.valueOf(permission.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Quyền không hợp lệ: " + permission);
        }
    }

    @Transactional
    public RolePermission add(Principal principal, String role, String permission) {
        validationUtils.checkAdminOrModerator(principal, PERMISSION_FORBIDDEN);
        return add(parseRole(role), parsePermission(permission));
    }

    @Transactional
    public void remove(Principal principal, String role, String permission) {
        validationUtils.checkAdminOrModerator(principal, PERMISSION_FORBIDDEN);
        remove(parseRole(role), parsePermission(permission));
    }

}
