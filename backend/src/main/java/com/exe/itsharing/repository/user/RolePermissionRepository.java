package com.exe.itsharing.repository.user;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.exe.itsharing.entity.user.RolePermission;
import com.exe.itsharing.enums.entity.Permission;
import com.exe.itsharing.enums.entity.Role;

public interface RolePermissionRepository extends JpaRepository<RolePermission, Long> {

    List<RolePermission> findByRole(Role role);

    RolePermission findByRoleAndPermission(Role role, Permission permission);

    /**
     * Xoá (role, permission) và DỌN LUÔN các dòng trùng nếu có.
     * Dùng truy vấn DELETE thay vì delete(entity) vì dữ liệu cũ có thể bị seed lặp
     * (khi đó {@code findByRoleAndPermission} trả về nhiều dòng ⇒ ném lỗi).
     */
    @Modifying
    @Query("DELETE FROM RolePermission rp WHERE rp.role = :role AND rp.permission = :permission")
    int deleteByRoleAndPermission(@Param("role") Role role, @Param("permission") Permission permission);

}
