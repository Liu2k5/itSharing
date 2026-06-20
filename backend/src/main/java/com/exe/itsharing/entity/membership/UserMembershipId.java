package com.exe.itsharing.entity.membership;

import jakarta.persistence.Embeddable;

@Embeddable
public class UserMembershipId {
    private String username;
    private Long planId;
}
