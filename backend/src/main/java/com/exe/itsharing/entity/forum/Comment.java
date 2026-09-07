package com.exe.itsharing.entity.forum;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.List;

import com.exe.itsharing.entity.resource.Resource;
import com.exe.itsharing.entity.user.User;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Comment implements Serializable {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "post_id")
    private ForumPost post;

    @ManyToOne
    @JoinColumn(name = "username")
    private User user;

    /** Bình luận cha (nếu đây là phản hồi cho một bình luận khác). Hỗ trợ 1 cấp: cha phải là bình luận gốc. */
    @ManyToOne
    @JoinColumn(name = "parent_id")
    private Comment parent;

    @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Resource> resources;

    private String content;

    private LocalDateTime createdAt;
}
