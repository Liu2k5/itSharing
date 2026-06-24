package com.exe.itsharing.entity.skill;

import jakarta.persistence.Embeddable;
import lombok.Builder;

@Embeddable
@Builder
public class UserSkillId {
    private String username;
    private Long skillId;
}
