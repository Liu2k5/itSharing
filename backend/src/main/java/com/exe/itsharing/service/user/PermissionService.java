package com.exe.itsharing.service.user;

import org.springframework.stereotype.Service;

import com.exe.itsharing.entity.user.Permission;
import com.exe.itsharing.enums.PermissionEnum;
import com.exe.itsharing.interfaces.EnumFit;
import com.exe.itsharing.repository.user.PermissionRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PermissionService implements EnumFit<Permission, PermissionEnum> {
    private final PermissionRepository permissionRepository;

    @Override
    public Permission get(PermissionEnum permissionEnum) {
        return permissionRepository.findByCode(permissionEnum.name()).orElse(null);
    }

}
