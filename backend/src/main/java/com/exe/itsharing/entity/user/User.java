package com.exe.itsharing.entity.user;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.List;

import org.hibernate.annotations.CreationTimestamp;

import com.exe.itsharing.entity.resource.Resource;
import com.exe.itsharing.enums.entity.Role;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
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
@Table(name = "users")
public class User implements Serializable {
    @Id
    private String username;

    private String password;

    private String fullname;

    @Column(unique = true)
    private String email;

    @OneToOne
    @JoinColumn(name = "avatar_resource_id")
    private Resource avatar;

    @OneToOne
    @JoinColumn(name = "banner_resource_id")
    private Resource banner;

    private Boolean enabled;

    private Long budget;

    private Long keptBudget;

    @Column(length = 255)
    private String verificationToken;

    private LocalDateTime verificationTokenExpiresAt;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Enumerated(EnumType.STRING)
    private List<Role> role;
}
