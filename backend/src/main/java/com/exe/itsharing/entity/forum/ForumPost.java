package com.exe.itsharing.entity.forum;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.List;

import com.exe.itsharing.entity.resource.Resource;
import com.exe.itsharing.entity.skill.Category;
import com.exe.itsharing.entity.user.User;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;import jakarta.persistence.ManyToOne;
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
public class ForumPost implements Serializable {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "author_username")
    private User author;

    @ManyToMany
    @JoinTable(name = "forum_post_categories",
            joinColumns = @JoinColumn(name = "post_id"),
            inverseJoinColumns = @JoinColumn(name = "category_id"))
    private List<Category> categories;

    @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Resource> resources;

    @Column(length = 256)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String content;

    private LocalDateTime createdAt;

    /**
     * Trạng thái duyệt bài viết: null = chờ duyệt (gói Free), true = đã duyệt/được duyệt tự động
     * (gói Bạc/Vàng hoặc nhân viên), false = bị từ chối.
     */
    private Boolean approved;
}
