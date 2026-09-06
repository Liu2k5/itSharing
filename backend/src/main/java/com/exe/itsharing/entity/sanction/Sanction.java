package com.exe.itsharing.entity.sanction;

import java.io.Serializable;
import java.time.LocalDateTime;

import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.entity.SanctionStatus;
import com.exe.itsharing.enums.entity.SanctionType;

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
@Table(name = "sanctions")
public class Sanction implements Serializable {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Người bị xử phạt */
    @ManyToOne
    @JoinColumn(name = "username")
    private User user;

    @Enumerated(EnumType.STRING)
    private SanctionType type;

    @Enumerated(EnumType.STRING)
    private SanctionStatus status;

    /** Lý do xử phạt */
    @Column(length = 500)
    private String reason;

    /** Người ra quyết định xử phạt (Moderator/Admin) */
    @ManyToOne
    @JoinColumn(name = "created_by")
    private User createdBy;

    private LocalDateTime createdAt;

    /** Hết hạn (chỉ dùng cho khóa tạm thời); null = vĩnh viễn cho tới khi gỡ */
    private LocalDateTime expiresAt;
}
