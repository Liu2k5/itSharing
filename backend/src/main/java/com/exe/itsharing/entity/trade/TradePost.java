package com.exe.itsharing.entity.trade;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.List;

import com.exe.itsharing.entity.message.Conversation;
import com.exe.itsharing.entity.project.ProjectTask;
import com.exe.itsharing.entity.resource.Resource;
import com.exe.itsharing.entity.skill.Skill;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.entity.TradePostType;
import com.exe.itsharing.enums.entity.TradeType;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;

@Entity
@Data
@NoArgsConstructor
@SuperBuilder
public class TradePost implements Serializable {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "username")
    private User user;
    
    @Enumerated(EnumType.STRING)
    private TradePostType postType;
        
    @Enumerated(EnumType.STRING)
    private TradeType type;

    @ManyToMany
    private List<Skill> skill;
    
    @Column(length = 256)
    private String title;

    /** Nội dung chi tiết của bài đăng (tối đa 10000 ký tự — xem ValidationUtils). */
    @Column(length = 10000)
    private String content;

    private String url;

    private String resultUrl;

    private Integer minutes;

    @ManyToOne
    @JoinColumn(name = "project_task_id")
    private ProjectTask projectTask;
    
    private LocalDateTime deadline;

    private Integer applicationLimit;

    private Long price;

    /**
     * Ảnh minh họa của bài đăng (mọi loại bài đều có thể đính kèm, KHÔNG bắt buộc).
     * Dùng MANY-TO-ONE (không phải OneToOne) để **một tệp ảnh có thể được đính kèm
     * cho nhiều bài đăng** mà không bị nhân bản tệp trên kho lưu trữ.
     * Ảnh chỉ để hiển thị, phục vụ công khai qua {@code GET /api/trade-post/{id}/image}.
     */
    @ManyToOne
    @JoinColumn(name = "image_resource_id")
    private Resource image;

    @ManyToOne
    @JoinColumn(name = "conversation_id")
    private Conversation conversation;

    private Boolean approved;

    private Boolean closed;

    private LocalDateTime createdAt;
}
