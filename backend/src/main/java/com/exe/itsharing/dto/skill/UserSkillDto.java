package com.exe.itsharing.dto.skill;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class UserSkillDto {
    private String username;
    private Long skillId;
    private Integer level;
    private Integer yearOfExperience;
}
