package com.exe.itsharing.entity.membership;

import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;

@Embeddable
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@Data
public class UserMembershipId {
    private String username;
    private Long planId;
}
