package com.exe.itsharing.entity.membership;

import jakarta.persistence.Embeddable;
import lombok.Builder;
import lombok.Getter;

@Embeddable
@Builder
@Getter
public class UserMembershipId {
    private String username;
    private Long planId;
}
