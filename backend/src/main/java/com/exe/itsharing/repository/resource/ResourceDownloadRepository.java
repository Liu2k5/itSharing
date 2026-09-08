package com.exe.itsharing.repository.resource;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.resource.ResourceDownload;

public interface ResourceDownloadRepository extends JpaRepository<ResourceDownload, Long> {

    /** Lịch sử tải xuống tham chiếu tới tài nguyên (để xóa khi xóa resource). */
    List<ResourceDownload> findByResource_Id(Long resourceId);

    void deleteByResource_Id(Long resourceId);

}
