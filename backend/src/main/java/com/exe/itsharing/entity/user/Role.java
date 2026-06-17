package com.exe.itsharing.entity.user;

import com.google.auto.value.AutoValue.Builder;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import lombok.Data;

@Entity
@Data
@Builder
public class Role {
    @Id
    private String id;

    private String name;
}
