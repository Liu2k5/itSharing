package com.exe.itsharing.repository.resource;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.resource.ResourceDownload;

public interface ResourceDownloadRepository extends JpaRepository<ResourceDownload, Long> {

    /** Lịch sử tải xuống tham chiếu tới tài nguyên (để xóa khi xóa resource). */
    List<ResourceDownload> findByResource_Id(Long resourceId);

    void deleteByResource_Id(Long resourceId);

    /** Tổng dung lượng (bytes) người dùng đã tải xuống từ một mốc thời gian (hạn mức "download/tháng"). */
    @org.springframework.data.jpa.repository.Query("""
            SELECT COALESCE(SUM(rd.resource.size), 0) FROM ResourceDownload rd
            WHERE rd.user.username = :username AND rd.downloadedAt >= :from
            """)
    Long sumDownloadedSizeByUsername(@org.springframework.data.repository.query.Param("username") String username,
            @org.springframework.data.repository.query.Param("from") java.time.LocalDateTime from);

}
