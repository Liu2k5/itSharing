package com.exe.itsharing.entity.skill;

import jakarta.persistence.Embeddable;

@Embeddable
public class UserSkillId {
    private String username;
    private Long skillId;

}
