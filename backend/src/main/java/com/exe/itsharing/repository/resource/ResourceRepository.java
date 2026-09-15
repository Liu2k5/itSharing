package com.exe.itsharing.repository.resource;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.resource.Resource;

public interface ResourceRepository extends JpaRepository<Resource, Long> {

    /** Tài nguyên do một người dùng tải lên, mới nhất trước (phục vụ trang "nội dung của tôi"). */
    List<Resource> findByOwnerUsernameOrderByCreatedAtDesc(String ownerUsername);

    boolean existsByOwnerUsername(String ownerUsername);

    /** Tổng dung lượng (bytes) tài nguyên do người dùng tải lên (dùng cho hạn mức "tổng storage"). */
    @org.springframework.data.jpa.repository.Query("""
            SELECT COALESCE(SUM(r.size), 0) FROM Resource r WHERE r.ownerUsername = :username
            """)
    Long sumSizeByOwnerUsername(@org.springframework.data.repository.query.Param("username") String username);

}
