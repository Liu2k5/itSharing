package com.exe.itsharing.entity.report;

import java.io.Serializable;
import java.time.LocalDateTime;

import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.entity.ReportContentType;
import com.exe.itsharing.enums.entity.ReportStatus;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Table(name = "reports")
public class Report implements Serializable {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Người gửi báo cáo (thành viên) */
    @ManyToOne
    @JoinColumn(name = "reporter_username")
    private User reporter;

    /** Loại nội dung bị tố cáo: trade post / message / forum post / comment */
    @Enumerated(EnumType.STRING)
    private ReportContentType contentType;

    /** Id của nội dung bị tố cáo (tổng quát, không ràng buộc khoá ngoại) */
    private Long contentId;

    /** Trích đoạn nội dung vi phạm tại thời điểm báo cáo (hỗ trợ người duyệt) */
    @Column(length = 1000)
    private String contentSnapshot;

    /** Đường dẫn tới nội dung bị báo cáo (nếu xác định được) */
    @Column(length = 255)
    private String targetUrl;

    /** Username chủ của nội dung bị tố cáo (để Moderator áp dụng xử phạt nếu cần) */
    @Column(length = 50)
    private String targetUsername;

    /** Lý do tố cáo (vd: Spam, Xúc phạm, Nội dung sai...) */
    @Column(length = 200)
    private String reason;

    /** Ghi chú thêm của người báo cáo */
    @Column(length = 1000)
    private String note;

    @Enumerated(EnumType.STRING)
    private ReportStatus status;

    /** Người điều hành đã xử lý báo cáo */
    @ManyToOne
    @JoinColumn(name = "handled_by")
    private User handledBy;

    private LocalDateTime createdAt;

    private LocalDateTime resolvedAt;
}
