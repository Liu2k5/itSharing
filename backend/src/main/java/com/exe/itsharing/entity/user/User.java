package com.exe.itsharing.entity.user;

import java.io.Serializable;
import java.util.List;

import com.exe.itsharing.enums.entity.Role;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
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
    private String citizenId;

    private String avatarUrl;

    private String bannerUrl;

    private Boolean enabled;

    private Long bucket;

    private Long keptBucket;

    @Enumerated(EnumType.STRING)
    private List<Role> role;
}
