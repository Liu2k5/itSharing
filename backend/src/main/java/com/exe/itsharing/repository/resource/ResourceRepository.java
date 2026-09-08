package com.exe.itsharing.repository.resource;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.resource.Resource;

public interface ResourceRepository extends JpaRepository<Resource, Long> {

    /** Tài nguyên do một người dùng tải lên, mới nhất trước (phục vụ trang "nội dung của tôi"). */
    List<Resource> findByOwnerUsernameOrderByCreatedAtDesc(String ownerUsername);

    boolean existsByOwnerUsername(String ownerUsername);

}
